# RuoYi-Plus-React

> [English](./README.md) | **简体中文**

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![JDK](https://img.shields.io/badge/JDK-17-green.svg)]()
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.14-brightgreen.svg)]()
[![React](https://img.shields.io/badge/React-19-61dafb.svg)]()
[![Ant Design](https://img.shields.io/badge/Ant%20Design-v6-1677ff.svg)]()
[![Umi Max](https://img.shields.io/badge/Umi%20Max-v4-722ed1.svg)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-6.x-3178c6.svg)]()
[![Upstream](https://img.shields.io/badge/Upstream-RuoYi--Vue--Plus%205.6.1-success.svg)](https://gitee.com/dromara/RuoYi-Vue-Plus)

基于 [RuoYi-Vue-Plus](https://gitee.com/dromara/RuoYi-Vue-Plus) 的 React 全栈管理系统。后端完全对齐上游 `5.X` 主线，保留多租户、分布式集群、工作流、调度等全部能力；前端用 React 19 + Umi Max v4 + antd v6 重写为现代化的 Ant Design Pro 技术栈。代码生成器在原有 Vue 模板基础上新增了 React/TSX 模板。

## 项目特点

- **React 前端** —— 采用 Ant Design Pro v6（React 19 + Umi Max v4 + antd v6 + ProComponents v3 + Tailwind v4）替代原 Vue 3 前端。
- **React 代码生成模板** —— `ruoyi-modules/ruoyi-generator/src/main/resources/vm/react/` 可基于任意数据库表生成开箱即用的 TSX 页面（列表页 + 树形页），与原 Vue 模板并存。
- **后端紧跟上游** —— 同步 `dromara/RuoYi-Vue-Plus` 5.6.1：Spring Boot 3.5.14、Sa-Token 1.45、MyBatis-Plus 3.5、Redisson 3.52、WarmFlow 1.8、SnailJob 1.10、JustAuth 1.16、MapStruct-Plus 1.5、SpringDoc 2.8。
- **双语文档** —— README 提供英文与简体中文两个版本。
- **TypeScript 优先** —— 严格 TS、Biome 替代 ESLint+Prettier、Jest 单测、React Query 处理服务端状态。

## 技术栈

### 后端

| 层级 | 技术 |
| --- | --- |
| 运行时 | JDK 17、Spring Boot 3.5.14 |
| 鉴权 | Sa-Token 1.45、JustAuth 1.16（第三方 OAuth2 登录） |
| 持久层 | MyBatis-Plus 3.5、dynamic-datasource 4.3、p6spy 3.9 |
| 缓存 | Redisson 3.52（支持集群）、Lock4j 2.2 |
| 接口文档 | SpringDoc 2.8、Therapi Javadoc |
| 对象映射 | MapStruct-Plus 1.5、Lombok 1.18.44 |
| 工作流 | WarmFlow 1.8 |
| 任务调度 | SnailJob 1.10 |
| 表格 / 模板 | FastExcel 1.3、Velocity 2.3 |
| 监控 | Spring Boot Admin 3.5.8 |
| 对象存储 | AWS SDK v2（S3 / MinIO / 阿里云 / 腾讯云 / 七牛） |
| 短信 | sms4j 3.3 |
| 跨数据库 ORM | Anyline 8.7 |

### 前端（`ruoyi-ui/`）

| 层级 | 技术 |
| --- | --- |
| 框架 | React 19、Umi Max v4 |
| 组件库 | antd v6、ProComponents v3、antd-style v4、@ant-design/x v2 |
| 样式 | Tailwind CSS v4、CSS Modules |
| 状态 / 数据 | Umi `useModel`、@tanstack/react-query 5 |
| 构建 | utoopack（基于 Turbopack） |
| 代码规范 | Biome v2（替代 ESLint + Prettier） |
| 测试 | Jest 30 |
| 类型 | TypeScript 6 严格模式 |
| 国际化 | 内置 8 种语言（zh-CN、en-US、zh-TW、ja-JP、pt-BR、id-ID、fa-IR、bn-BD） |

### 代码生成器

`ruoyi-modules/ruoyi-generator/src/main/resources/vm/` 下的 Velocity 模板：

- `java/` —— Domain、Mapper、Service、ServiceImpl、Controller、MyBatis XML
- `ts/` —— TypeScript API 与类型定义
- `vue/` —— Vue 3 页面（保留以兼容上游）
- **`react/` —— React 19 + antd v6 页面（本仓库新增）**
- `sql/` —— 菜单 / 权限插入脚本

## 目录结构

```
RuoYi-Plus-React/
├── ruoyi-admin/             启动模块（入口应用 + 全局配置）
├── ruoyi-common/            通用模块（核心、Redis、MyBatis、安全、Web、OSS、SMS 等）
├── ruoyi-extend/            可选扩展（snailjob 客户端、spring-boot-admin）
├── ruoyi-modules/
│   ├── ruoyi-system/        系统模块（用户 / 角色 / 部门 / 字典 / OSS 等）
│   ├── ruoyi-generator/     代码生成（Java + Vue + TS + React 模板）
│   ├── ruoyi-demo/          示例控制器与服务
│   ├── ruoyi-job/           SnailJob 集成
│   ├── ruoyi-workflow/      WarmFlow 集成
│   └── ruoyi-resource/      资源模块
├── ruoyi-ui/                React 前端（Ant Design Pro v6）
├── script/                  SQL 脚本、Docker Compose、部署辅助脚本
├── pom.xml                  Maven 聚合配置
└── LICENSE                  MIT
```

## 快速开始

### 环境要求

- JDK 17 及以上
- Maven 3.9+
- MySQL 8（也支持 PostgreSQL / Oracle / SQL Server，通过 dynamic datasource）
- Redis 6+
- Node.js 20+

### 后端

```bash
mysql -uroot -p < script/sql/ry_vue_5.X.sql
mysql -uroot -p < script/sql/ry_workflow.sql
mysql -uroot -p < script/sql/ry_job.sql

mvn -P dev clean package -DskipTests
java -jar ruoyi-admin/target/ruoyi-admin.jar
```

后端默认端口：`8080`，Swagger UI：`http://localhost:8080/doc.html`。

### 前端

```bash
cd ruoyi-ui
npm install
npm run start          # 启用本地 mock
npm run start:no-mock  # 代理到真实后端
npm run build          # 生产构建
```

前端默认端口：`8000`。

### 生成 React 页面

1. 启动后端与前端，使用管理员账号登录。
2. 进入 **代码生成** 菜单，导入数据库表。
3. 配置字段、上级菜单、包名等参数。
4. 将 **前端模板** 选为 `react`（与已有的 `vue` 并列）。
5. 下载生成的压缩包，把 `react/` 目录放到 `ruoyi-ui/src/pages/` 下即可。

## 文档

- 上游后端文档：<https://plus-doc.dromara.org>
- Ant Design Pro 文档：<https://pro.ant.design>
- Umi Max 文档：<https://umijs.org/docs/max/introduce>
- Ant Design v6 文档：<https://ant.design>

## 路线图

- 与官方 `plus-ui` Vue 前端页面达到功能对齐
- 在 `ruoyi-ui` 中加入多租户租户切换器
- 接入 JustAuth 各厂商的 OAuth2 登录页
- 在 React UI 中嵌入 WarmFlow 可视化设计器
- 补齐树形表格与动态表单的 React 模板

## 与上游同步

本仓库保留原 `dromara/RuoYi-Vue-Plus` 为 `upstream`，便于后续吸收上游更新：

```bash
git remote -v
# origin    https://github.com/xutongxue233/RuoYi-Plus-React.git
# upstream  https://gitee.com/dromara/RuoYi-Vue-Plus.git

git fetch upstream
git merge upstream/5.X
```

## 致谢

本项目是以下项目的 **衍生作品**：

- [dromara/RuoYi-Vue-Plus](https://gitee.com/dromara/RuoYi-Vue-Plus) —— 后端架构、生成器内核、`5.X` 主线
- [ant-design/ant-design-pro](https://github.com/ant-design/ant-design-pro) —— React 前端脚手架
- [y_project/RuoYi-Vue](https://gitee.com/y_project/RuoYi-Vue) —— 原 RuoYi 项目

后端架构的所有功劳归于 RuoYi-Vue-Plus 团队。本仓库仅在其基础上新增了 React 前端线与 React 代码生成模板。

## 开源协议

[MIT](./LICENSE)

`ruoyi-ui/` 子模块同样采用 MIT 协议（继承自 Ant Design Pro）。
