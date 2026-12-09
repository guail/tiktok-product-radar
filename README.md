# TikTok Product Radar

一套 TikTok 商品情报采集 → 浏览器自动化 → 管理后台的端到端系统，独立开发。
三个模块可单独使用，也可串成一条流水线：`collector` 发现商品 → `extension` 抓取详情/批量跟进 → `admin` 统一管理与协同。

> 本项目为个人独立开发的作品集展示，**不含任何真实业务数据、用户个人信息或密钥**。
> 实际运行中积累的商品库、样品跟进记录、账号信息均未入库。

## 模块

| 目录 | 说明 | 技术栈 |
| --- | --- | --- |
| `collector/` | TikTok 热榜/商品数据采集，官方页面数据解析与导出 | Python · Selenium/requests · pandas |
| `extension/` | 浏览器扩展：单品抓取、PID 队列批量自动化、与管理后台认证同步 | Chrome Extension MV3 · 原生 JS |
| `admin/` | 管理后台：商品池、样品跟进、批量导入、多用户权限、自定义页面 | React + Vite · FastAPI + SQLAlchemy · SQLite |

## 数据规模（真实运行中，非仓库内数据）

- 商品池累计沉淀 **1654 个商品**（PID 唯一去重）
- 样品跟进记录 **1657 条**
- 商品图本地化覆盖率 **100%**
- 后台支持 **6 个用户**、管理员/员工两种角色，项目内迭代至 v1.3

## 快速开始

### collector（采集）

```bash
pip install -r collector/requirements.txt  # 若脚本依赖见文件头注释
python collector/tiktok_extract.py
```

### extension（浏览器扩展）

Chrome 打开 `chrome://extensions` → 开启开发者模式 → 「加载已解压的扩展程序」→ 选择 `extension/` 目录。
在扩展配置页填写管理后台 API 地址即可与后台同步。

### admin（管理后台）

```bash
# 后端
cd admin/backend
pip install -r requirements.txt
cp .env.example .env
# 编辑 .env，把 SECRET_KEY 换成你自己的随机值
python -c "import secrets; print(secrets.token_hex(32))"
python main.py

# 前端（另开一个终端）
cd admin/frontend
npm install
npm run dev
```

后端首次启动会自动创建 SQLite 空库；如需创建登录账号，运行 `python create_admin.py` 按提示输入。

## 设计要点

- **去重与幂等**：商品以平台 PID 为唯一键，重复采集不产生脏数据
- **认证同步**：浏览器扩展通过后台签发的 token 同步数据，凭据不落地在本地脚本
- **异常兜底**：采集与批量动作遇到风控/登录失效时告警，不做无脑重试
- **多用户权限**：后台按 admin / staff 分权，样品记录可指定负责人跟进

## 说明

采集脚本依赖浏览器驱动，`collector/` 中不含驱动二进制文件，请按你本机浏览器版本自行安装匹配驱动。
`collector/sample_hot_100.csv` 为脱敏后的示例数据结构，仅用于展示字段格式。
