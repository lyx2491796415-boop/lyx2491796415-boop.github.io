---
title: "测例工坊（AI Testcase Studio）：把功能需求变成可复核测试用例的本地工作台"
description: "用 Flask、SQLite 和阿里云百炼搭建的本地测试工作台：按四种经典测试方法生成并人工复核测试用例、导出 Excel 友好的 CSV，并支持轻量 HTTP 接口测试。"
pubDatetime: 2026-12-26T08:00:00+08:00
category: "项目复盘"
tags:
  - 软件测试
  - Python
  - Flask
  - AI 工具
featured: true
draft: false
---

## 做什么

测例工坊是一个在本地运行的 Flask 应用，主要有两个模块：用例生成与人工复核（路径 /），以及轻量接口测试（路径 /api-test）。

在用例生成页输入一段功能需求后，应用会生成结构化的测试用例。提示词要求生成 8 至 12 条，每条包含标题、场景类型、操作步骤和预期结果。生成的项目和用例保存在本地 SQLite 数据库中。

- 在线编辑：生成的用例可以直接在页面上修改标题、场景类型、操作步骤和预期结果，然后保存。
- 历史回看：页面会列出以前生成过的项目，点开即可回看对应的用例。
- 导出 CSV：导出的文件以 UTF-8 BOM 开头，用 Excel 打开时中文不会乱码。
- 测试报告：每个项目可以打开一份测试报告，汇总需求原文、用例总数和按场景类型的统计，以及接口测试的执行情况。

接口测试页会对填写的地址发起真实的 GET 或 POST 请求，超时时间为 10 秒。默认以 2xx 状态码判定通过；如果填写了预期状态码，则按状态码是否与预期一致来判定。每次执行都会记录状态码、耗时和报错信息，页面展示最近 50 条记录，并汇总执行次数与通过情况。

> **核心边界**
> AI 负责起草，你负责判断，每一条用例都应经过人工复核。

## 实现亮点

- 测试方法参考：knowledge 目录里有 4 份测试方法说明，分别是边界值分析、等价类划分、错误推测法和场景法。`load_knowledge()` 会读取这些文本并加入提示词，同时要求模型不要编造需求里没有说明的规则。
- 模型调用：后端调用阿里云百炼的 qwen-plus 模型，要求返回 JSON 对象（`response_format` 为 `json_object`），temperature 设为 0.2。
- 结果校验：`validate_cases()` 会检查返回结果，只保留标题、场景类型、操作步骤、预期结果四项都不为空的用例。
- 无密钥演示：设置 `AI_TESTCASE_MOCK=1` 后，不需要 API Key 也能用内置的示例用例跑通生成、编辑和导出流程。
- 自动化测试：`tests/test_app.py` 里有 16 个 pytest 测试，覆盖首页、生成与编辑、CSV 导出、历史记录、接口测试、预期状态码判断、测试报告和参考文本读取等。

## 怎么跑起来

1. 克隆仓库：`git clone https://github.com/lyx2491796415-boop/ai-testcase-studio`
2. 安装依赖：Flask、python-dotenv、pytest、requests。注意仓库当前的 `requirements.txt` 第 3 行缺少换行，pytest 和 requests 写在了同一行，用这个文件安装时需要先把它们拆成两行，或者直接在命令行安装这四个包。
3. 配置 `.env`：复制 `.env.example` 为 `.env`，填入 `DASHSCOPE_API_KEY`；如果只想演示，可以设置 `AI_TESTCASE_MOCK=1`。
4. 启动应用：运行 `python app.py`，然后在浏览器打开 http://127.0.0.1:5000 。
5. 运行测试：执行 `pytest`，确认测试通过。

```bash
git clone https://github.com/lyx2491796415-boop/ai-testcase-studio
cd ai-testcase-studio
pip install flask python-dotenv pytest requests
cp .env.example .env
python app.py
pytest
```

## 后续计划

- 接口测试支持自定义请求头和 JSON 请求体，并增加更多断言方式。目前可以填写预期状态码，但还不能自定义请求头和请求体。
- 支持单独新增或删除某一条用例。
- 修复 `requirements.txt` 第 3 行缺少换行的问题，并为仓库补上 README。
