# TaskFlowKanban - 看板项目管理工具

## 项目简介

TaskFlowKanban 是一款基于看板方法的项目管理工具，支持拖拽式任务管理、Sprint 迭代管理、团队协作和实时数据统计。采用 Node.js + Express 后端和 Vue.js 3 前端架构，数据存储使用 SQLite 轻量级数据库。

## 功能特性

- **看板管理**：创建多个看板，支持自定义列和 WIP 限制
- **任务管理**：拖拽移动任务，设置优先级、负责人、截止日期、标签
- **Sprint 管理**：创建 Sprint 迭代，规划任务，跟踪进度
- **团队协作**：看板成员管理，角色权限控制
- **评论与活动**：任务评论和操作活动记录
- **用户系统**：注册、登录、JWT 认证、角色管理

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端 | Node.js + Express.js |
| 前端 | Vue.js 3 (CDN) |
| 数据库 | SQLite (better-sqlite3) |
| 认证 | JWT + bcryptjs |
| 验证 | express-validator |

## 项目结构

```
TaskFlowKanban/
├── Dockerfile
├── README.md
├── repo/
│   ├── package.json
│   ├── server.js              # 应用入口
│   ├── seed.js                # 种子数据
│   ├── config/
│   │   └── database.js        # 数据库配置与初始化
│   ├── models/
│   │   ├── User.js            # 用户模型
│   │   ├── Board.js           # 看板模型
│   │   ├── Task.js            # 任务模型
│   │   ├── Sprint.js          # Sprint模型
│   │   └── Comment.js         # 评论模型
│   ├── routes/
│   │   ├── authRoutes.js      # 认证路由
│   │   ├── boardRoutes.js     # 看板路由
│   │   ├── taskRoutes.js      # 任务路由
│   │   ├── userRoutes.js      # 用户路由
│   │   └── sprintRoutes.js    # Sprint路由
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── boardController.js
│   │   ├── taskController.js
│   │   ├── userController.js
│   │   └── sprintController.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── boardService.js
│   │   ├── taskService.js
│   │   ├── userService.js
│   │   └── sprintService.js
│   ├── middleware/
│   │   ├── auth.js            # JWT认证中间件
│   │   ├── errorHandler.js    # 错误处理中间件
│   │   └── validation.js      # 请求验证中间件
│   └── public/
│       ├── index.html         # SPA入口
│       ├── css/
│       │   └── style.css      # 全局样式
│       └── js/
│           ├── app.js         # Vue主应用
│           ├── api.js         # API客户端
│           ├── store.js       # 状态管理
│           └── components/
│               ├── NavBar.js
│               ├── LoginForm.js
│               ├── BoardView.js
│               ├── TaskCard.js
│               ├── TaskForm.js
│               ├── TaskDetailModal.js
│               ├── SprintView.js
│               ├── UserManage.js
│               └── MemberManage.js
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装与运行

```bash
# 进入项目目录
cd repo

# 安装依赖
npm install

# 初始化种子数据
npm run seed

# 启动服务
npm start
```

服务启动后，访问 http://localhost:3000 即可使用。

### Docker 部署

```bash
# 构建镜像
docker build -t taskflow-kanban .

# 运行容器
docker run -p 3000:3000 -p 22:22 taskflow-kanban
```

## 默认账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 普通用户 | user | user123 |
| 管理者 | mike | mike123 |
| 成员 | sarah | sarah123 |

## API 接口

### 认证

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/register | 用户注册 |
| GET | /api/auth/me | 获取当前用户 |

### 看板

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/boards | 获取所有看板 |
| GET | /api/boards/:id | 获取看板详情 |
| POST | /api/boards | 创建看板 |
| PUT | /api/boards/:id | 更新看板 |
| DELETE | /api/boards/:id | 删除看板 |
| GET | /api/boards/:id/columns | 获取看板列 |
| GET | /api/boards/:id/tasks | 获取看板任务 |
| GET | /api/boards/:id/stats | 获取看板统计 |
| POST | /api/boards/:id/members | 添加成员 |
| DELETE | /api/boards/:id/members/:userId | 移除成员 |

### 任务

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/tasks | 创建任务 |
| GET | /api/tasks/:id | 获取任务详情 |
| PUT | /api/tasks/:id | 更新任务 |
| DELETE | /api/tasks/:id | 删除任务 |
| PUT | /api/tasks/:id/position | 更新任务位置 |
| GET | /api/tasks/:id/comments | 获取任务评论 |
| POST | /api/tasks/:id/comments | 添加评论 |
| GET | /api/tasks/:id/activities | 获取活动记录 |

### Sprint

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/sprints/board/:boardId | 获取看板Sprint |
| POST | /api/sprints | 创建Sprint |
| PUT | /api/sprints/:id | 更新Sprint |
| DELETE | /api/sprints/:id | 删除Sprint |
| POST | /api/sprints/:id/tasks/:taskId | 添加任务到Sprint |
| GET | /api/sprints/:id/stats | 获取Sprint统计 |

### 用户

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/users | 获取所有用户 |
| GET | /api/users/:id | 获取用户详情 |
| PUT | /api/users/:id | 更新用户信息 |
| DELETE | /api/users/:id | 删除用户 |

## 许可证

MIT License