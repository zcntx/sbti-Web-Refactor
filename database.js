require('dotenv').config();
const fs = require('fs');

const DB_DRIVER = process.env.DB_DRIVER || 'sqlite';

async function createDriver() {
    if (DB_DRIVER === 'mysql') {
        const mysql = require('mysql2');
        const pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'sbti_stats',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        return {
            name: 'mysql',
            async query(sql, params = []) {
                const [rows] = await pool.promise().execute(sql, params);
                return rows;
            },
            async run(sql, params = []) {
                const [result] = await pool.promise().execute(sql, params);
                return { insertId: result.insertId, changes: result.affectedRows };
            },
            close() { pool.end(); }
        };
    } else {
        const initSqlJs = require('sql.js');
        const SQL = await initSqlJs();
        const dbPath = process.env.DB_PATH || './sbti.db';

        let db;
        if (fs.existsSync(dbPath)) {
            const buffer = fs.readFileSync(dbPath);
            db = new SQL.Database(buffer);
        } else {
            db = new SQL.Database();
        }

        function persist() {
            const data = db.export();
            fs.writeFileSync(dbPath, Buffer.from(data));
        }

        return {
            name: 'sqlite',
            async query(sql, params = []) {
                const stmt = db.prepare(sql);
                if (params.length) stmt.bind(params);
                const rows = [];
                while (stmt.step()) rows.push(stmt.getAsObject());
                stmt.free();
                return rows;
            },
            async run(sql, params = []) {
                db.run(sql, params);
                const changes = db.getRowsModified();
                const insertIdResult = db.exec('SELECT last_insert_rowid() as id');
                const insertId = insertIdResult.length > 0 ? insertIdResult[0].values[0][0] : 0;
                persist();
                return { insertId, changes };
            },
            close() {
                persist();
                db.close();
            }
        };
    }
}

let driver;
let initPromise = createDriver().then(d => {
    driver = d;
    console.log(`[DB] 使用 ${driver.name} 驱动`);
    return initializeDatabase();
});

async function initializeDatabase() {
    try {
        const isMysql = driver.name === 'mysql';

        await driver.run(`
            CREATE TABLE IF NOT EXISTS test_results (
                id INTEGER PRIMARY KEY ${isMysql ? 'AUTO_INCREMENT' : 'AUTOINCREMENT'},
                personality_type TEXT NOT NULL,
                match_percentage REAL,
                dimensions TEXT,
                created_at ${isMysql ? 'TIMESTAMP' : 'TEXT'} DEFAULT ${isMysql ? 'CURRENT_TIMESTAMP' : "(datetime('now','localtime'))"}
            )
        `);

        if (isMysql) {
            await driver.run(`CREATE INDEX IF NOT EXISTS idx_personality_type ON test_results (personality_type(20))`);
            await driver.run(`CREATE INDEX IF NOT EXISTS idx_created_at ON test_results (created_at)`);
        } else {
            await driver.run(`CREATE INDEX IF NOT EXISTS idx_personality_type ON test_results (personality_type)`);
            await driver.run(`CREATE INDEX IF NOT EXISTS idx_created_at ON test_results (created_at)`);
        }

        await driver.run(`
            CREATE TABLE IF NOT EXISTS stats_summary (
                id INTEGER PRIMARY KEY ${isMysql ? 'AUTO_INCREMENT' : 'AUTOINCREMENT'},
                period_type TEXT NOT NULL,
                total_tests INTEGER DEFAULT 0,
                top_personality TEXT,
                top_personality_count INTEGER,
                average_match REAL,
                personality_distribution TEXT,
                dimension_stats TEXT,
                updated_at ${isMysql ? 'TIMESTAMP' : 'TEXT'} DEFAULT ${isMysql ? 'CURRENT_TIMESTAMP' : "(datetime('now','localtime'))"},
                UNIQUE(period_type)
            )
        `);

        console.log('[DB] 表初始化完成');
    } catch (error) {
        console.error('[DB] 初始化失败:', error.message);
    }
}

module.exports = {
    async query(sql, params = []) {
        await initPromise;
        return driver.query(sql, params);
    },
    async run(sql, params = []) {
        await initPromise;
        return driver.run(sql, params);
    },
    close() { driver.close(); }
};
