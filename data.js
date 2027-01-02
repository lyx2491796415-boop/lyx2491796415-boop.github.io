// 痞帅 · AI 实践与作品集 — 站点数据源
window.SITE_DATA = {
  profile: {
    name: "痞帅",
    monogram: "PS",
    handle: "lyx2491796415-boop",
    title: "痞帅 · AI 实践与作品集",
    subtitle: "AI TESTER · FULL-STACK BUILDER · IOT TINKERER",
    bio: "写代码、跑测试，也折腾 AI 工具和物联网。把想法拆解成可运行、可复核、可交互的本地工具与可视化实验。",
    location: "CHINA · UTC+8",
    coords: "31°14' N · 121°28' E",
    email: "lyx2491796415@gmail.com",
    github: "https://github.com/lyx2491796415-boop",
    launchDate: "2026-11-18",
    status: "正在打磨 AI 测试与交互作品集",
    headlines: [
      "把好奇心写成可复核的 AI 工具",
      "写代码 · 跑测试 · 折腾物联网",
      "从本地工作台到十万粒子宇宙"
    ]
  },

  marqueeItems: [
    "AI TESTCASE STUDIO",
    "MQTT IOT MONITOR",
    "PARTICLE ULTRA · 100K",
    "FLASK + SQLITE",
    "VUE 3 + ELEMENT PLUS",
    "PYTEST AUTOMATION",
    "CANVAS 2D INTERACTION",
    "TELEGRAM ALERTING",
    "阿里云百炼 API"
  ],

  projects: [
    {
      id: "ai-testcase-studio",
      name: "ai-testcase-studio",
      title: "测例工坊 · AI 测试用例工作台",
      group: "featured",
      lang: "Python",
      pushed: "2026-12-27",
      badge: "FLAGSHIP // 01",
      summary: "用 Flask、SQLite 和阿里云百炼搭建的本地测试工作台：按四种经典测试方法生成并人工复核测试用例、导出 Excel 友好的 CSV，并支持轻量 HTTP 接口测试。",
      tags: ["Python", "Flask", "SQLite", "阿里云百炼", "pytest"],
      repo: "https://github.com/lyx2491796415-boop/ai-testcase-studio",
      articleSlug: "ai-testcase-studio-review",
      accent: "#2563eb",
      highlights: [
        "支持等价类划分、边界值分析、判定表、场景法 4 种经典测试设计方法",
        "AI 生成结果落地到 SQLite，支持人工逐条审核、修改与状态流转",
        "一键导出带 BOM 的 UTF-8 CSV，直接用 Excel 打开不乱码",
        "内置轻量 HTTP 接口测试模块与 pytest 自动化验证"
      ],
      visual: "testcase"
    },
    {
      id: "mqtt-demo",
      name: "mqtt-demo",
      title: "不用硬件的物联网设备监控平台",
      group: "featured",
      lang: "Python",
      pushed: "2026-12-20",
      badge: "FLAGSHIP // 02",
      summary: "无需实体传感器，用 Python 模拟器通过 MQTT 协议持续上报设备遥测数据，实现 SQLite 持久化、Vue 3 实时监控面板与 Telegram 异常告警。",
      tags: ["Python", "MQTT", "SQLite", "Vue 3", "Telegram 告警"],
      repo: "https://github.com/lyx2491796415-boop/mqtt-demo",
      articleSlug: "mqtt-demo-notes",
      accent: "#0891b2",
      highlights: [
        "纯软件模拟多台物联网节点周期性上报温湿度、电量与在线状态",
        "MQTT Broker 订阅消息异步入库 SQLite，记录完整历史趋势",
        "Vue 3 前端实时刷新设备指标与状态卡片",
        "内置阈值规则引擎，触发异常自动推送 Telegram 告警消息"
      ],
      visual: "mqtt"
    },
    {
      id: "particle-ultra",
      name: "particle-ultra",
      title: "粒子掌门 · 十万粒子交互宇宙",
      group: "featured",
      lang: "HTML",
      pushed: "2026-12-07",
      badge: "FLAGSHIP // 03",
      summary: "单文件纯 HTML + Canvas 2D 构建的高密度粒子交互宇宙，融合摄像头手势识别与音频频谱响应，在浏览器中实现丝滑的十万级视觉特效。",
      tags: ["HTML", "Canvas 2D", "摄像头手势", "音频频谱"],
      repo: "https://github.com/lyx2491796415-boop/particle-ultra",
      articleSlug: "particle-ultra-perf",
      accent: "#7c3aed",
      highlights: [
        "零构建依赖，浏览器打开即可体验高密度粒子形态切换",
        "支持鼠标/手势牵引与排斥力场交互",
        "接入 Web Audio 频谱分析，让粒子随音乐节拍律动",
        "针对 Canvas 2D 批处理与 TypedArray 进行帧率优化"
      ],
      visual: "particle"
    },
    {
      id: "campus-idle-market",
      name: "campus-idle-market",
      title: "校园闲置交易 App",
      group: "course",
      lang: "Vue",
      pushed: "2026-11-21",
      badge: "LAB // 04",
      summary: "面向移动端体验的校园二手交易前端应用，基于 Vue 3 + Vant 4 + Vite，涵盖商品瀑布流、分类检索、详情页与发布流程。",
      tags: ["Vue 3", "Vant 4", "Vite"],
      repo: "https://github.com/lyx2491796415-boop/campus-idle-market",
      accent: "#16a34a",
      highlights: [
        "采用 Vant 4 移动端组件库，还原原生级切换与交互手感",
        "完成首页推荐、分类筛选、商品详情与我的页面等核心视图",
        "Vite 快速构建与清晰的模块化目录组织"
      ],
      visual: "vue"
    },
    {
      id: "naiwa-management-system",
      name: "naiwa-management-system",
      title: "奶娃信息管理系统",
      group: "course",
      lang: "Vue",
      pushed: "2026-11-21",
      badge: "LAB // 05",
      summary: "中后台信息管理练习项目，使用 Vue 3 + Element Plus + vue-router 实现列表检索、表单校验、弹窗编辑与多视图导航。",
      tags: ["Vue 3", "Vite", "Element Plus", "vue-router"],
      repo: "https://github.com/lyx2491796415-boop/naiwa-management-system",
      accent: "#0ea5e9",
      highlights: [
        "标准的后台管理布局：侧边菜单、面包屑、条件查询与分页表格",
        "完整的 CRUD 表单验证与状态反馈交互",
        "路由守卫与模块化组件复用练习"
      ],
      visual: "vue"
    },
    {
      id: "naidan-mall-admin",
      name: "naidan-mall-admin",
      title: "奶娃商城 · 管理后台",
      group: "course",
      lang: "Vue",
      pushed: "2026-11-18",
      badge: "LAB // 06",
      summary: "商城后台前端工程，基于 Vue 3 + Vue Router 4 + Vite 5 + Less，覆盖商品、订单与运营配置等常见电商后台模块。",
      tags: ["Vue 3", "Vue Router 4", "Vite 5", "Less"],
      repo: "https://github.com/lyx2491796415-boop/naidan-mall-admin",
      accent: "#f59e0b",
      highlights: [
        "Less 预处理器统一主题变量与响应式样式规范",
        "Vue Router 4 嵌套路由组织后台多级页面",
        "Vite 5 现代化前端工程配置"
      ],
      visual: "vue"
    }
  ],

  articles: [
    {
      slug: "ai-testcase-studio-review",
      index: "01",
      title: "测例工坊（AI Testcase Studio）：把功能需求变成可复核测试用例的本地工作台",
      category: "项目复盘",
      date: "2026-12-26",
      readTime: "约 4 分钟",
      featured: true,
      tags: ["软件测试", "Python", "Flask", "AI 工具"],
      summary: "用 Flask、SQLite 和阿里云百炼搭建的本地测试工作台：按四种经典测试方法生成并人工复核测试用例、导出 Excel 友好的 CSV，并支持轻量 HTTP 接口测试。",
      sections: [
        {
          id: "why-build",
          heading: "为什么做这个本地工作台？",
          body: [
            "直接把需求扔进聊天框让大模型“帮我写 20 条测试用例”，看似很快，但在真实测试流程里通常有三个痛点：覆盖维度不可控、生成结果没法逐条审核修订、也很难直接导入 Excel 或测试管理工具。",
            "测例工坊（AI Testcase Studio）的目标很明确：把 AI 当成可约束的初稿引擎，再用 Flask + SQLite 提供一套轻量、离线可控、方便人工复核与导出的本地工作台。"
          ]
        },
        {
          id: "four-methods",
          heading: "结构化约束：四种经典测试方法",
          body: [
            "在 Prompt 层不再使用笼统的“请生成测试用例”，而是让用户显式勾选测试方法：等价类划分、边界值分析、判定表、场景法，并强制模型输出统一字段（模块、标题、前置条件、步骤、预期结果、优先级、方法标签）。"
          ],
          code: {
            lang: "python",
            label: "methods.py",
            content: `TEST_METHODS = {
    "equivalence": "等价类划分：覆盖有效/无效输入分区",
    "boundary":    "边界值分析：验证最小值、临界值与越界值",
    "decision":    "判定表法：梳理多条件组合与对应动作",
    "scenario":    "场景法：还原主流程与典型异常分支",
}`
          }
        },
        {
          id: "csv-export",
          heading: "Excel 友好的 CSV 导出",
          body: [
            "Windows 上的 Excel 直接打开普通 UTF-8 CSV 经常中文乱码。导出逻辑里加上 utf-8-sig BOM 头，既保持纯文本可版本化，又能让测试同事双击直接开。"
          ],
          code: {
            lang: "python",
            label: "export_csv.py",
            content: `def export_cases_csv(rows):
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "模块", "测试方法", "用例标题", "预期结果", "审核状态"])
    for r in rows:
        writer.writerow([r["id"], r["module"], r["method"], r["title"], r["expected"], r["status"]])
    # utf-8-sig 确保 Excel 打开中文不乱码
    return output.getvalue().encode("utf-8-sig")`
          }
        },
        {
          id: "review-loop",
          heading: "人工复核 + 轻量接口测试闭环",
          body: [
            "生成的每条用例默认进入「待复核」状态，支持编辑步骤、标记通过或驳回。同时工具内置了轻量 HTTP 接口调试台，可以直接验证需求里对应的 REST API 返回码与 JSON 字段，并配合 pytest 跑回归校验。",
            "下一步计划加入需求变更 Diff 对比，以及把审核通过的用例一键同步成 Markdown / 测试报告。"
          ]
        }
      ]
    },
    {
      slug: "mqtt-demo-notes",
      index: "02",
      title: "不用硬件的物联网设备监控平台：MQTT + SQLite + Vue 3 实践笔记",
      category: "架构笔记",
      date: "2026-12-20",
      readTime: "约 3 分钟",
      featured: false,
      tags: ["Python", "MQTT", "IoT", "Vue 3"],
      summary: "通过虚拟设备模拟器上报 MQTT 遥测数据，完成数据入库、实时可视化与 Telegram 阈值告警的完整闭环，零硬件成本跑通物联网全链路。",
      sections: [
        {
          id: "architecture",
          heading: "全链路数据流设计",
          body: [
            "学习物联网监控并不一定要先买开发板。用 Python 脚本模拟 3~5 台传感器节点，按主题设备 ID（如 devices/sensor-01/telemetry）定时发布 JSON 遥测数据到 MQTT Broker，就能 1:1 复现真实场景。"
          ],
          code: {
            lang: "json",
            label: "telemetry-payload.json",
            content: `{
  "device_id": "sensor-01",
  "temperature": 28.4,
  "humidity": 61.2,
  "battery": 87,
  "status": "online"
}`
          }
        },
        {
          id: "alerting",
          heading: "异步入库与 Telegram 告警",
          body: [
            "后端消费者订阅通配符主题 devices/+/telemetry，先写入 SQLite 时序表，再交给轻量规则判断：当温度超过阈值或设备心跳超时时，调用 Telegram Bot API 推送带设备 ID 与时间戳的告警消息，避免静默故障。"
          ]
        }
      ]
    },
    {
      slug: "particle-ultra-perf",
      index: "03",
      title: "粒子掌门（particle-ultra）：Canvas 2D 高密度粒子交互性能拆解",
      category: "前端实验",
      date: "2026-12-07",
      readTime: "约 3 分钟",
      featured: false,
      tags: ["HTML", "Canvas 2D", "性能优化", "交互设计"],
      summary: "在不引入重型 3D 引擎的前提下，利用紧凑数据结构、批量绘制与力场衰减，让浏览器稳定跑起高密度粒子宇宙。",
      sections: [
        {
          id: "data-layout",
          heading: "减少 GC：避免海量小对象分配",
          body: [
            "粒子数量拉高后，最怕的不是单帧计算量，而是每帧创建大量临时对象触发垃圾回收抖动。采用扁平化的 Float32Array 存储位置与速度，把内存访问变得连续且友好。"
          ],
          code: {
            lang: "javascript",
            label: "particles.js",
            content: `const COUNT = 8000;
const px = new Float32Array(COUNT);
const py = new Float32Array(COUNT);
const vx = new Float32Array(COUNT);
const vy = new Float32Array(COUNT);`
          }
        },
        {
          id: "try-it",
          heading: "直接在本站「实验终端」里玩一把",
          body: [
            "本站顶部导航里的「实验终端」已经内置了一个轻量版实时粒子宇宙，支持切换星环 / 矩阵 / 波浪形态、调节密度，以及鼠标吸引或点击爆裂。"
          ]
        }
      ]
    }
  ],

  knowledgeMap: [
    { id: "01", title: "AI 工具与工作流", count: "2 篇", desc: "Prompt 结构化、阿里云百炼接入、生成结果人工复核机制。", tag: "AI 工具" },
    { id: "02", title: "软件测试与 QA", count: "1 篇", desc: "等价类/边界值/判定表/场景法、pytest、HTTP 接口回归测试。", tag: "软件测试" },
    { id: "03", title: "Python 后端工程", count: "2 篇", desc: "Flask 本地服务、SQLite 轻量持久化、CSV 编码与导出。", tag: "Python" },
    { id: "04", title: "物联网与 MQTT", count: "1 篇", desc: "虚拟设备模拟、Topic 规范、异步入库与 Telegram 告警。", tag: "MQTT" },
    { id: "05", title: "Vue 3 前端应用", count: "3 仓", desc: "Vant 4 移动端、Element Plus 后台、Vite 5 与组件化。", tag: "Vue 3" },
    { id: "06", title: "创意交互与 Canvas", count: "1 篇", desc: "粒子力场、Float32Array 优化、手势与音频频谱可视化。", tag: "Canvas 2D" }
  ],

  toolbox: [
    { name: "Flask + SQLite", group: "后端底座", desc: "轻量本地 Web 工具黄金搭档，零数据库运维，开箱即用。" },
    { name: "阿里云百炼", group: "AI 引擎", desc: "接入大模型能力，为测例工坊提供可控的结构化生成。" },
    { name: "pytest", group: "质量保障", desc: "简洁高效的 Python 自动化测试框架与回归验证利器。" },
    { name: "MQTT / Paho", group: "物联网", desc: "低开销发布/订阅消息协议，轻松搭建设备遥测闭环。" },
    { name: "Vue 3 + Vite 5", group: "前端工程", desc: "开发体验极佳的现代前端技术栈，配合 Element Plus / Vant 4。" },
    { name: "Canvas 2D / Web Audio", group: "创意实验", desc: "原生浏览器图形与音频 API，零依赖做高帧率交互宇宙。" },
    { name: "Telegram Bot API", group: "消息告警", desc: "几行代码即可打通异常阈值实时手机推送。" },
    { name: "GitHub Pages + RSS", group: "发布体系", desc: "纯静态托管，推送即上线，搭配标准 RSS 订阅。" }
  ],

  skills: [
    { name: "Python / Flask / pytest", level: 88 },
    { name: "软件测试设计与接口调试", level: 86 },
    { name: "AI Prompt 与本地工具集成", level: 84 },
    { name: "Vue 3 / Vite / 前端交互", level: 78 },
    { name: "MQTT / SQLite / 监控告警", level: 76 },
    { name: "Canvas 2D / 动效实验", level: 72 }
  ],

  timeline: [
    { date: "2027-01", title: "个人博客与作品集全面重构", desc: "融合战术蓝图 / 极客荧碳 / 星海墨夜 3 模主题、⌘K 命令面板、实时粒子实验室与统一 RSS。" },
    { date: "2026-12-27", title: "发布测例工坊（AI Testcase Studio）", desc: "完成四种经典测试方法生成、SQLite 审核流、Excel CSV 导出与接口调试台。" },
    { date: "2026-12-20", title: "完成无硬件 MQTT 监控平台", desc: "跑通模拟器 → Broker → SQLite → Vue 3 → Telegram 告警闭环。" },
    { date: "2026-12-07", title: "粒子掌门 · 十万粒子交互宇宙上线", desc: "实现 Canvas 2D 高密度粒子、手势与音频频谱交互。" },
    { date: "2026-11", title: "完成 3 个 Vue 3 实战与课程项目", desc: "校园闲置交易 App、奶娃信息管理系统、奶娃商城管理后台。" }
  ]
};

// 项目复盘：从上到下按步骤读。新项目照着加一组 steps 即可。
// error 只写实际遇到的问题；没有就留空，不要编。
(function () {
  const logs = {
    "ai-testcase-studio": [
      {
        title: "先记下聊天框生成用例为什么不能用",
        body: "直接把需求丢进聊天框，让模型写二十条用例，看起来很快。真正拿去用时有三处接不上：覆盖哪些测试方法说不清，生成结果不能逐条改，也导不进 Excel。",
        error: "用例停在聊天记录里。复核、修改、再导出，每一步都要手工复制。"
      },
      {
        title: "收成一个只在本地跑的工作台",
        body: "用 Flask 提供页面，用 SQLite 把用例存下来。生成只是初稿，数据和审核状态留在自己机器上。"
      },
      {
        title: "生成前先选定测试方法",
        body: "不再写笼统的「帮我生成用例」。页面上勾选等价类划分、边界值分析、判定表或场景法，并要求输出固定字段：模块、标题、前置条件、步骤、预期结果、优先级、方法标签。"
      },
      {
        title: "生成结果先进入待复核",
        body: "每条用例默认是待复核。可以改步骤，也可以标通过或驳回。模型给出的内容不直接当成最终用例。"
      },
      {
        title: "导出成 Excel 能打开的 CSV",
        body: "列表导出成 CSV，方便测试同事用 Excel 打开。",
        error: "Windows 上的 Excel 直接打开普通 UTF-8 CSV，中文会乱码。导出改成 utf-8-sig，文件头带 BOM 之后，双击打开才是正常中文。"
      },
      {
        title: "同一张工作台里加上接口验证",
        body: "里面放了一个轻量 HTTP 调试台，用来看返回码和 JSON 字段，并用 pytest 做回归。需求变更对比，以及审核通过后导出 Markdown 报告，当时写在下一步，还没有做。"
      }
    ],
    "mqtt-demo": [
      {
        title: "没有开发板，先决定链路怎么走",
        body: "要练的是「设备上报 → 入库 → 面板 → 告警」这一整段，不是先买硬件。",
        error: "手头没有传感器。如果停在这里等板子，监控页面和告警都写不了。改成用 Python 模拟 3 到 5 个节点，按周期发遥测。"
      },
      {
        title: "定好主题和报文",
        body: "模拟节点往 devices/sensor-01/telemetry 这类主题发 JSON，里面有设备号、温度、湿度、电量和在线状态。"
      },
      {
        title: "订阅之后写入 SQLite",
        body: "后端订阅 devices/+/telemetry，先把消息记进 SQLite，留下历史，而不是只在内存里闪一下。"
      },
      {
        title: "用 Vue 3 把设备摊在面板上",
        body: "前端刷新设备卡片和指标，能看见哪台在线、读数是多少。"
      },
      {
        title: "超阈值就推到 Telegram",
        body: "温度超过设定值，或者心跳超时，就用 Telegram Bot 推一条带设备号和时间的消息。告警不另外做一套 App。"
      }
    ],
    "particle-ultra": [
      {
        title: "先限定在浏览器里的 Canvas 2D",
        body: "不引入三维引擎。一个 HTML 文件打开就能跑，粒子形态、鼠标和后面的声音都放在这一页里。"
      },
      {
        title: "粒子一多，画面开始抖",
        body: "数量拉高之后，单帧的数学运算还不是最先垮掉的部分。",
        error: "每一帧都新建很多临时对象，垃圾回收一进来，帧率就抖。位置和速度改成连续的 Float32Array 之后，这个问题才压下去。本站实验终端是缩小版，不是仓库里那份高密度原文件。"
      },
      {
        title: "加上能拖动它的力",
        body: "鼠标和手势可以牵引或排斥粒子，点击可以打散一片。"
      },
      {
        title: "把声音接进去",
        body: "用 Web Audio 读频谱，粒子跟着节拍动。到这一步，页面上才是「能玩」而不只是「在画」。"
      }
    ],
    "campus-idle-market": [
      {
        title: "先定移动端的骨架",
        body: "用 Vue 3、Vant 4 和 Vite。组件按手机页面来选，不先做桌面后台。"
      },
      {
        title: "把「看商品」这条路走通",
        body: "首页推荐、分类筛选、商品详情先能点开。没有这三页，后面的发布没有地方承接。"
      },
      {
        title: "再补发布和我的",
        body: "发布流程和「我的」页面接在同一套路由里。这一版是前端练习，没有另写一套后端。"
      }
    ],
    "naiwa-management-system": [
      {
        title: "先摆出后台的壳",
        body: "侧边菜单、面包屑、内容区。用的是 Vue 3 和 Element Plus。"
      },
      {
        title: "列表先能查、能翻页",
        body: "条件查询和分页表格放在主视图里，这是后面所有编辑的入口。"
      },
      {
        title: "表单负责新增和修改",
        body: "弹窗里做校验，提交之后给状态反馈。通过和失败都要能看出来，而不是只 console 一条。"
      },
      {
        title: "用路由把页面分开",
        body: "vue-router 把列表和编辑拆开，并练了路由守卫。数据仍然是这个练习项目里的前端数据。"
      }
    ],
    "naidan-mall-admin": [
      {
        title: "先把样式变量收进 Less",
        body: "颜色和间距不散落在每个页面里。后面改主题只动变量。"
      },
      {
        title: "用嵌套路由分出后台层级",
        body: "Vue Router 4 负责多级页面。商品、订单、运营配置各走自己的子路由。"
      },
      {
        title: "按后台常见模块把页面补上",
        body: "这一版覆盖商品、订单和运营配置这几块常见页面，工程用 Vite 5。没有写成已经上线的商城。"
      }
    ]
  };

  window.SITE_DATA.projects.forEach((project) => {
    if (logs[project.id]) project.steps = logs[project.id];
  });
})();

