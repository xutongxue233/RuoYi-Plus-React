# RuoYi-Plus-React

> **English** | [简体中文](./README.zh-CN.md)

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![JDK](https://img.shields.io/badge/JDK-17-green.svg)]()
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.14-brightgreen.svg)]()
[![React](https://img.shields.io/badge/React-19-61dafb.svg)]()
[![Ant Design](https://img.shields.io/badge/Ant%20Design-v6-1677ff.svg)]()
[![Umi Max](https://img.shields.io/badge/Umi%20Max-v4-722ed1.svg)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-6.x-3178c6.svg)]()
[![Upstream](https://img.shields.io/badge/Upstream-RuoYi--Vue--Plus%205.6.1-success.svg)](https://gitee.com/dromara/RuoYi-Vue-Plus)

A React-based reimplementation of the [RuoYi-Vue-Plus](https://gitee.com/dromara/RuoYi-Vue-Plus) full-stack admin platform. The Spring Boot backend keeps full feature parity with the upstream `5.X` line — multi-tenant, distributed cluster, workflow, scheduler — while the frontend is replaced with a modern Ant Design Pro stack on React 19, Umi Max v4, and antd v6. The code generator now ships React/TSX templates alongside the original Vue templates.

## Highlights

- **React frontend** — Ant Design Pro v6 (React 19 + Umi Max v4 + antd v6 + ProComponents v3 + Tailwind v4) replaces the original Vue 3 frontend.
- **React code-gen templates** — `ruoyi-modules/ruoyi-generator/src/main/resources/vm/react/` produces ready-to-use TSX pages (list page + tree page) for any backend table, in addition to the existing Vue templates.
- **Upstream-aligned backend** — tracks `dromara/RuoYi-Vue-Plus` 5.6.1: Spring Boot 3.5.14, Sa-Token 1.45, MyBatis-Plus 3.5, Redisson 3.52, WarmFlow 1.8, SnailJob 1.10, JustAuth 1.16, MapStruct-Plus 1.5, SpringDoc 2.8.
- **Bilingual documentation** — README in English and Simplified Chinese.
- **TypeScript-first frontend** — strict TS, Biome for lint/format, Jest for unit tests, React Query for server state.

## Tech Stack

### Backend

| Layer | Stack |
| --- | --- |
| Runtime | JDK 17, Spring Boot 3.5.14 |
| Auth | Sa-Token 1.45, JustAuth 1.16 (OAuth2 third-party login) |
| Persistence | MyBatis-Plus 3.5, dynamic-datasource 4.3, p6spy 3.9 |
| Cache | Redisson 3.52 (cluster-ready), Lock4j 2.2 |
| API docs | SpringDoc 2.8, Therapi Javadoc |
| Object mapping | MapStruct-Plus 1.5, Lombok 1.18.44 |
| Workflow | WarmFlow 1.8 |
| Scheduler | SnailJob 1.10 |
| Excel / Template | FastExcel 1.3, Velocity 2.3 |
| Monitor | Spring Boot Admin 3.5.8 |
| OSS | AWS SDK v2 (S3 / MinIO / Aliyun OSS / Tencent COS / Qiniu) |
| SMS | sms4j 3.3 |
| Multi-DB ORM | Anyline 8.7 |

### Frontend (`ruoyi-ui/`)

| Layer | Stack |
| --- | --- |
| Framework | React 19, Umi Max v4 |
| UI | antd v6, ProComponents v3, antd-style v4, @ant-design/x v2 |
| Styling | Tailwind CSS v4, CSS Modules |
| State / Data | Umi `useModel`, @tanstack/react-query 5 |
| Build | utoopack (Turbopack-based) |
| Lint | Biome v2 (replaces ESLint + Prettier) |
| Test | Jest 30 |
| Type | TypeScript 6 strict mode |
| i18n | 8 locales out of the box (zh-CN, en-US, zh-TW, ja-JP, pt-BR, id-ID, fa-IR, bn-BD) |

### Code Generator

Velocity templates under `ruoyi-modules/ruoyi-generator/src/main/resources/vm/`:

- `java/` — Domain, Mapper, Service, ServiceImpl, Controller, MyBatis XML
- `ts/` — TypeScript API client and type definitions
- `vue/` — Vue 3 pages (retained for upstream compatibility)
- **`react/` — React 19 + antd v6 pages (new in this fork)**
- `sql/` — Menu / permission insert scripts

## Project Structure

```
RuoYi-Plus-React/
├── ruoyi-admin/             Bootstrap module (entry application + global config)
├── ruoyi-common/            Shared libraries (core, redis, mybatis, security, web, oss, sms, ...)
├── ruoyi-extend/            Optional extensions (snailjob client, spring-boot-admin)
├── ruoyi-modules/
│   ├── ruoyi-system/        System module (user, role, dept, dict, oss, ...)
│   ├── ruoyi-generator/     Code generator (Java + Vue + TS + React templates)
│   ├── ruoyi-demo/          Sample controllers / services
│   ├── ruoyi-job/           SnailJob integration
│   ├── ruoyi-workflow/      WarmFlow integration
│   └── ruoyi-resource/      Resource module
├── ruoyi-ui/                React frontend (Ant Design Pro v6)
├── script/                  SQL scripts, Docker compose, deployment helpers
├── pom.xml                  Maven aggregator
└── LICENSE                  MIT
```

## Quick Start

### Prerequisites

- JDK 17 or above
- Maven 3.9+
- MySQL 8 (or PostgreSQL / Oracle / SQL Server via dynamic datasource)
- Redis 6+
- Node.js 20+

### Backend

```bash
mysql -uroot -p < script/sql/ry_vue_5.X.sql
mysql -uroot -p < script/sql/ry_workflow.sql
mysql -uroot -p < script/sql/ry_job.sql

mvn -P dev clean package -DskipTests
java -jar ruoyi-admin/target/ruoyi-admin.jar
```

Default backend port: `8080`. Swagger UI at `http://localhost:8080/doc.html`.

### Frontend

```bash
cd ruoyi-ui
npm install
npm run start          # dev server with built-in mock
npm run start:no-mock  # dev server proxying the real backend
npm run build          # production build
```

Default frontend port: `8000`.

### Generate React Pages

1. Start backend + frontend, sign in as admin.
2. Open the **Code Generator** menu and import a database table.
3. Configure fields, parent menu, package name, etc.
4. Set the **frontend template** to `react` (alongside the existing `vue` option).
5. Download the generated zip and drop the `react/` folder under `ruoyi-ui/src/pages/`.

## Documentation

- Upstream backend docs: <https://plus-doc.dromara.org>
- Ant Design Pro docs: <https://pro.ant.design>
- Umi Max docs: <https://umijs.org/docs/max/introduce>
- Ant Design v6 docs: <https://ant.design>

## Roadmap

- Reach feature parity with the official `plus-ui` Vue frontend pages
- Multi-tenant tenant switcher in `ruoyi-ui`
- Built-in OAuth2 login flow integrated with JustAuth providers
- WarmFlow visual designer embedded in the React UI
- React templates for tree tables and dynamic forms

## Sync With Upstream

This repository keeps the original `dromara/RuoYi-Vue-Plus` as `upstream` so it can absorb future releases.

```bash
git remote -v
# origin    https://github.com/xutongxue233/RuoYi-Plus-React.git
# upstream  https://gitee.com/dromara/RuoYi-Vue-Plus.git

git fetch upstream
git merge upstream/5.X
```

## Acknowledgments

This project is a **derivative work** of:

- [dromara/RuoYi-Vue-Plus](https://gitee.com/dromara/RuoYi-Vue-Plus) — backend architecture, generator core, the `5.X` line
- [ant-design/ant-design-pro](https://github.com/ant-design/ant-design-pro) — React frontend boilerplate
- [y_project/RuoYi-Vue](https://gitee.com/y_project/RuoYi-Vue) — the original RuoYi project

All credit for the backend goes to the RuoYi-Vue-Plus team. This fork only adds a React frontend track and React code-generation templates.

## License

[MIT](./LICENSE)

The frontend module under `ruoyi-ui/` is also licensed under MIT (inherited from Ant Design Pro).
