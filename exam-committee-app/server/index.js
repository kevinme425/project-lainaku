const express = require('express');
const cors = require('cors');
const { initDb, pool } = require('./db');
const bcrypt = require('bcryptjs');
const authRoutes = require('./routes/auth');
const schoolRoutes = require('./routes/schools');
const documentRoutes = require('./routes/documents');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/schools', schoolRoutes);
app.use('/api/documents', documentRoutes);

// Test Route
app.get('/', (req, res) => {
    res.send('Examination Committee API is Running');
});

// Start Server
app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
    await initDb();

    // Quick Seed for Admin (Hardcoded for testing convenience)
    // admin@committee.com / admin123
    try {
        const adminEmail = 'admin@committee.com';
        const check = await pool.query('SELECT * FROM admins WHERE email = $1', [adminEmail]);
        if (check.rows.length === 0) {
            const hash = await bcrypt.hash('admin123', 10);
            await pool.query('INSERT INTO admins (email, password_hash) VALUES ($1, $2)', [adminEmail, hash]);
            console.log('seeded admin: admin@committee.com / admin123');
        }
    } catch (err) {
        console.error('Seeding failed:', err);
    }
});
