# 三级项目 AGENTS.md

> 本文件专属于 `三级项目/` 子目录，指导该目录下全栈项目的开发。
> 仓库根目录的 `AGENTS.md` 继续管理本仓库所有其他内容。

## 项目结构与技术栈

- **前端**：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，**禁止**使用任何第三方库、框架、CDN 链接
  - 子目录约定：`frontend/css/`、`frontend/js/`、`frontend/fonts/`（存放 iconfont 图标文件，如果有）、`frontend/images/`
- **后端**：`backend/` 目录，Node.js + Express，RESTful + MVC 风格
  - 所有接口以 `/api/` 为前缀，**端口固定 8528**
  - 使用 `express.static` 托管 `frontend/` 静态资源目录
  - 使用 `cors` 中间件开放全部跨域访问（本配置仅用于课程作业）
  - 依赖安装前切换 npm 源为国内镜像：`npm config set registry https://registry.npmmirror.com`
  - 安装依赖命令：`npm i <包名>`
- **数据库**：MySQL（本地用户名 root、密码 Root@123）
  - 凭据写入 `backend/.env`（变量名：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`）
  - 凭据**不得出现在任何代码文件或本 AGENTS.md** 中
  - `backend/.env` 必须加入 `.gitignore`
  - 每张表建立后，**插入至少 8 条有真实业务意义的测试数据**

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名），**一律以 `wre_` 开头**
- 每个新建文件头部必须包含如下注释块（UTF-8，中文保留原样）：

```
姓名：【王如恩】 | 学号：【24002120528】 | 时间：yyyy-mm-dd | 大模型：<本次使用的大模型名称>
```

## 记录文件（**一律追加写入，禁止覆盖已有内容**）

- `wangruen_prompt.md`（项目根目录，三级项目的指令追加到此文件末尾）：每次向 AI 发出开发指令后，追加 **时间 | 提示词全文 | 大模型名称**
- `backend/wre_interface.md`：每次创建或修改接口后，追加 **接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间**
- `backend/wre_database.md`：每次建表、改表或插入数据后，按执行顺序追加 **对应 SQL 语句（含测试数据的 INSERT）**，要求仅凭此文件即可在新机器上完整重建数据库
- **统一 JSON 响应格式**：

```json
{ "code": 0, "msg": "提示信息", "data": {...} }
```

`code = 0` 表示成功，非 0 表示失败。

## 前端约定

- 服务器返回的数据和错误信息**必须**输出到浏览器控制台（`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；**文件名包含 `detail` 的页面除外**

## 工作流

1. 接到任务先把本次提示词**追加**到根目录的 `24002120528-王如恩.txt`（项目级日志）和 `wangruen_prompt.md`（三级项目专属日志）
2. 后端先设计数据库表 → 写入 `backend/wre_database.md` → 执行 SQL → 再写接口
3. 每个接口写完立刻更新 `backend/wre_interface.md` 和统一响应格式
4. 前端写完立即本地启动 Express（`node backend/server.js`）实测

## 安全红线

- `.env` 永不上传（`.gitignore` 必须覆盖 `backend/.env`）
- 端口 8528 固定，不与四级项目的 8325、诗词服务器的 3004 冲突
- 任何凭据不得硬编码到 JS/HTML 文件中
