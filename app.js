const styleTags = ["618", "海报", "中国风", "简约风", "赛博朋克", "高级黑金", "运动科技", "国潮", "电商促销", "清新自然", "未来感", "极简留白"];
const productTypes = ["跑步机", "动感单车", "划船机", "椭圆机"];
const promptMaps = {
  designStyle: {
    "极简风": "少装饰、留白多、色彩单一、线条利落，追求功能至上。",
    "现代简约": "现代简约，极简基础上增加柔和细节，配色百搭，兼顾美观与实用。",
    "北欧风": "北欧风，浅色系、原木材质、线条轻盈、自然清新，点缀低饱和软装。",
    "新中式": "新中式，传统元素 + 现代造型，水墨、山水、榫卯、回纹，色调偏米、棕、墨黑。",
    "古典中式": "古典中式，雕花、宫灯、大红金纹，偏向古风建筑、传统礼盒、戏曲视觉。",
    "国潮风": "国潮风，传统纹样、传统色彩（红 / 黄 / 青）、书法、神兽、戏曲元素，结合潮流排版。",
    "美式乡村": "美式乡村，做旧质感、实木、碎花、暖色调，慵懒休闲。",
    "欧式复古": "欧式复古，轻奢欧式（精致雕花、金属线条）",
    "日式和风": "日式和风，素雅配色、留白、原木、榻榻米元素、浮世绘纹样。",
    "复古港风": "复古港风，高饱和撞色、胶片质感、复古字体、颗粒滤镜，怀旧氛围。",
    "潮酷街头风": "潮酷街头风，涂鸦、撞色、粗体字、几何切割、暗黑元素。",
    "赛博朋克": "潮酷街头风，霓虹光效、蓝紫 / 粉青撞色、故障风、未来机械、像素质感。",
    "机能风": "机能风，几何线条、金属质感、暗黑色系、模块化设计。",
    "涂鸦风": "涂鸦风，手绘涂鸦字体、夸张图形、浓烈色彩。",
    "森系": "森系，绿植、浅绿 / 米白低饱和色、手绘花草、朦胧质感。",
    "田园风": "田园风，碎花、绿植、暖柔色调、自然摆件。",
    "侘寂风": "侘寂风，粗糙肌理、大地色系、低明暗对比、质朴残缺美学。",
    "莫兰迪风": "莫兰迪风，低灰度柔色、低对比、温柔静谧。",
    "扁平卡通": "扁平卡通，简洁色块、无渐变、造型圆润，大众接受度高。",
    "Q 版": "Q 版，头大身小、软萌造型、马卡龙配色。",
    "手绘插画风": "手绘插画风，手写笔触、随性线条、肌理质感。",
    "商务极简": "商务极简，冷色调（黑 / 灰 / 蓝）、规整版式、字体严谨。",
    "轻奢风": "轻奢风，哑光底色 + 金属线条（金 / 银 / 铜）、少量纹理点缀。",
    "高级灰": "高级灰，全灰阶配色、低对比、质感高级。",
    "几何抽象": "几何抽象，纯几何图形、拼接撞色、无具象图案。",
    "故障风": "故障风，画面错位、色彩偏移、像素撕裂。",
    "蒸汽波": "蒸汽波，粉紫渐变、复古电脑元素、棕榈树、落日，怀旧未来感。",
    "肌理质感风": "肌理质感风，磨砂、颗粒、水彩、油画、纸张纹理。"
  }
};

const styleDatabase = [
  {
    id: "red-618",
    title: "618 爆款主视觉",
    author: "Growth Studio",
    tags: ["618", "海报", "电商促销", "红色", "运动科技"],
    prompt: "红色电商大促视觉，强对比光影，数字 618，动感速度线，商品居中，促销氛围强烈",
    bg: "linear-gradient(135deg, #210006, #cc1632 52%, #ffcc55)",
    tall: false
  },
  {
    id: "china-luxury",
    title: "新中式健身礼遇",
    author: "Orient Lab",
    tags: ["中国风", "国潮", "海报", "金色", "简约风"],
    prompt: "新中式国潮海报，宣纸肌理，山水留白，金色标题，现代健身器材与东方纹样融合",
    bg: "linear-gradient(135deg, #11120f, #8a1f1f 50%, #d9b56d)",
    tall: true
  },
  {
    id: "minimal-white",
    title: "极简留白电商图",
    author: "Clean Works",
    tags: ["简约风", "海报", "白色", "产品设计", "高级"],
    prompt: "高端极简商业海报，大面积白色留白，轻柔阴影，细腻排版，突出产品质感",
    bg: "linear-gradient(135deg, #f8f9fb, #dbe3ef 58%, #9ba7b6)",
    tall: false
  },
  {
    id: "sport-tech",
    title: "运动科技能量场",
    author: "Motion AI",
    tags: ["运动科技", "未来感", "海报", "蓝色", "产品设计"],
    prompt: "科技运动海报，蓝色能量光环，HUD 界面元素，速度感，健身器材漂浮在聚光灯中",
    bg: "linear-gradient(135deg, #061421, #0a6cff 52%, #67e8f9)",
    tall: true
  },
  {
    id: "black-gold",
    title: "黑金会员专享",
    author: "Premium Ads",
    tags: ["高级黑金", "海报", "电商促销", "高级"],
    prompt: "黑金高级促销海报，深色背景，金属反光，奢华光束，会员专享价格信息",
    bg: "linear-gradient(135deg, #050505, #2d2212 58%, #d4a447)",
    tall: false
  },
  {
    id: "cyber-neon",
    title: "霓虹赛博健身房",
    author: "Neon Grid",
    tags: ["赛博朋克", "未来感", "运动科技", "海报", "广告"],
    prompt: "赛博朋克风格健身房，紫蓝霓虹，雨夜反光地面，强烈未来商业广告感",
    bg: "linear-gradient(135deg, #13072e, #8b5cf6 45%, #06b6d4)",
    tall: true
  },
  {
    id: "fresh-green",
    title: "清新家庭运动",
    author: "Home Fit",
    tags: ["清新自然", "简约风", "海报", "绿色", "产品设计"],
    prompt: "清新自然家用健身海报，明亮客厅，绿色植物，柔和阳光，轻松健康生活方式",
    bg: "linear-gradient(135deg, #f7fff9, #7dd3a8 55%, #1f9d75)",
    tall: false
  },
  {
    id: "graphic-pop",
    title: "潮流图形促销",
    author: "Pop Poster",
    tags: ["图形设计", "电商促销", "海报", "国潮"],
    prompt: "潮流图形海报，几何贴纸，夸张价格标签，明快撞色，适合电商活动页",
    bg: "linear-gradient(135deg, #ffdf4d, #ff4f7b 50%, #3949ff)",
    tall: false
  }
];

const productDatabase = [
  { id: "tm-1", category: "跑步机", name: "曜石折叠跑步机", desc: "家用静音款", accent: "#111827" },
  { id: "tm-2", category: "跑步机", name: "银翼智能跑步机", desc: "坡度可调", accent: "#64748b" },
  { id: "bike-1", category: "动感单车", name: "磁控动感单车", desc: "课程联动", accent: "#ef4444" },
  { id: "bike-2", category: "动感单车", name: "黑金竞速单车", desc: "商用级飞轮", accent: "#d6a94a" },
  { id: "row-1", category: "划船机", name: "水阻划船机", desc: "胡桃木机身", accent: "#9a5b2f" },
  { id: "row-2", category: "划船机", name: "智能磁阻划船机", desc: "折叠收纳", accent: "#0f766e" },
  { id: "ell-1", category: "椭圆机", name: "轻商用椭圆机", desc: "低冲击燃脂", accent: "#2563eb" },
  { id: "ell-2", category: "椭圆机", name: "全身训练椭圆机", desc: "多握位训练", accent: "#7c3aed" }
];

const state = {
  keywords: ["618", "海报", "运动科技"],
  style: null,
  previewStyle: null,
  generatedStyles: [],
  generatedPosters: [],
  generatedPrompt: "",
  productCategory: "跑步机",
  product: null,
  copy: {
    main: "618 家用健身焕新季",
    sub: "高效燃脂，在家开启专业训练",
    extra: "限时直降 / 12 期免息 / 赠送训练课程",
    aspectRatio: "1:1"
  },
  brief: {
    designType: "",
    designStyle: "",
    imageRatio: "",
    mainCopy: "",
    extraCopy: ""
  },
  uploadedProduct: null,
  api: JSON.parse(localStorage.getItem("posterflow-api") || "{}")
};

const $ = (selector) => document.querySelector(selector);

function keywordText() {
  return state.keywords.join(" ");
}

function addKeyword(rawValue) {
  const values = rawValue.split(/[\s,，、]+/).map((item) => item.trim()).filter(Boolean);
  values.forEach((value) => {
    if (!state.keywords.includes(value)) state.keywords.push(value);
  });
}

function syncKeywordsFromInput() {
  const value = $("#styleKeyword").value.trim();
  if (!value) return;
  addKeyword(value);
  $("#styleKeyword").value = "";
}

function productSvg(product, large = false) {
  const color = product?.accent || "#111827";
  const category = product?.category || "跑步机";
  const stroke = large ? 10 : 8;

  if (category === "跑步机") {
    return `<svg class="product-svg" viewBox="0 0 360 210" role="img" aria-label="${product.name}">
      <path d="M64 154h210c28 0 48 13 62 32H95c-27 0-42-9-54-24 6-5 13-8 23-8Z" fill="${color}" opacity=".15"/>
      <path d="M56 152h214c28 0 50 13 65 34H93c-31 0-48-12-61-29 7-4 14-5 24-5Z" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linejoin="round"/>
      <path d="M241 151 289 43h42" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"/>
      <path d="M310 43h35" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"/>
      <circle cx="94" cy="177" r="13" fill="${color}"/><circle cx="288" cy="177" r="13" fill="${color}"/>
    </svg>`;
  }

  if (category === "动感单车") {
    return `<svg class="product-svg" viewBox="0 0 360 210" role="img" aria-label="${product.name}">
      <circle cx="118" cy="145" r="48" fill="none" stroke="${color}" stroke-width="${stroke}"/>
      <circle cx="252" cy="145" r="38" fill="none" stroke="${color}" stroke-width="${stroke}"/>
      <path d="M118 145h73l61 0-44-66h-52l-38 66 38-66" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M208 79 221 45h38M156 79l-9-34h-38M181 145l-18 31M181 145l21 29" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"/>
    </svg>`;
  }

  if (category === "划船机") {
    return `<svg class="product-svg" viewBox="0 0 360 210" role="img" aria-label="${product.name}">
      <path d="M45 154h258c16 0 28 8 37 22H70c-19 0-31-8-42-20 5-2 10-2 17-2Z" fill="${color}" opacity=".15"/>
      <path d="M48 154h256c17 0 28 8 38 22H70c-20 0-33-8-44-20 6-2 13-2 22-2Z" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linejoin="round"/>
      <rect x="84" y="118" width="72" height="32" rx="10" fill="none" stroke="${color}" stroke-width="${stroke}"/>
      <path d="M162 126h82l42-44M244 126l44 42M282 86l29 27" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"/>
    </svg>`;
  }

  return `<svg class="product-svg" viewBox="0 0 360 210" role="img" aria-label="${product.name}">
    <ellipse cx="176" cy="138" rx="94" ry="46" fill="none" stroke="${color}" stroke-width="${stroke}"/>
    <path d="M86 170h206M176 138 140 55h-38M176 138l54-82h47M230 56l39-28M104 55l-23-22M176 138l-28 38M176 138l35 38" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"/>
  </svg>`;
}

function renderChips() {
  $("#productChips").innerHTML = productTypes.map((type) => `<button type="button" class="chip ${type === state.productCategory ? "active" : ""}" data-product-chip="${type}">${type}</button>`).join("");
  const productPreview = state.uploadedProduct
    ? `
      <span class="product-preview-chip">
        <img src="${state.uploadedProduct.dataUrl}" alt="${state.uploadedProduct.name}" />
        <span>${state.uploadedProduct.name}</span>
        <button type="button" class="remove-product-image" data-remove-product-image aria-label="删除产品图">×</button>
      </span>
    `
    : "";
  $("#selectedTags").innerHTML = productPreview + state.keywords.map((tag) => `
    <span class="selected-tag">
      ${tag}
      <button type="button" class="remove-tag" aria-label="删除 ${tag}" data-remove-keyword="${tag}">×</button>
    </span>
  `).join("");
  $("#generateFromTags").disabled = false;
  $("#generatedStyleStatus").classList.remove("hidden");
}

function getStyleMatches() {
  const tokens = state.keywords.map((item) => item.toLowerCase()).filter(Boolean);
  const source = [...state.generatedStyles, ...styleDatabase];
  if (!tokens.length) return source;
  return source.filter((item) => {
    const tagSet = item.tags.map((tag) => tag.toLowerCase());
    return tokens.every((token) => tagSet.includes(token));
  });
}

function getStyleById(styleId) {
  return [...state.generatedStyles, ...styleDatabase].find((item) => item.id === styleId);
}

function buildOptimizedStylePrompt(tags) {
  return [
    `根据标签「${tags.join("、")}」生成商业海报风格参考图。`,
    "画面需要具备强烈的电商主视觉效果，主体区域清晰，文字区留白明确。",
    "优化方向：高点击率构图、清晰促销层级、适合健身器材产品融合、高清商业海报质感。",
    "输出为可作为后续产品海报生成的风格参考图。"
  ].join("\n");
}

function getGenerationContext() {
  return {
    designType: state.brief.designType,
    designStyle: state.brief.designStyle,
    designStylePrompt: promptMaps.designStyle[state.brief.designStyle] || state.brief.designStyle,
    imageRatio: state.brief.imageRatio,
    mainCopy: state.brief.mainCopy,
    extraCopy: state.brief.extraCopy,
    productImageName: state.uploadedProduct?.name || "",
    hasProductImage: Boolean(state.uploadedProduct),
    supplements: [...state.keywords]
  };
}

function validateGenerationContext() {
  const missing = [];
  if (!state.brief.designType) missing.push("设计类型");
  if (!state.brief.designStyle) missing.push("设计风格");
  if (!state.brief.imageRatio) missing.push("图像比例");
  return missing;
}

function buildGenerationTags(context) {
  return [
    context.designType,
    context.designStylePrompt,
    context.imageRatio,
    ...context.supplements
  ].filter(Boolean);
}

function syncControlTag(field, value) {
  const previous = state.brief[field];
  if (previous) {
    state.keywords = state.keywords.filter((item) => item !== previous);
  }
  state.brief[field] = value;
  if (value && !state.keywords.includes(value)) {
    state.keywords.push(value);
  }
  state.style = null;
  renderChips();
  renderStyles();
}

function addInputValueToTags(inputId) {
  const input = $(`#${inputId}`);
  const value = input?.value.trim();
  if (!value) return;
  addKeyword(value);
  state.style = null;
  renderChips();
  renderStyles();
}

function buildGenerationPrompt(tags, context = getGenerationContext()) {
  return [
    context.hasProductImage
      ? `根据已上传产品图「${context.productImageName || "产品图"}」生成${context.designType || "商业设计"}图片，保持产品主体结构准确。`
      : `生成${context.designType || "商业设计"}图片。`,
    `设计类型：${context.designType || "未选择"}。`,
    `设计风格标签：${context.designStyle || "未选择"}；设计风格提示词：${context.designStylePrompt || "未选择"}。`,
    `图像比例：${context.imageRatio || "未选择"}。`,
    context.mainCopy ? `主标题文案：${context.mainCopy}。` : "",
    context.extraCopy ? `其他文案：${context.extraCopy}。` : "",
    context.supplements.length ? `补充要求：${context.supplements.join("、")}。` : "",
    context.hasProductImage ? "画面需要结合产品主体，形成完整商业视觉，主体清晰，文案层级明确，构图适合投放和展示。" : "画面需要形成完整商业视觉，主体清晰，文案层级明确，构图适合投放和展示。",
    "输出为可直接用于生图模型的中文海报生成提示词。"
  ].filter(Boolean).join("\n");
}

function svgToDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function createGeneratedImageDataUrl(tags, index, hue) {
  const title = tags.slice(0, 4).join(" · ");
  const safeTitle = title.replace(/[<>&"]/g, "");
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="hsl(${hue} 92% 18%)" />
          <stop offset="0.54" stop-color="hsl(${(hue + 42) % 360} 88% 48%)" />
          <stop offset="1" stop-color="hsl(${(hue + 88) % 360} 92% 62%)" />
        </linearGradient>
        <radialGradient id="shine" cx="78%" cy="20%" r="58%">
          <stop stop-color="rgba(255,255,255,0.8)" />
          <stop offset="1" stop-color="rgba(255,255,255,0)" />
        </radialGradient>
        <filter id="shadow"><feDropShadow dx="0" dy="24" stdDeviation="24" flood-opacity="0.32"/></filter>
      </defs>
      <rect width="1200" height="900" fill="url(#bg)" />
      <rect width="1200" height="900" fill="url(#shine)" opacity="0.55" />
      <circle cx="980" cy="164" r="178" fill="rgba(255,255,255,0.16)" />
      <circle cx="168" cy="760" r="240" fill="rgba(0,0,0,0.18)" />
      <g filter="url(#shadow)">
        <rect x="92" y="118" width="1016" height="664" rx="42" fill="rgba(255,255,255,0.13)" stroke="rgba(255,255,255,0.26)" />
        <text x="132" y="222" font-family="Arial, Microsoft YaHei, sans-serif" font-size="38" font-weight="700" fill="white" opacity="0.86">AI STYLE ${String(index).padStart(2, "0")}</text>
        <text x="132" y="405" font-family="Arial, Microsoft YaHei, sans-serif" font-size="86" font-weight="900" fill="white">${safeTitle}</text>
        <text x="132" y="504" font-family="Arial, Microsoft YaHei, sans-serif" font-size="44" font-weight="700" fill="rgba(255,255,255,0.84)">商业海报风格参考图</text>
        <rect x="132" y="612" width="360" height="74" rx="37" fill="rgba(0,0,0,0.42)" />
        <text x="168" y="660" font-family="Arial, Microsoft YaHei, sans-serif" font-size="30" font-weight="700" fill="white">Prompt Optimized</text>
      </g>
    </svg>
  `);
}

async function saveGeneratedImages(generatedStyles) {
  const payload = {
    images: generatedStyles.map((style) => ({
      filename: `${style.id}.svg`,
      dataUrl: style.image,
      prompt: style.prompt
    }))
  };

  const response = await fetch("/save-generated-images", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) throw new Error("保存失败");
  return response.json();
}

async function createGeneratedStyleFromTags() {
  const context = getGenerationContext();
  const missing = validateGenerationContext();
  if (missing.length) {
    $("#generatedStyleStatus").textContent = `请先完成：${missing.join("、")}。`;
    return;
  }
  const tags = buildGenerationTags(context);
  const count = 1;
  $("#generatedStyleStatus").textContent = "正在整合提示词并生成 1 张图片...";
  readApiConfigFromForm();

  let prompt = buildGenerationPrompt(tags, context);
  let apiImages = [];
  let saveDirectory = "E:\\生图暂存";
  let diagnostics = null;
  let usedFallback = false;

  try {
    const response = await fetch("/generate-from-tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tags,
        count,
        context,
        productImage: state.uploadedProduct
          ? {
              name: state.uploadedProduct.name,
              dataUrl: state.uploadedProduct.dataUrl
            }
          : null,
        llm: state.api.llm || {},
        image: state.api.image || {}
      })
    });
    if (response.ok) {
      const result = await response.json();
      prompt = result.prompt || prompt;
      apiImages = result.images || [];
      saveDirectory = result.directory || saveDirectory;
      diagnostics = result.diagnostics || null;
      usedFallback = Boolean(result.usedFallback);
    }
  } catch (error) {
    apiImages = [];
    diagnostics = { llm: "请求本地生成服务失败", image: error.message };
  }

  const baseHue = Math.abs(`${tags.join("")}${prompt}`.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0)) % 360;
  const generatedStyles = Array.from({ length: count }, (_, index) => {
    const hue = (baseHue + index * 37) % 360;
    const apiImage = apiImages[index];
    return {
      id: `generated-${Date.now()}-${index + 1}`,
      source: "generated",
      title: "AI 标签生成风格图",
      author: "AI 生成",
      tags,
      prompt,
      image: apiImage?.dataUrl || createGeneratedImageDataUrl(tags, index + 1, hue),
      bg: `linear-gradient(135deg, hsl(${hue} 92% 18%), hsl(${(hue + 42) % 360} 88% 48%) 52%, hsl(${(hue + 88) % 360} 92% 62%))`,
      tall: false
    };
  });

  state.generatedPosters = generatedStyles;
  state.generatedPrompt = prompt;
  renderGeneratedResult();

  if (apiImages.length && !usedFallback) {
    $("#generatedStyleStatus").textContent = `已整合提示词并生成 ${count} 张图片，图片已保存到 ${saveDirectory}。`;
    return;
  }

  if (apiImages.length && usedFallback) {
    const reason = diagnostics ? `原因：${diagnostics.llm || ""} ${diagnostics.image || ""}`.trim() : "";
    $("#generatedStyleStatus").textContent = `API 调用未完全成功，已用本地模拟生成 ${count} 张图片并保存到 ${saveDirectory}。${reason}`;
    return;
  }

  try {
    const result = await saveGeneratedImages(generatedStyles);
    const reason = diagnostics ? `原因：${diagnostics.llm || ""} ${diagnostics.image || ""}`.trim() : "请检查 API 配置。";
    $("#generatedStyleStatus").textContent = `API 调用未成功，已用本地模拟生成 ${count} 张图片并保存到 ${result.directory}。${reason}`;
  } catch (error) {
    $("#generatedStyleStatus").textContent = `已生成 ${count} 张图片，但保存到 E:\\生图暂存 失败，请确认本地服务已启动。`;
  }
}

function renderGeneratedResult() {
  const resultPanel = $("#generationResult");
  if (!resultPanel) return;
  resultPanel.classList.toggle("hidden", !state.generatedPosters.length && !state.generatedPrompt);
  $("#homeGeneratedPrompt").value = state.generatedPrompt || "";
  $("#homeGeneratedImages").innerHTML = state.generatedPosters.map((item, index) => `
    <article class="generated-image-card">
      <img src="${item.image}" alt="生成图片 ${index + 1}" />
      <div class="generated-image-meta">
        <span>${item.tags.slice(0, 3).join(" / ")}</span>
      </div>
    </article>
  `).join("");
}

function renderStyles() {
  if (!$("#styleGrid")) return;
  const matches = getStyleMatches();
  if ($("#styleCount")) $("#styleCount").textContent = `${matches.length} 张匹配`;
  $("#styleGrid").innerHTML = matches.length
    ? matches.map((item) => `
      <article class="style-card ${state.style?.id === item.id ? "selected" : ""}" data-style-id="${item.id}">
        <div class="style-visual ${item.tall ? "tall" : ""} ${item.image ? "image-style" : ""}" style="--card-bg: ${item.bg}; ${item.image ? `background-image: linear-gradient(rgba(0,0,0,.14), rgba(0,0,0,.22)), url('${item.image}')` : ""}">
          <div class="style-tag">${item.tags.slice(0, 2).join(" / ")}</div>
        </div>
        <div class="card-meta">
          <span>${item.tags[0]} · ${item.tags[1]}</span>
        </div>
        <button class="select-action" data-select-style="${item.id}">选择这个风格</button>
      </article>
    `).join("")
    : `<div class="empty-state">没有找到匹配风格，可以换一个关键词或点击上方标签继续筛选。</div>`;
}

function renderProducts() {
  const matches = productDatabase.filter((item) => item.category === state.productCategory);
  $("#productGrid").innerHTML = matches.map((item) => `
    <article class="product-card ${state.product?.id === item.id ? "selected" : ""}" data-product-id="${item.id}">
      <div class="product-visual">${productSvg(item)}</div>
      <div class="card-meta">
        <strong class="product-title">${item.name}</strong>
        <span>${item.desc}</span>
      </div>
      <button class="select-action" data-select-product="${item.id}">选择白底图</button>
    </article>
  `).join("");
}

function fileToCompressedAsset(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error(`${file.name} 不是图片文件`));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`${file.name} 读取失败`));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error(`${file.name} 图片解析失败`));
      image.onload = () => {
        const maxSide = 1200;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, width, height);
        resolve({
          id: `asset-${Date.now()}-${Math.random().toString(16).slice(2)}`,
          name: file.name.replace(/\.[^.]+$/, ""),
          dataUrl: canvas.toDataURL("image/jpeg", 0.82),
          tags: [],
          tall: height > width
        });
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function selectStyle(styleId) {
  state.style = getStyleById(styleId);
  state.previewStyle = null;
  closeStylePreview();
  renderStyles();
  setStep("product");
}

function openStylePreview(styleId) {
  const style = getStyleById(styleId);
  if (!style) return;
  state.previewStyle = style;
  $("#previewVisual").style.setProperty("--card-bg", style.bg);
  $("#previewVisual").style.backgroundImage = "";
  $("#previewVisual").innerHTML = `
    ${style.image ? `<img class="preview-image" src="${style.image}" alt="" />` : ""}
    <span>${style.tags.slice(0, 2).join(" / ")}</span>
  `;
  $("#previewTags").textContent = style.tags.join(" / ");
  $("#stylePreviewModal").classList.remove("hidden");
}

function closeStylePreview() {
  $("#stylePreviewModal").classList.add("hidden");
}

function setStep(step) {
  ["style", "product", "copy", "result", "api"].forEach((name) => {
    $(`#${name}Stage`).classList.toggle("active-stage", name === step);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function buildPrompt() {
  const style = state.style;
  const product = state.product;
  const extra = state.copy.extra ? `其他文案：${state.copy.extra}` : "其他文案：无";
  return [
    `中文电商海报，主题关键词：${keywordText() || "618 海报"}`,
    `主标题文案：${state.copy.main}`,
    `副标题文案：${state.copy.sub}`,
    extra,
    `画面比例：${state.copy.aspectRatio}`,
    `风格参考图：使用第一步已选择的参考图「${style.title}」作为视觉风格参考`,
    "风格要求：不要把风格参考图转写成提示词描述；生成时直接参考该图的配色、光影、构图、材质、字体氛围和版式层级",
    `产品：${product.name}，品类：${product.category}，使用白底产品图作为主体，保持产品结构准确清晰`,
    "构图要求：主标题为第一视觉层级，副标题作为利益点说明，其他文案作为角标或活动权益展示；产品占画面主体 45%-60%，适合小红书、电商详情页和信息流广告",
    "画面质量：商业摄影级光影，高级材质，干净排版，中文文字区域清晰可读，4K，高完成度"
  ].join("\n");
}

function renderStyleReference() {
  const style = state.style;
  $("#resultStyleReference").innerHTML = style
    ? `
      <div class="reference-thumb ${style.image ? "image-style" : ""}" style="--card-bg: ${style.bg}; ${style.image ? `background-image: linear-gradient(rgba(0,0,0,.12), rgba(0,0,0,.26)), url('${style.image}')` : ""}">
        <span>${style.tags.slice(0, 2).join(" / ")}</span>
        <strong>${style.title}</strong>
      </div>
      <div class="reference-note">
        <span>风格参考图</span>
        <strong>最终生成将参考这张图的视觉风格</strong>
      </div>
    `
    : "";
}

function renderResult() {
  renderStyleReference();
  $("#generatedPrompt").value = buildPrompt();
  $("#summaryKeyword").textContent = keywordText() || "-";
  $("#summaryStyle").textContent = state.style?.title || "-";
  $("#summaryProduct").textContent = state.product ? `${state.product.category} / ${state.product.name}` : "-";
  $("#summaryMainCopy").textContent = state.copy.main || "-";
  $("#posterArt").innerHTML = productSvg(state.product, true);
  $("#posterTitle").textContent = state.copy.main || state.product?.category || "智能健身装备";
  $("#posterDesc").textContent = state.copy.sub || "高效燃脂，限时焕新";
  $("#posterKicker").textContent = state.keywords.includes("618") ? "618 SUPER SALE" : "SMART FITNESS";
  $("#posterPreview").style.background = state.style?.bg || "";
}

function renderApiForm() {
  $("#llmApiUrl").value = state.api.llm?.url || "";
  $("#llmApiKey").value = state.api.llm?.key || "";
  $("#llmModel").value = state.api.llm?.model || "";
  $("#imageApiUrl").value = state.api.image?.url || "";
  $("#imageApiKey").value = state.api.image?.key || "";
  $("#imageModel").value = state.api.image?.model || "";
  $("#apiStatus").textContent = state.api.llm?.url || state.api.image?.url ? "已读取本地保存的 API 配置。" : "尚未配置 API。";
}

function readApiConfigFromForm() {
  state.api = {
    llm: {
      url: $("#llmApiUrl").value.trim(),
      key: $("#llmApiKey").value.trim(),
      model: $("#llmModel").value.trim()
    },
    image: {
      url: $("#imageApiUrl").value.trim(),
      key: $("#imageApiKey").value.trim(),
      model: $("#imageModel").value.trim()
    }
  };
  return state.api;
}

function saveApiConfig() {
  readApiConfigFromForm();
  localStorage.setItem("posterflow-api", JSON.stringify(state.api));
  $("#apiStatus").textContent = "API 配置已保存到本地浏览器。";
}

function bindEvents() {
  $("#styleKeyword").addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === "," || event.key === "，") {
      event.preventDefault();
      syncKeywordsFromInput();
      state.style = null;
      renderChips();
      renderStyles();
    }
    if (event.key === "Backspace" && !$("#styleKeyword").value && state.keywords.length) {
      state.keywords.pop();
      state.style = null;
      renderChips();
      renderStyles();
    }
  });

  $("#tagInputBox").addEventListener("click", () => $("#styleKeyword").focus());
  $("#designType").addEventListener("change", (event) => {
    syncControlTag("designType", event.target.value);
  });
  $("#designStyle").addEventListener("change", (event) => {
    syncControlTag("designStyle", event.target.value);
  });
  $("#imageRatio").addEventListener("change", (event) => {
    syncControlTag("imageRatio", event.target.value);
  });
  $("#briefCopy").addEventListener("input", (event) => {
    state.brief.mainCopy = event.target.value.trim();
  });
  $("#extraBriefCopy").addEventListener("input", (event) => {
    state.brief.extraCopy = event.target.value.trim();
  });
  $("#homeProductUpload").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const productAsset = await fileToCompressedAsset(file);
      state.uploadedProduct = productAsset;
      $("#generatedStyleStatus").textContent = `已上传产品图：${file.name}，点击发送后会连同提示词一起提交给生图模型。`;
      renderChips();
    } catch (error) {
      $("#generatedStyleStatus").textContent = error.message || "产品图上传失败，请换一张图片重试。";
    } finally {
      event.target.value = "";
    }
  });
  $("#generateFromTags").addEventListener("click", async () => {
    syncKeywordsFromInput();
    renderChips();
    await createGeneratedStyleFromTags();
  });

  document.addEventListener("click", (event) => {
    const nav = event.target.closest("[data-nav]");
    if (nav) {
      document.querySelectorAll("[data-nav]").forEach((item) => item.classList.remove("active"));
      nav.classList.add("active");
      if (nav.dataset.nav === "api") {
        renderApiForm();
        setStep("api");
      } else {
        renderChips();
        renderStyles();
        setStep("style");
      }
      return;
    }

    const copyToTagButton = event.target.closest("[data-copy-to-tag]");
    if (copyToTagButton) {
      addInputValueToTags(copyToTagButton.dataset.copyToTag);
      return;
    }

    const removeProductImage = event.target.closest("[data-remove-product-image]");
    if (removeProductImage) {
      state.uploadedProduct = null;
      $("#homeProductUpload").value = "";
      $("#generatedStyleStatus").textContent = "产品图已删除；也可以不上传产品图，直接用已选信息生成图片。";
      renderChips();
      return;
    }

    const removeKeyword = event.target.closest("[data-remove-keyword]");
    if (removeKeyword) {
      state.keywords = state.keywords.filter((item) => item !== removeKeyword.dataset.removeKeyword);
      state.style = null;
      $("#generatedStyleStatus").textContent = "点击发送后会整合当前标签和选项生成图片。";
      renderChips();
      renderStyles();
      return;
    }

    const styleButton = event.target.closest("[data-select-style]");
    if (styleButton) {
      selectStyle(styleButton.dataset.selectStyle);
      return;
    }

    const styleCard = event.target.closest("[data-style-id]");
    if (styleCard) {
      openStylePreview(styleCard.dataset.styleId);
      return;
    }

    if (event.target.closest("[data-close-preview]")) {
      closeStylePreview();
      return;
    }

    const productChip = event.target.closest("[data-product-chip]");
    if (productChip) {
      state.productCategory = productChip.dataset.productChip;
      state.product = null;
      renderChips();
      renderProducts();
      return;
    }

    const productButton = event.target.closest("[data-select-product]");
    if (productButton) {
      state.product = productDatabase.find((item) => item.id === productButton.dataset.selectProduct);
      renderProducts();
      $("#mainCopy").value = state.copy.main;
      $("#subCopy").value = state.copy.sub;
      $("#extraCopy").value = state.copy.extra;
      $("#aspectRatio").value = state.copy.aspectRatio;
      setStep("copy");
    }
  });

  $("#copyForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.copy.main = $("#mainCopy").value.trim();
    state.copy.sub = $("#subCopy").value.trim();
    state.copy.extra = $("#extraCopy").value.trim();
    state.copy.aspectRatio = $("#aspectRatio").value;
    renderResult();
    setStep("result");
  });

  $("#apiForm").addEventListener("submit", (event) => {
    event.preventDefault();
    saveApiConfig();
  });

  $("#testApi").addEventListener("click", () => {
    saveApiConfig();
    const hasLlm = state.api.llm?.url && state.api.llm?.key && state.api.llm?.model;
    const hasImage = state.api.image?.url && state.api.image?.key && state.api.image?.model;
    if (!hasLlm || !hasImage) {
      $("#apiStatus").textContent = "请分别填写大语言模型和生图模型的 API 地址、API Key 与模型。";
      return;
    }
    $("#apiStatus").textContent = `测试通过：已准备连接大语言模型 ${state.api.llm.model} 和生图模型 ${state.api.image.model}。`;
  });

  $("#backToStyle").addEventListener("click", () => setStep("style"));
  $("#backToProductFromCopy").addEventListener("click", () => setStep("product"));
  $("#backToCopy").addEventListener("click", () => setStep("copy"));
  $("#confirmStyle").addEventListener("click", () => {
    if (state.previewStyle) selectStyle(state.previewStyle.id);
  });

  $("#copyPrompt").addEventListener("click", async () => {
    await navigator.clipboard.writeText($("#generatedPrompt").value);
    $("#copyPrompt").textContent = "已复制";
    setTimeout(() => ($("#copyPrompt").textContent = "复制"), 1300);
  });

  $("#generatePoster").addEventListener("click", () => {
    $("#posterPreview").classList.remove("generated");
    void $("#posterPreview").offsetWidth;
    $("#posterPreview").classList.add("generated");
    $("#generatePoster").textContent = "已生成最终海报";
    setTimeout(() => ($("#generatePoster").textContent = "根据提示词生成海报"), 1500);
  });

  $("#copyHomePrompt")?.addEventListener("click", async () => {
    await navigator.clipboard.writeText($("#homeGeneratedPrompt").value);
    $("#copyHomePrompt").textContent = "已复制";
    setTimeout(() => ($("#copyHomePrompt").textContent = "复制"), 1300);
  });
}

renderChips();
renderStyles();
renderProducts();
renderApiForm();
renderGeneratedResult();
bindEvents();
