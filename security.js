// 安全中间件和验证函数
const TYPE_LIBRARY = require('./models/typeLibrary');

// 验证人格类型
function validatePersonalityType(type) {
    if (!type || typeof type !== 'string') {
        return false;
    }
    // 限制人格类型长度和字符
    if (type.length > 20 || type.length < 1) {
        return false;
    }
    // 允许字母、数字、下划线、连字符、感叹号等特殊字符
    if (!/^[a-zA-Z0-9_\-!]+$/.test(type)) {
        return false;
    }
    // 必须在人格类型库白名单中
    if (!TYPE_LIBRARY[type]) {
        return false;
    }
    return true;
}

// 验证匹配度
function validateMatchPercentage(percentage) {
    if (typeof percentage !== 'number') {
        return false;
    }
    return percentage >= 0 && percentage <= 100;
}

// 验证维度数据
function validateDimensions(dimensions) {
    if (!dimensions || typeof dimensions !== 'object') {
        return false;
    }
    // 检查维度数量和范围（支持15个维度）
    const validDimensions = [
        'S1', 'S2', 'S3',  // 自我模型
        'E1', 'E2', 'E3',  // 情感模型
        'A1', 'A2', 'A3',  // 态度模型
        'Ac1', 'Ac2', 'Ac3', // 行动驱力模型
        'So1', 'So2', 'So3'  // 社交模型
    ];
    for (const [key, value] of Object.entries(dimensions)) {
        if (!validDimensions.includes(key)) {
            return false;
        }
        if (typeof value !== 'number' || value < 0 || value > 100) {
            return false;
        }
    }
    return true;
}

// 安全中间件
function securityMiddleware(req, res, next) {
    // 限制请求体大小
    const contentLength = req.headers['content-length'];
    if (contentLength && parseInt(contentLength) > 10000) {
        return res.status(413).json({
            success: false,
            message: '请求体过大'
        });
    }

    next();
}

module.exports = {
    validatePersonalityType,
    validateMatchPercentage,
    validateDimensions,
    securityMiddleware
};
