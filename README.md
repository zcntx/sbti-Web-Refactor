# SBTI 人格测试

MBTI已经过时，SBTI来了。一个娱乐向的人格测试，包含 27 种人格类型和十五维度评分。

## 在线体验

直接打开 `index.html` 即可使用，无需构建。

## 项目结构

```
├── index.html          # 主页面
├── main.css            # 样式
├── main.js             # 测试逻辑 & 统计展示
└── servses/            # 后端统计服务
```

## 功能

- 31 道选择题，覆盖十五个维度
- 27 种人格类型匹配
- 结果海报展示 & 人格解读

## 本站统计（需要后端）

切换到"本站统计"标签页可查看全局测试数据，需要先启动后端服务：

```bash
cd servses
npm install
npm start
```

后端默认运行在 `http://localhost:3001`。

## 致谢

- 原作者：[B站@蛆肉儿串儿](https://space.bilibili.com/417038183)
- 镜像 & 后端统计 by [zentx](https://space.bilibili.com/357266529)

## 开源协议

基于 [WTFPL](https://en.wikipedia.org/wiki/WTFPL) 协议开源，你想干嘛就干嘛。

## 免责声明

本测试仅供娱乐，请勿用于诊断、面试、相亲、分手等严肃场合。
