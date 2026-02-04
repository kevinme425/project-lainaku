const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        // Check Admins first - SQLite placeholder ?
        let user = await pool.query('SELECT * FROM admins WHERE email = ?', [email]);
        let role = 'admin';

        if (user.rows.length === 0) {
            // Check Schools
            user = await pool.query('SELECT * FROM schools WHERE email = ?', [email]);
            role = 'school';
        }

        if (user.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const validPassword = await bcrypt.compare(password, user.rows[0].password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.rows[0].id, role, name: user.rows[0].name || 'Admin' },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({ token, user: { email: user.rows[0].email, role, name: user.rows[0].name } });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
