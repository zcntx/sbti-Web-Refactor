const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
const security = require('./security');

const app = express();
const PORT = process.env.PORT || 3001;

// 隐藏技术栈信息
app.disable('x-powered-by');

// CORS 白名单
const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map(s => s.trim())
    : ['http://localhost:3001', 'http://localhost:8080'];

app.use(cors({
    origin: (origin, callback) => {
        // 允许无 origin 的请求（curl）、本地文件（file:// 发 Origin: null）
        if (!origin || origin === 'null' || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('CORS not allowed'));
        }
    },
    methods: ['GET', 'POST'],
    maxAge: 600
}));

// 安全响应头
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'interest-cohort=()');
    next();
});

// 全局速率限制
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15分钟窗口
    max: 10000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: '请求过于频繁，请稍后再试' }
});
app.use(globalLimiter);

// 提交接口更严格的速率限制
const submitLimiter = rateLimit({
    windowMs: 60 * 1000, // 1分钟窗口
    max: 1000, // 每分钟最多1000次提交
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: '提交过于频繁，请稍后再试' }
});

app.use(security.securityMiddleware);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 路由 - 提交接口单独限速
app.use('/api/stats/submit', submitLimiter);
app.use('/api/stats', require('./routes/stats'));

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        message: 'SBTI 统计服务运行正常',
        timestamp: new Date().toISOString()
    });
});

// 根路由
app.get('/', (req, res) => {
    res.json({
        message: 'SBTI 本站统计服务',
        endpoints: {
            stats: '/api/stats/global',
            distribution: '/api/stats/distribution',
            submit: '/api/stats/submit (POST)',
            today: '/api/stats/today',
            health: '/api/health'
        }
    });
});

// 错误处理中间件 - 不泄露内部错误细节
app.use((err, req, res, next) => {
    if (err.message === 'CORS not allowed') {
        return res.status(403).json({ success: false, message: '禁止访问' });
    }
    console.error('[Error]', err.message);
    res.status(500).json({
        success: false,
        message: '服务器内部错误'
    });
});

// 404 处理
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: '接口不存在'
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`[SBTI] 服务启动: http://localhost:${PORT}`);
});
