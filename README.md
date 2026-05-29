# SBTI 统计服务

SBTI 人格测试后端统计服务，提供测试结果提交、全局统计、人格分布等 API。

技术栈：Node.js + Express，支持 SQLite / MySQL 双驱动。

## 快速开始

```bash
npm install
cp .env.example .env   # 可选，默认 SQLite 零配置
npm start              # http://localhost:3001
```

开发模式（自动重启）：

```bash
npm run dev
```

## 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3001` | 服务端口 |
| `DB_DRIVER` | `sqlite` | 数据库驱动：`sqlite` 或 `mysql` |
| `DB_PATH` | `./sbti.db` | SQLite 数据库文件路径 |
| `DB_HOST` | `localhost` | MySQL 主机 |
| `DB_PORT` | `3306` | MySQL 端口 |
| `DB_USER` | `root` | MySQL 用户名 |
| `DB_PASSWORD` | - | MySQL 密码 |
| `DB_NAME` | `sbti_stats` | MySQL 数据库名 |
| `CORS_ORIGINS` | `http://localhost:3001,http://localhost:8080` | CORS 允许的来源（逗号分隔） |

## API

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/stats/global` | 全局统计 |
| GET | `/api/stats/distribution` | 人格类型分布 |
| GET | `/api/stats/today` | 今日测试数 |
| POST | `/api/stats/submit` | 提交测试结果 |
| GET | `/api/health` | 健康检查 |

### POST /api/stats/submit

请求体：

```json
{
  "personalityType": "CTRL",
  "matchPercentage": 92,
  "dimensions": { "S1": 80, "E1": 60 }
}
```

- `personalityType`（必填）— 人格类型代码，须在白名单内
- `matchPercentage`（必填）— 匹配度，0 ~ 100
- `dimensions`（可选）— 维度分数，键为维度代码，值为 0 ~ 100

#### 人格类型（27 种）

| 代码 | 中文 | 代码 | 中文 | 代码 | 中文 |
|------|------|------|------|------|------|
| CTRL | 拿捏者 | ATM-er | 送钱者 | Dior-s | 屌丝 |
| BOSS | 领导者 | THAN-K | 感恩者 | OH-NO | 哦不人 |
| GOGO | 行者 | SEXY | 尤物 | LOVE-R | 多情者 |
| MUM | 妈妈 | FAKE | 伪人 | OJBK | 无所谓人 |
| MALO | 吗喽 | JOKE-R | 小丑 | WOC! | 握草人 |
| THIN-K | 思考者 | SHIT | 愤世者 | ZZZZ | 装死者 |
| POOR | 贫困者 | MONK | 僧人 | IMSB | 傻者 |
| SOLO | 孤儿 | FUCK | 草者 | DEAD | 死者 |
| IMFW | 废物 | HHHH | 傻乐者 | DRUNK | 酒鬼 |

#### 维度代码（15 个）

| 模型 | 维度 |
|------|------|
| 自我模型 | S1, S2, S3 |
| 情感模型 | E1, E2, E3 |
| 态度模型 | A1, A2, A3 |
| 行动驱力模型 | Ac1, Ac2, Ac3 |
| 社交模型 | So1, So2, So3 |

## 安全

- 人格类型白名单校验
- 维度数据合法性校验（代码白名单 + 数值范围 0~100）
- 请求体大小限制 10KB
- 提交接口速率限制 1000 次/分钟，全局 10000 次/15 分钟
- CORS 白名单，仅允许指定来源
- 安全响应头（X-Content-Type-Options、X-Frame-Options 等）
- 错误信息脱敏，不泄露内部细节

## 部署

```bash
chmod +x deploy.sh
./deploy.sh
```

脚本自动安装依赖、创建 `.env`，并优先使用 PM2 启动（无 PM2 则 fallback 到 nohup）。

## 开源协议

基于 [WTFPL](https://en.wikipedia.org/wiki/WTFPL) 协议开源。
