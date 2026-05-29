const express = require('express');
const router = express.Router();
const statsModel = require('../models/statsModel');
const security = require('../security');

// 获取全局统计
router.get('/global', async (req, res) => {
    try {
        const stats = await statsModel.getGlobalStats();
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('[Stats] 获取统计失败:', error.message);
        res.status(500).json({
            success: false,
            message: '获取统计失败'
        });
    }
});

// 获取人格类型分布
router.get('/distribution', async (req, res) => {
    try {
        const distribution = await statsModel.getPersonalityDistribution();
        res.json({
            success: true,
            data: distribution
        });
    } catch (error) {
        console.error('[Stats] 获取人格分布失败:', error.message);
        res.status(500).json({
            success: false,
            message: '获取人格分布失败'
        });
    }
});

// 提交测试结果
router.post('/submit', async (req, res) => {
    try {
        const { personalityType, matchPercentage, dimensions } = req.body;
        console.log('[API] 收到提交请求:');
        console.log(`  人格类型: ${personalityType}`);
        console.log(`  匹配度: ${matchPercentage}%`);
        console.log(`  维度数据: ${JSON.stringify(dimensions, null, 2)}`);

        // 验证人格类型
        if (!security.validatePersonalityType(personalityType)) {
            return res.status(400).json({
                success: false,
                message: '无效的人格类型'
            });
        }

        // 验证匹配度（必填）
        if (!security.validateMatchPercentage(matchPercentage)) {
            console.log('[API] 验证失败: 无效的匹配度 -', matchPercentage);
            return res.status(400).json({
                success: false,
                message: '无效的匹配度'
            });
        }

        // 验证维度数据
        if (dimensions && !security.validateDimensions(dimensions)) {
            return res.status(400).json({
                success: false,
                message: '无效的维度数据'
            });
        }

        console.log('[API] 开始调用 saveTestResult...');
        const insertId = await statsModel.saveTestResult(
            personalityType,
            matchPercentage,
            dimensions || {}
        );
        console.log(`[API] saveTestResult 返回, insertId: ${insertId}`);

        res.json({
            success: true,
            message: '测试结果已保存',
            data: { insertId }
        });
    } catch (error) {
        console.error('[API] 保存测试结果失败:', error.message);
        console.error(error.stack);
        res.status(500).json({
            success: false,
            message: '保存测试结果失败'
        });
    }
});

// 获取今日统计
router.get('/today', async (req, res) => {
    try {
        const db = require('../database');
        const today = new Date().toISOString().slice(0, 10);
        const result = await db.query(
            "SELECT COUNT(*) as total FROM test_results WHERE DATE(created_at) = ?",
            [today]
        );
        res.json({
            success: true,
            data: { total: result[0].total }
        });
    } catch (error) {
        console.error('[Stats] 获取今日统计失败:', error.message);
        res.status(500).json({
            success: false,
            message: '获取今日统计失败'
        });
    }
});

module.exports = router;
