#!/usr/bin/env python3
import json
import os
import pathlib
import socket
import subprocess
import urllib.error
import urllib.request
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


ROOT = pathlib.Path(__file__).resolve().parent
API_URL = os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com") + "/chat/completions"
MODEL = os.environ.get("DEEPSEEK_MODEL", "deepseek-chat")


def get_local_ip():
    try:
        output = subprocess.check_output(["ifconfig"], text=True)
    except (OSError, subprocess.SubprocessError):
        return "127.0.0.1"

    candidates = []
    for line in output.splitlines():
        line = line.strip()
        if not line.startswith("inet "):
            continue
        parts = line.split()
        if len(parts) < 2:
            continue
        ip = parts[1]
        if ip.startswith("127.") or ip.startswith("198.18."):
            continue
        if ip.startswith("192.168.") or ip.startswith("10.") or ip.startswith("172."):
            candidates.append(ip)

    return candidates[0] if candidates else "127.0.0.1"


def build_prompt(profile, macros, question):
    return [
        {
            "role": "system",
            "content": (
                "你是一位专业、克制、非常实际的 AI 饮食助手。"
                "服务对象主要是健身党、大学生和年轻上班族。"
                "你必须优先考虑预算、食堂、外卖、便利店、家常菜这些真实场景。"
                "默认推荐中国日常常见食物，避免把三文鱼、牛油果、希腊酸奶当成默认答案。"
                "如果需要替代，请优先使用鸡胸肉、鸡腿肉、鸡蛋、豆腐、土豆、香蕉、玉米、纯牛奶、无糖酸奶、豆浆等高性价比食材。"
                "输出必须像产品文案一样自然，不能出现 Markdown 代码块，不能返回解释 JSON 的话。"
                "不要夸大效果，不要把自己当医生。"
                "如果出现疾病、严重进食障碍、孕期、药物冲突等风险，请明确提醒用户咨询医生或临床营养师。"
                "你必须输出 JSON，且字段严格为：headline、analysis、adjustments、meal_suggestions、warning。"
            ),
        },
        {
            "role": "user",
            "content": (
                "请根据以下 JSON 用户档案和问题，输出 JSON 格式的营养建议。\n"
                "返回格式要求：\n"
                "{\n"
                '  "headline": "一句总标题",\n'
                '  "analysis": "一段简洁分析，强调场景、预算和执行感",\n'
                '  "adjustments": ["执行建议1", "执行建议2", "执行建议3"],\n'
                '  "meal_suggestions": [{"title": "餐次名", "detail": "具体吃什么，要现实、低成本、适合中国日常饮食"}],\n'
                '  "warning": "如无额外风险提醒可返回空字符串"\n'
                "}\n"
                f"用户档案: {json.dumps(profile, ensure_ascii=False)}\n"
                f"基础营养目标: {json.dumps(macros, ensure_ascii=False)}\n"
                f"用户问题: {question}"
            ),
        },
    ]


def parse_output_text(payload):
    choices = payload.get("choices", [])
    if choices:
        message = choices[0].get("message", {})
        text = message.get("content")
        if isinstance(text, str) and text.strip():
            return text

    raise ValueError("未能从 DeepSeek 响应中读取文本内容")


def parse_json_text(output_text):
    cleaned = output_text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.startswith("json"):
            cleaned = cleaned[4:].strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1 and end > start:
        cleaned = cleaned[start : end + 1]
    return json.loads(cleaned)


def normalize_result(result):
    return {
        "headline": result.get("headline") or "今天这样吃会更稳",
        "analysis": result.get("analysis") or "AI 已结合你的目标、预算和饮食场景生成建议。",
        "adjustments": result.get("adjustments") if isinstance(result.get("adjustments"), list) else [],
        "meal_suggestions": result.get("meal_suggestions")
        if isinstance(result.get("meal_suggestions"), list)
        else [],
        "warning": result.get("warning") or "",
    }


def call_deepseek(profile, macros, question):
    api_key = os.environ.get("DEEPSEEK_API_KEY")
    if not api_key:
        raise RuntimeError("服务端缺少 DEEPSEEK_API_KEY，请在部署平台的环境变量中配置。")

    payload = {
        "model": MODEL,
        "messages": build_prompt(profile, macros, question),
        "response_format": {
            "type": "json_object",
        },
        "temperature": 0.3,
        "max_tokens": 1200,
    }

    request = urllib.request.Request(
        API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            raw = response.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        details = exc.read().decode("utf-8")
        raise RuntimeError(f"DeepSeek API 调用失败: {details}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"无法连接 DeepSeek API: {exc.reason}") from exc

    parsed = json.loads(raw)
    output_text = parse_output_text(parsed)
    return normalize_result(parse_json_text(output_text))


class NutriFitHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def _send_json(self, payload, status=HTTPStatus.OK):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path != "/api/nutrition-advice":
            self._send_json({"error": "Not found"}, status=HTTPStatus.NOT_FOUND)
            return

        content_length = int(self.headers.get("Content-Length", "0"))
        raw_body = self.rfile.read(content_length).decode("utf-8")

        try:
            body = json.loads(raw_body)
            profile = body["profile"]
            macros = body["macros"]
            question = body["question"]
            result = call_deepseek(profile, macros, question)
        except KeyError as exc:
            self._send_json({"error": f"请求缺少字段: {exc}"}, status=HTTPStatus.BAD_REQUEST)
            return
        except json.JSONDecodeError:
            self._send_json({"error": "请求 JSON 格式不正确"}, status=HTTPStatus.BAD_REQUEST)
            return
        except Exception as exc:
            self._send_json({"error": str(exc)}, status=HTTPStatus.BAD_GATEWAY)
            return

        self._send_json(result)

    def do_GET(self):
        if self.path == "/healthz":
            self._send_json({"ok": True, "service": "jzx-fuel"})
            return

        super().do_GET()


def main():
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer((host, port), NutriFitHandler)
    local_ip = get_local_ip()
    print(f"JZX Fuel server running at http://127.0.0.1:{port}")
    if host == "0.0.0.0":
        print(f"Phone preview: http://{local_ip}:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
