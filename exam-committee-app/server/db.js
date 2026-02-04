const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'exam.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('SQLite connection error:', err);
    else console.log('Connected to SQLite database');
});

// Helper to mimic PG's pool.query style for compatibility
const query = (text, params = []) => {
    return new Promise((resolve, reject) => {
        // Simple heuristic: if it starts with SELECT, use .all()
        // Otherwise use .run() and try to return something useful
        // But some INSERTs use RETURNING *, which SQLite supports via .all()

        // SQLite doesn't natively support $1, $2. Convert to ?
        // We need to be careful about replacing $10 vs $1. 
        // A simple regex approach might fail on edge cases, but let's try.
        // Actually, we should rewrite the queries in the routes to use ? instead of $.
        // For now, let's assume the input `text` will be converted to use `?` by the caller or here.
        // Let's rely on rewriting the routes.

        if (/^\s*SELECT/i.test(text) || /RETURNING/i.test(text)) {
            db.all(text, params, function (err, rows) {
                if (err) return reject(err);
                resolve({ rows });
            });
        } else {
            db.run(text, params, function (err) {
                if (err) return reject(err);
                // this.lastID, this.changes
                // Return a fake 'rows' array if expected, or just the props
                // Some code expects result.rows[0] for INSERT... RETURNING
                resolve({ rows: [], lastID: this.lastID, changes: this.changes });
            });
        }
    });
};

const initDb = async () => {
    try {
        await query(`
            CREATE TABLE IF NOT EXISTS schools (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                is_active INTEGER DEFAULT 1,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await query(`
            CREATE TABLE IF NOT EXISTS admins (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await query(`
            CREATE TABLE IF NOT EXISTS documents (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                category TEXT CHECK (category IN ('exam_paper', 'timetable', 'result_general', 'result_school')),
                file_path TEXT NOT NULL,
                upload_date TEXT DEFAULT CURRENT_TIMESTAMP,
                release_date TEXT DEFAULT CURRENT_TIMESTAMP,
                target_school_id TEXT,
                FOREIGN KEY(target_school_id) REFERENCES schools(id)
            )
        `);

        console.log('Database tables verified/created.');

    } catch (err) {
        console.error('Database initialization failed:', err);
    }
};

// Export 'pool' object to match previous interface
const pool = { query };

module.exports = { pool, initDb };
