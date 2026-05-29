const db = require('../database');

async function saveTestResult(personalityType, matchPercentage, dimensions) {
    try {
        console.log('[DB] 正在插入测试结果:');
        console.log(`  人格类型: ${personalityType}`);
        console.log(`  匹配度: ${matchPercentage}%`);
        console.log(`  维度数据: ${JSON.stringify(dimensions, null, 2)}`);

        const dimensionsJson = JSON.stringify(dimensions);

        const result = await db.run(
            'INSERT INTO test_results (personality_type, match_percentage, dimensions) VALUES (?, ?, ?)',
            [personalityType, matchPercentage, dimensionsJson]
        );

        console.log(`[DB] 插入成功! ID: ${result.insertId}`);
        return result.insertId;
    } catch (error) {
        console.error('[DB] 插入失败:', error.message);
        throw error;
    }
}

async function getGlobalStats() {
    try {
        const totalResult = await db.query('SELECT COUNT(*) as total FROM test_results');
        const totalTests = totalResult[0].total;

        const today = new Date().toISOString().slice(0, 10);
        const todayResult = await db.query(
            "SELECT COUNT(*) as total FROM test_results WHERE DATE(created_at) = ?",
            [today]
        );
        const testsToday = todayResult[0].total;

        const topPersonalityResult = await db.query(`
            SELECT personality_type, COUNT(*) as count
            FROM test_results
            GROUP BY personality_type
            ORDER BY count DESC
            LIMIT 1
        `);
        const topPersonality = topPersonalityResult[0] || { personality_type: 'N/A', count: 0 };
        const topPersonalityPercentage = totalTests > 0 ? (topPersonality.count / totalTests * 100).toFixed(1) : 0;

        const avgMatchResult = await db.query(
            'SELECT AVG(match_percentage) as avg FROM test_results'
        );
        const averageMatch = avgMatchResult[0].avg ? parseFloat(avgMatchResult[0].avg).toFixed(1) : 0;

        const distributionResult = await db.query(`
            SELECT personality_type, COUNT(*) as count
            FROM test_results
            GROUP BY personality_type
            ORDER BY count DESC
        `);
        const personalityDistribution = {};
        distributionResult.forEach(row => {
            personalityDistribution[row.personality_type] = {
                count: row.count,
                percentage: totalTests > 0 ?
                    parseFloat((row.count / totalTests * 100).toFixed(1)) : 0
            };
        });

        const typeLibrary = require('./typeLibrary');
        const topPersonalityCN = typeLibrary[topPersonality.personality_type]?.cn || '';

        return {
            totalTests,
            testsToday,
            topPersonality: {
                code: topPersonality.personality_type,
                cn: topPersonalityCN,
                percentage: parseFloat(topPersonalityPercentage)
            },
            averageMatch: parseFloat(averageMatch),
            personalityDistribution,
            trends: {
                lastWeekGrowth: null,
                yesterdayGrowth: null,
                todayTrend: testsToday
            }
        };
    } catch (error) {
        throw error;
    }
}

async function getPersonalityDistribution() {
    try {
        const result = await db.query(`
            SELECT personality_type, COUNT(*) as count
            FROM test_results
            GROUP BY personality_type
            ORDER BY count DESC
        `);
        return result;
    } catch (error) {
        throw error;
    }
}

module.exports = {
    saveTestResult,
    getGlobalStats,
    getPersonalityDistribution
};
