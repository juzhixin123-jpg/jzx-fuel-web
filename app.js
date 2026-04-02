const STORAGE_KEY = "jzx-fuel-web-profile";

const form = document.getElementById("planner-form");
const resetBtn = document.getElementById("reset-btn");
const askAiBtn = document.getElementById("ask-ai-btn");
const aiPromptInput = document.getElementById("ai-prompt");
const chipButtons = Array.from(document.querySelectorAll(".chip-btn"));

const fields = {
  name: document.getElementById("name"),
  audience: document.getElementById("audience"),
  gender: document.getElementById("gender"),
  age: document.getElementById("age"),
  height: document.getElementById("height"),
  weight: document.getElementById("weight"),
  activity: document.getElementById("activity"),
  goal: document.getElementById("goal"),
  meals: document.getElementById("meals"),
  scenario: document.getElementById("scenario"),
  budget: document.getElementById("budget"),
  preference: document.getElementById("preference"),
  region: document.getElementById("region"),
  notes: document.getElementById("notes"),
};

const outputs = {
  calories: document.getElementById("calories"),
  protein: document.getElementById("protein"),
  carbs: document.getElementById("carbs"),
  fat: document.getElementById("fat"),
  summary: document.getElementById("summary-text"),
  mealList: document.getElementById("meal-list"),
  swapList: document.getElementById("swap-list"),
  planTag: document.getElementById("plan-tag"),
  scenarioLabel: document.getElementById("scenario-label"),
  budgetLabel: document.getElementById("budget-label"),
  mealBudget: document.getElementById("meal-budget"),
  aiStatus: document.getElementById("ai-status"),
  aiOutput: document.getElementById("ai-output"),
};

const labels = {
  goal: {
    cut: "减脂模式",
    maintain: "维持模式",
    bulk: "增肌模式",
  },
  preference: {
    balanced: "均衡饮食",
    high_protein: "高蛋白",
    low_carb: "控碳",
  },
  scenario: {
    cafeteria: "学校食堂",
    takeout: "外卖",
    convenience: "便利店",
    home: "家常做饭",
  },
  budget: {
    low: "省钱型",
    mid: "均衡型",
    high: "提升型",
  },
  audience: {
    student: "大学生",
    fitness: "健身党",
    young_professional: "年轻上班族",
  },
  region: {
    north: "北方主食型",
    jiangzhe: "江浙清淡型",
    guangdong: "广东清汤型",
    chuanyu: "川渝下饭型",
    universal: "全国通用",
  },
};

const mealTemplates = {
  cafeteria: {
    low: {
      default: [
        ["早餐", "豆浆 1 杯 + 茶叶蛋 2 个 + 馒头 1 个", "食堂最常见组合，成本低，起步不空腹"],
        ["午餐", "米饭半到一碗 + 鸡腿/鸡胸 + 青菜 2 份", "先保蛋白，再补主食，避免全靠重油菜"],
        ["加餐", "香蕉 1 根 + 纯牛奶 1 盒", "训练前后都能用，买得到也不贵"],
        ["晚餐", "米饭半碗 + 豆腐/鸡蛋 + 时蔬 + 瘦肉菜", "晚餐别全是素，也别全靠炸物"],
      ],
      high_protein: [
        ["早餐", "豆浆 1 杯 + 鸡蛋 3 个 + 玉米 1 根", "蛋白更高，也不会太贵"],
        ["午餐", "米饭半碗 + 双份鸡胸/鸡腿 + 青菜", "食堂里优先选白灼、卤、清炒的肉类"],
        ["加餐", "牛奶 1 盒 + 茶叶蛋 2 个", "省钱又直接，不用靠补剂"],
        ["晚餐", "米饭半碗 + 豆腐 + 鸡蛋 + 青菜", "用豆制品和鸡蛋把蛋白补齐"],
      ],
      low_carb: [
        ["早餐", "鸡蛋 2 个 + 无糖豆浆 1 杯 + 玉米半根", "保留少量主食，避免低血糖"],
        ["午餐", "鸡腿肉 + 两份青菜 + 米饭三分之一碗", "控碳不是不吃碳水，而是吃够就收"],
        ["加餐", "无糖酸奶 1 杯 + 黄瓜/番茄", "避免奶茶和高糖零食"],
        ["晚餐", "豆腐 + 鸡蛋 + 瘦肉菜 + 少量米饭", "晚餐轻一点，但别只吃沙拉"],
      ],
    },
    mid: {
      default: [
        ["早餐", "燕麦粥 + 鸡蛋 2 个 + 全麦面包 2 片", "更稳的早晨组合，饱腹更久"],
        ["午餐", "杂粮饭 + 鸡胸肉 + 西兰花 + 菌菇", "优先选蒸煮炖，减少红烧勾芡"],
        ["加餐", "酸奶 1 杯 + 香蕉 1 根", "适合下午或训练前后"],
        ["晚餐", "土豆牛肉/鸡肉 + 蔬菜 + 半碗饭", "更均衡，执行压力也不大"],
      ],
      high_protein: [
        ["早餐", "鸡蛋 3 个 + 牛奶 1 盒 + 全麦面包 3 片", "先把一天蛋白打稳"],
        ["午餐", "米饭半碗 + 双份肉菜 + 一份青菜", "预算允许时加一份瘦肉比买饮料更值"],
        ["加餐", "酸奶 + 鸡蛋", "简单但实用"],
        ["晚餐", "鸡胸/牛肉 + 豆腐 + 时蔬", "晚餐继续压油脂，保蛋白"],
      ],
      low_carb: [
        ["早餐", "鸡蛋 2 个 + 牛奶 1 盒 + 小份玉米", "轻一点，但保留基本能量"],
        ["午餐", "清炒肉片 + 豆腐 + 时蔬 + 少量饭", "别选糖醋和裹粉炸物"],
        ["加餐", "无糖酸奶 + 坚果少量", "够用就行，不需要高价健康零食"],
        ["晚餐", "鱼/鸡腿肉 + 青菜 + 菌菇", "如果晚上训练，主食别完全砍掉"],
      ],
    },
    high: {
      default: [
        ["早餐", "无糖酸奶 + 鸡蛋 2 个 + 全麦三明治", "节省时间，也更稳定"],
        ["午餐", "杂粮饭 + 牛肉/鱼肉 + 两份蔬菜", "提升食材质量，但仍然实用"],
        ["加餐", "高蛋白酸奶 + 水果", "适合忙的时候顶一下"],
        ["晚餐", "鸡胸肉 + 土豆 + 大份蔬菜", "提升型预算可以加餐质感"],
      ],
      high_protein: [
        ["早餐", "希腊酸奶 + 鸡蛋 + 全麦面包", "高蛋白但不必堆补剂"],
        ["午餐", "双份鸡胸/牛肉 + 杂粮饭 + 时蔬", "训练日优先保障主餐质量"],
        ["加餐", "蛋白棒或高蛋白酸奶", "方便但别把它当正餐"],
        ["晚餐", "鱼肉/牛肉 + 土豆 + 蔬菜", "稳住恢复和饱腹感"],
      ],
      low_carb: [
        ["早餐", "鸡蛋 + 无糖酸奶 + 少量坚果", "早餐控碳更容易执行"],
        ["午餐", "鱼肉/鸡腿 + 两份蔬菜 + 小份主食", "不靠高价沙拉也能控碳"],
        ["加餐", "无糖酸奶 + 黄瓜", "简单即可"],
        ["晚餐", "鸡胸肉 + 豆腐 + 时蔬", "适合晚间轻负担"],
      ],
    },
  },
  takeout: {
    low: {
      default: [
        ["早餐", "便利店纯牛奶 + 茶叶蛋 + 全麦面包", "比油条奶茶更稳"],
        ["午餐", "轻食饭盒里优先鸡肉/牛肉 + 米饭正常份", "别选重酱沙拉"],
        ["加餐", "香蕉 + 酸奶", "比奶茶和炸串更划算"],
        ["晚餐", "黄焖鸡去皮少汁 + 米饭半份 + 青菜", "能吃热饭，也更容易坚持"],
      ],
    },
    mid: {
      default: [
        ["早餐", "三明治 + 美式/牛奶", "上班党更省时间"],
        ["午餐", "轻食碗 + 双份鸡肉", "优先看蛋白和主食比例"],
        ["加餐", "酸奶 + 水果", "避免高糖烘焙"],
        ["晚餐", "日式盖饭减酱 + 加蔬菜", "外卖里相对稳妥"],
      ],
    },
    high: {
      default: [
        ["早餐", "高蛋白酸奶 + 三明治", "时间和执行感更好"],
        ["午餐", "轻食碗 + 牛肉/三文鱼替换为鸡肉也可以", "预算高也不需要装高端"],
        ["加餐", "水果杯 + 酸奶", "简单解决下午饿"],
        ["晚餐", "健康餐 + 小份主食", "保持可持续就够了"],
      ],
    },
  },
  convenience: {
    low: {
      default: [
        ["早餐", "纯牛奶 + 茶叶蛋 2 个 + 饭团", "便利店最容易凑出的完整早餐"],
        ["午餐", "即食鸡胸 + 饭团 + 沙拉", "比泡面更适合减脂和训练"],
        ["加餐", "香蕉 + 无糖酸奶", "最稳妥的便利店加餐"],
        ["晚餐", "玉米 + 豆奶 + 茶叶蛋 + 关东煮白萝卜", "简单但够用"],
      ],
    },
  },
  home: {
    low: {
      default: [
        ["早餐", "鸡蛋 2 个 + 燕麦 + 香蕉", "家里做最省"],
        ["午餐", "米饭 + 鸡腿肉 + 土豆 + 青菜", "最现实的高性价比家常组合"],
        ["加餐", "牛奶 + 水果", "不用复杂准备"],
        ["晚餐", "豆腐 + 瘦肉 + 时蔬", "平衡一点更能长期做"],
      ],
    },
  },
};

const swaps = [
  ["三文鱼", "鸡胸肉 / 鸡腿肉 / 巴沙鱼", "蛋白够用，价格更友好"],
  ["牛油果", "土豆 / 香蕉 / 玉米", "不追网红食材，主食替代更实际"],
  ["希腊酸奶", "纯牛奶 / 无糖酸奶 / 豆浆", "更容易买到，也更省钱"],
  ["牛排", "卤牛肉 / 鸡蛋 / 豆腐", "重点是蛋白，不是餐厅感"],
  ["高价轻食", "食堂双蛋白 + 一份青菜", "少一点包装，多一点执行"],
];

function getDefaultProfile() {
  return {
    name: "",
    audience: "student",
    gender: "male",
    age: 22,
    height: 175,
    weight: 70,
    activity: 1.55,
    goal: "cut",
    meals: 4,
    scenario: "cafeteria",
    budget: "low",
    preference: "balanced",
    region: "chuanyu",
    notes: "",
  };
}

function getFormData() {
  return {
    name: fields.name.value.trim(),
    audience: fields.audience.value,
    gender: fields.gender.value,
    age: Number(fields.age.value),
    height: Number(fields.height.value),
    weight: Number(fields.weight.value),
    activity: Number(fields.activity.value),
    goal: fields.goal.value,
    meals: Number(fields.meals.value),
    scenario: fields.scenario.value,
    budget: fields.budget.value,
    preference: fields.preference.value,
    region: fields.region.value,
    notes: fields.notes.value.trim(),
  };
}

function saveProfile(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadProfile() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return null;

  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

function fillForm(data) {
  if (!data) return;
  Object.keys(fields).forEach((key) => {
    if (data[key] !== undefined && data[key] !== null) {
      fields[key].value = data[key];
    }
  });
}

function calculatePlan(data) {
  const bmrBase =
    10 * data.weight +
    6.25 * data.height -
    5 * data.age +
    (data.gender === "male" ? 5 : -161);

  const tdee = bmrBase * data.activity;
  let targetCalories = tdee;

  if (data.goal === "cut") targetCalories -= 320;
  if (data.goal === "bulk") targetCalories += 260;

  let proteinPerKg = 1.8;
  let fatPerKg = 0.8;

  if (data.goal === "cut") proteinPerKg = 2;
  if (data.goal === "bulk") proteinPerKg = 1.95;
  if (data.preference === "high_protein") proteinPerKg += 0.25;
  if (data.preference === "low_carb") fatPerKg = 1;

  if (data.audience === "fitness") proteinPerKg += 0.1;

  const protein = Math.round(data.weight * proteinPerKg);
  const fat = Math.round(data.weight * fatPerKg);
  const carbCalories = targetCalories - protein * 4 - fat * 9;
  const carbs = Math.max(70, Math.round(carbCalories / 4));

  return {
    calories: Math.round(targetCalories),
    protein,
    carbs,
    fat,
  };
}

function getMealTemplate(data) {
  const scenarioTemplates = mealTemplates[data.scenario] || mealTemplates.cafeteria;
  const budgetTemplates = scenarioTemplates[data.budget] || scenarioTemplates.low;
  const preferredTemplates = budgetTemplates[data.preference];
  const fallbackTemplates = budgetTemplates.default;
  return preferredTemplates || fallbackTemplates || mealTemplates.cafeteria.low.default;
}

function regionHint(region) {
  const map = {
    north: "主食可以保留，但把份量控制在拳头大小。",
    jiangzhe: "清淡口味更适合保持稳定，注意别被甜口浇汁抬高热量。",
    guangdong: "汤粉、粥类别只喝汤，记得加蛋白质。",
    chuanyu: "下饭菜可以吃，但少油少汁，米饭别无限加。",
    universal: "优先执行蛋白质 + 主食 + 蔬菜的基础组合。",
  };
  return map[region] || map.universal;
}

function audienceHint(audience) {
  const map = {
    student: "优先考虑食堂、便利店和预算压力，别把计划做得太贵。",
    fitness: "训练前后适当补碳，蛋白质别省。",
    young_professional: "先解决时间成本，再谈完美饮食。",
  };
  return map[audience] || "";
}

function getSummary(data, macros) {
  const name = data.name || "你";
  const mealsCalories = Math.round(macros.calories / data.meals);
  const noteText = data.notes ? `你备注了“${data.notes}”，后续菜单已经按这个方向预留调整空间。` : "";

  return `${name}当前按${labels.goal[data.goal]}执行，建议每天约 ${macros.calories} kcal，蛋白质 ${macros.protein}g，碳水 ${macros.carbs}g，脂肪 ${macros.fat}g。今天优先围绕${labels.scenario[data.scenario]}和${labels.budget[data.budget]}来吃，每餐先按 ${mealsCalories} kcal 左右去凑。${audienceHint(data.audience)}${regionHint(data.region)}${noteText}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderMeals(data, macros) {
  const baseMeals = getMealTemplate(data).slice(0, data.meals);
  const caloriesPerMeal = Math.round(macros.calories / data.meals);

  outputs.mealList.innerHTML = baseMeals
    .map(([title, foods, tip], index) => {
      const mealCalories =
        index === baseMeals.length - 1
          ? macros.calories - caloriesPerMeal * (baseMeals.length - 1)
          : caloriesPerMeal;

      return `
        <article class="meal-item">
          <div class="meal-title-row">
            <h4>${escapeHtml(title)}</h4>
            <span>${mealCalories} kcal</span>
          </div>
          <p>${escapeHtml(foods)}</p>
          <div class="meal-meta">
            <span>${escapeHtml(tip)}</span>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderSwaps() {
  outputs.swapList.innerHTML = swaps
    .map(
      ([expensive, affordable, reason]) => `
        <article class="swap-item">
          <strong>${escapeHtml(expensive)}</strong>
          <p>${escapeHtml(affordable)}</p>
          <small>${escapeHtml(reason)}</small>
        </article>
      `
    )
    .join("");
}

function renderPlan(data) {
  const macros = calculatePlan(data);
  const mealCalories = Math.round(macros.calories / data.meals);

  outputs.calories.textContent = macros.calories;
  outputs.protein.textContent = `${macros.protein}g`;
  outputs.carbs.textContent = `${macros.carbs}g`;
  outputs.fat.textContent = `${macros.fat}g`;
  outputs.summary.textContent = getSummary(data, macros);
  outputs.planTag.textContent = `${labels.goal[data.goal]} / ${labels.preference[data.preference]}`;
  outputs.scenarioLabel.textContent = labels.scenario[data.scenario];
  outputs.budgetLabel.textContent = labels.budget[data.budget];
  outputs.mealBudget.textContent = `约 ${mealCalories} kcal`;

  renderMeals(data, macros);
  renderSwaps();

  return macros;
}

function setAiStatus(label, statusClass) {
  outputs.aiStatus.textContent = label;
  outputs.aiStatus.className = `status-pill ${statusClass || ""}`.trim();
}

function renderAiAdvice(data) {
  const adjustments = Array.isArray(data.adjustments) ? data.adjustments : [];
  const meals = Array.isArray(data.meal_suggestions) ? data.meal_suggestions : [];
  const warning = data.warning ? `<div class="ai-note">${escapeHtml(data.warning)}</div>` : "";

  outputs.aiOutput.classList.remove("empty");
  outputs.aiOutput.innerHTML = `
    <div class="ai-section">
      <h4>${escapeHtml(data.headline || "今天这样吃更稳")}</h4>
      <p>${escapeHtml(data.analysis || "AI 已结合你的当前档案生成一版饮食建议。")}</p>
    </div>
    <div class="ai-section">
      <strong>执行建议</strong>
      <ul>
        ${adjustments.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>
    <div class="ai-section">
      <strong>每餐参考</strong>
      <ul>
        ${meals
          .map((item) => `<li>${escapeHtml(item.title || "建议")}：${escapeHtml(item.detail || "")}</li>`)
          .join("")}
      </ul>
    </div>
    ${warning}
  `;
}

async function requestAiAdvice() {
  const question = aiPromptInput.value.trim();
  if (!question) {
    setAiStatus("请先输入问题", "error");
    outputs.aiOutput.classList.remove("empty");
    outputs.aiOutput.innerHTML = "<p>先输入一个真实场景，AI 才能把建议说得更像今天真的能执行。</p>";
    return;
  }

  const profile = getFormData();
  const macros = renderPlan(profile);
  saveProfile(profile);

  setAiStatus("AI 分析中", "loading");
  askAiBtn.disabled = true;

  try {
    const response = await fetch("/api/nutrition-advice", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        profile,
        macros,
        question,
      }),
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || "AI 服务暂时不可用");
    }

    renderAiAdvice(payload);
    setAiStatus("AI 已生成", "success");
  } catch (error) {
    setAiStatus("调用失败", "error");
    outputs.aiOutput.classList.remove("empty");
    outputs.aiOutput.innerHTML = `
      <p>${escapeHtml(error.message || "AI 服务暂时不可用")}</p>
      <p>先用上面的基础方案也可以，等服务恢复后再补一句更细的场景问题。</p>
    `;
  } finally {
    askAiBtn.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = getFormData();
  saveProfile(data);
  renderPlan(data);
});

resetBtn.addEventListener("click", () => {
  const defaults = getDefaultProfile();
  fillForm(defaults);
  saveProfile(defaults);
  renderPlan(defaults);
  aiPromptInput.value = "";
  outputs.aiOutput.className = "ai-output empty";
  outputs.aiOutput.innerHTML = "<p>这里会显示更贴近现实的分析、执行建议、每餐替代菜单和风险提醒。</p>";
  setAiStatus("待命中");
});

askAiBtn.addEventListener("click", requestAiAdvice);

chipButtons.forEach((button) => {
  button.addEventListener("click", () => {
    aiPromptInput.value = button.dataset.prompt || "";
    aiPromptInput.focus();
  });
});

const initialProfile = loadProfile() || getDefaultProfile();
fillForm(initialProfile);
renderPlan(initialProfile);
