# JZX Fuel Web

一个适合手机浏览器打开的 AI 饮食助手网页端，重点不是“理想化健康餐”，而是更贴近年轻人、大学生和健身用户的真实饮食场景。

## 当前能力

- 根据身高、体重、年龄、活动量和目标估算每日热量与三大营养素
- 支持 `大学生 / 健身党 / 年轻上班族`
- 支持 `食堂 / 外卖 / 便利店 / 家常`
- 支持 `省钱型 / 均衡型 / 提升型`
- AI 会优先给出更现实的中国日常饮食和平替建议

## 本地启动

先设置环境变量：

```bash
export DEEPSEEK_API_KEY="你的 DeepSeek API Key"
export DEEPSEEK_MODEL="deepseek-chat"
```

然后运行：

```bash
python3 /Users/zhixin/Documents/Playground/nutrition-coach/server.py
```

浏览器打开：

```text
http://127.0.0.1:8000
```

如果你想让同一 Wi-Fi 下的手机也打开：

```bash
HOST=0.0.0.0 PORT=8000 python3 /Users/zhixin/Documents/Playground/nutrition-coach/server.py
```

服务启动后终端会打印一条 `Phone preview` 地址，手机 Safari 直接打开那条局域网链接即可。

## 外网部署

这版已经整理成可部署的后端网页项目，不建议再把 API Key 写进前端。

### Render

项目里已经带了：

- [Dockerfile](/Users/zhixin/Documents/Playground/nutrition-coach/Dockerfile)
- [render.yaml](/Users/zhixin/Documents/Playground/nutrition-coach/render.yaml)

部署时只需要：

1. 把整个 [nutrition-coach](/Users/zhixin/Documents/Playground/nutrition-coach) 推到 Git 仓库
2. 在 Render 创建 Blueprint 或 Web Service
3. 配置环境变量 `DEEPSEEK_API_KEY`
4. 部署完成后用 Render 给你的 HTTPS 链接访问

健康检查地址已经准备好：

```text
/healthz
```

### Docker / 自己的服务器

也可以直接用 Docker：

```bash
docker build -t jzx-fuel /Users/zhixin/Documents/Playground/nutrition-coach
docker run -p 8000:8000 -e DEEPSEEK_API_KEY="你的key" jzx-fuel
```

## 说明

- 这版是“饮食辅助工具”，不是诊断软件
- 正式上线时，DeepSeek Key 只应存在服务端环境变量里
- 如果后面要接体检报告上传、图片 OCR、用户账户、饮食记录，建议继续保留后端架构
