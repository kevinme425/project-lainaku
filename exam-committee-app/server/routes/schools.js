const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { authenticateToken, isAdmin } = require('../middleware');
const crypto = require('crypto');

// List All Schools
router.get('/', authenticateToken, isAdmin, async (req, res) => {
    try {
        const result = await pool.query('SELECT id, name, email, is_active, created_at FROM schools ORDER BY name');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Create School
router.post('/', authenticateToken, isAdmin, async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const id = crypto.randomUUID();

        // SQLite doesn't strictly support RETURNING in all setups via library, so we insert then return constructing obj
        // But our db.js wrapper tries to handle RETURNING. Let's rely on that or simplify.
        // For broad compatibility, we just insert and assume success if no error.

        await pool.query(
            'INSERT INTO schools (id, name, email, password_hash) VALUES (?, ?, ?, ?)',
            [id, name, email, hashedPassword]
        );

        res.json({ id, name, email });
    } catch (err) {
        if (err.message && err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Email already exists' });
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
