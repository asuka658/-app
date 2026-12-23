# 幼儿园教师 AI 助手（毕业设计）

一个面向幼儿园的 AI 助手平台，分**教师端**和**小朋友端**两个角色：

- **教师**：设计提示词 → AI 完善 → 即梦生成**连环画**；生成教学/游戏活动方案、儿歌/故事/古诗/谜语/评语；AI 问答助手；班级管理。
- **小朋友**：看图说话 → AI 评分；上传照片「我的梦想」图生图；「十万个为什么」AI 陪聊（支持语音输入）；「我的勋章」收集成就。

## 用户角色与功能

| 角色 | 功能 |
|---|---|
| **教师** | ① 生成连环画（4 幕起承转合，同一主角贯穿）② 教学/游戏活动方案 ③ 内容生成器（儿歌/故事/古诗/谜语/期末评语）④ AI 问答助手 ⑤ 班级管理（建班、邀请码、看学生作品）⑥ 历史记录（作品可重命名/删除） |
| **小朋友** | ① 看图说话 + AI 评分（儿童友好化展示）② 我的梦想（上传照片 → 图生图）③ 十万个为什么（AI 陪聊 + 语音输入）④ 我的勋章（成就收集）⑤ 加入班级 ⑥ 历史记录 |

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | uniapp（Vue3 + `<script setup>`），HBuilderX 运行，演示环境为浏览器 H5 |
| 后端 | Node.js + Express 5，分层结构（routes / services / models / middleware） |
| 数据库 | MongoDB Atlas（云）+ mongoose |
| 鉴权 | JWT（jsonwebtoken）+ bcryptjs（密码哈希） |
| AI 文本 | DeepSeek（`deepseek-v4-flash` 快速 / `deepseek-chat` 高质量） |
| AI 图片 | 火山引擎「即梦」（文生图 `jimeng_t2i_v40` / 图生图 `jimeng_i2i_v30`） |

## 项目结构

```
kids-story/
├── README.md           # 项目说明(本文件)
├── docs/               # 所有文档集中在这
│   ├── 答辩准备.md      # 答辩材料(源头,在编辑器里看/改)
│   ├── 答辩准备.html    # 手机浏览器版(可折叠/深色模式)
│   ├── 答辩准备.pdf     # 微信发给队友用(手机直接看)
│   ├── 答辩演讲.pptx    # 答辩现场演示 PPT(16:9,PowerPoint/WPS 放映)
│   ├── 个人陈述.md/.html/.pdf  # 5 人答辩个人陈述(按角色各一份,可直接念)
│   ├── API_DOCUMENTATION.md  # 接口文档
│   ├── make-pdf.js     # 改了内容后一键重新生成 PDF
│   ├── make-personal-pdf.js  # 一键重新生成个人陈述 PDF
│   └── make-ppt.js     # 改了内容后一键重新生成 PPT
├── backend/            # Node.js + Express 后端
│   ├── src/
│   │   ├── config/     # 读 .env 环境变量
│   │   ├── middleware/ # 鉴权、日志、错误处理
│   │   ├── models/     # mongoose 数据模型(User/Image/Story/Plan/Class/Generation)
│   │   ├── routes/     # 各接口路由
│   │   ├── services/   # 调用 DeepSeek / 即梦
│   │   ├── utils/      # 图片落盘等工具
│   │   └── index.js    # 服务入口
│   ├── scripts/        # 建测试账号 / 清理数据等脚本
│   ├── uploads/        # 生成的图片(已 gitignore)
│   └── .env            # 密钥配置(已 gitignore)
└── frontend/           # uniapp + Vue3 前端
    ├── api/            # request.js(请求封装)+ index.js(接口集中)
    ├── components/     # app-tabbar 等公共组件
    ├── utils/          # auth.js(登录态)、format.js(时间)、saveImage.js
    └── pages/          # index(登录)、teacher/、child/、history/
```

## 快速启动

### 后端

```bash
cd backend
npm install      # 首次运行装依赖
npm start        # 默认端口 3000
```

启动前先配置密钥：复制 `backend/.env.example` 为 `backend/.env`，填入：

- `DEEPSEEK_API_KEY` — DeepSeek 平台申请
- `VOLC_ACCESS_KEY_ID` / `VOLC_SECRET_ACCESS_KEY` — 火山引擎控制台申请
- `MONGO_URI` — MongoDB Atlas 连接串（形如 `mongodb+srv://...mongodb.net/kids-story`）
- `JWT_SECRET` — 一段随机长字符串

### 前端

1. 用 HBuilderX 打开 `frontend/` 目录；
2. 运行到浏览器（演示）/ 手机 / 小程序；
3. 后端地址在 `frontend/api/request.js` 的 `BASE_URL`，默认 `http://127.0.0.1:3000`。
   ⚠️ **在真机/手机运行时**，`127.0.0.1` 指手机自己，需改成电脑的局域网 IP（如 `http://192.168.x.x:3000`）。

## 接口一览

### 认证

| 方法 | 路径 | 鉴权 | 角色 | 说明 |
|---|---|---|---|---|
| POST | `/auth/register` | 无 | — | 注册 → token |
| POST | `/auth/login` | 无 | — | 登录 → token |

### 教师端

| 方法 | 路径 | 鉴权 | 角色 | 说明 |
|---|---|---|---|---|
| POST | `/generate-prompt` | 要 | teacher | 教学需求 → 分镜提示词 |
| POST | `/generate-image` | 要 | teacher | 分镜脚本 → 连环画（逐帧生成） |
| POST | `/plan` | 要 | teacher | 教学/游戏活动方案 |
| DELETE | `/plan/:id` | 要 | teacher | 删除自己的方案 |
| POST | `/generator` | 要 | teacher | 内容生成器（儿歌/故事/古诗/谜语/评语） |
| DELETE | `/generator/:id` | 要 | teacher | 删除自己的生成记录 |
| POST | `/assistant` | 要 | 任意 | AI 问答（多轮，按角色切换系统提示词） |
| POST | `/class/create` | 要 | teacher | 创建班级（返回邀请码） |
| GET | `/class/my` | 要 | teacher | 我的班级 + 学生列表 |
| GET | `/class/student/:id/works` | 要 | teacher | 查看本班某学生作品 |
| DELETE | `/gallery/:groupId` | 要 | teacher | 删除自己的连环画作品 |
| PUT | `/gallery/:groupId` | 要 | teacher | 重命名自己的作品 |

### 儿童端

| 方法 | 路径 | 鉴权 | 角色 | 说明 |
|---|---|---|---|---|
| POST | `/score` | 要 | child | 看图说话评分 |
| POST | `/dream` | 要 | child | 照片 + 梦想 → 图生图 |
| GET | `/gallery` | 要 | child | 本班老师的连环画作品列表 |
| GET | `/gallery/:groupId` | 要 | child | 某部作品详情（可滑动帧 + 旁白） |
| GET | `/badges` | 要 | child | 我的勋章（按已有数据计算） |
| POST | `/class/join` | 要 | child | 邀请码加入班级 |

### 通用

| 方法 | 路径 | 鉴权 | 角色 | 说明 |
|---|---|---|---|---|
| GET | `/history` | 要 | 任意 | 历史记录（按角色返回不同数据） |
| PUT | `/user/nickname` | 要 | 任意 | 修改昵称 |
| PUT | `/user/password` | 要 | 任意 | 修改密码 |
| GET | `/debug-env` | 无 | — | 配置状态（调试用） |

详细请求/响应见 [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)。

## 数据存储

- **账号/历史/班级/生成记录**：存 MongoDB Atlas 云库（User / Image / Story / Plan / Class / Generation 六张表），重启不丢。
- **生成的图片**：即梦返回 base64 → 后端存到 `backend/uploads/`（已 gitignore）→ 通过 `/uploads/xxx.jpg` 提供。
- **勋章不单独存表**：`GET /badges` 根据孩子已有的看图说话次数/最高分、梦想次数实时计算。

## 安全与隐私说明（答辩可讲）

1. 密码用 **bcryptjs 哈希**存储，不存明文；登录用 **JWT** 鉴权，接口按角色（teacher/child）做权限隔离。
2. `.env` 含真实密钥，**已 gitignore**，绝不提交；`.env.example` 只放占位符。
3. 「我的梦想」上传的儿童原照片**只在内存中传给即梦、不落盘**，只保存生成后的结果图（保护儿童隐私）。
4. `uploads/`、`node_modules/`、`unpackage/` 均被 gitignore。

## 完整体验流程（照着走，所有输入内容已填好）

> 顺序很重要：教师端 **① 生成连环画、② 建班** 要先做，学生端才有图可看、有班可加。

### 准备

- 后端启动：`cd backend && npm start`，看到 `✅ MongoDB 连接成功`。
- HBuilderX 打开 `frontend/` 运行到浏览器。
- 准备一张**正面人像照片**（「我的梦想」用）。

### 账号与班级

| 角色 | 账号 | 密码 | 昵称 |
|---|---|---|---|
| 教师 | teacher01 | 123456 | 王老师 |
| 学生 | xiaoming | 123456 | 小明 |

- 班级名字：**彩虹班**（老师建班时填）
- 邀请码：建班后系统自动生成 6 位，记下来给学生用。

### 教师端（登录 teacher01 / 123456）

1. **生成连环画**：主题填 `小兔子种萝卜` → 生成故事 → 生成连环画（约 2 分钟出 4 幕，可左右滑动看）。
2. **建班**：班级管理 → 班级名填 `彩虹班` → **记下邀请码**。
3. **教学方案**：年龄班 `中班`、领域 `语言`、主题 `春天的秘密`，补充需求 `要有提问互动环节`。
4. **游戏方案**：年龄班 `小班`、领域 `健康`、主题 `小动物搬家`。
5. **内容生成器**：儿歌 `洗手歌`；故事 `勇敢的小刺猬`；古诗 `月亮`；谜语 `小猫咪`；评语 `小明，中班，活泼好动，爱帮助别人`。
6. **AI 问答**：`小朋友挑食不爱吃青菜，有什么好的引导方法？`
7. **历史记录**：查看作品，演示重命名 / 删除。

### 学生端（登录 xiaoming / 123456）

1. **加入班级**：我的班级 → 输入老师的 6 位邀请码 → 加入「彩虹班」。
2. **看图说话**：看图 → 打开「小兔子种萝卜」→ 写一段话（示例：`春天到了，小兔子在菜园里种萝卜。它先挖了一个坑，把种子放进去，每天浇水。过了几天，萝卜发芽了，小兔子开心地笑了。`）→ 提交评分 → 看星级 + 进度条 + 评语。
3. **我的梦想**：上传照片 + 梦想填 `我想当宇航员` → 生成长大后的照片。
4. **十万个为什么**：`为什么天空是蓝色的？`（可点麦克风语音提问）。
5. **我的勋章**：查看成就徽章。

### 联调（老师看学生作品）

教师端 → 班级管理 → 点学生 `xiaoming` → 查看其看图说话 + 评分、我的梦想作品。



