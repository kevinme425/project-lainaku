const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { pool } = require('../db');
const { authenticateToken, isAdmin } = require('../middleware');
const crypto = require('crypto');

// File Storage Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// Upload Document (Admin Only)
router.post('/', authenticateToken, isAdmin, upload.single('file'), async (req, res) => {
    const { title, category, target_school_id, release_date } = req.body;
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const filePath = req.file.path;
    const id = crypto.randomUUID();

    try {
        await pool.query(
            `INSERT INTO documents (id, title, category, file_path, target_school_id, release_date) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id, title, category, filePath, target_school_id || null, release_date || new Date().toISOString()]
        );

        // Return constructed object since we know the values
        res.json({ id, title, category, file_path: filePath, target_school_id, release_date });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Upload failed' });
    }
});

// List Documents
router.get('/', authenticateToken, async (req, res) => {
    try {
        let query;
        let params = [];

        if (req.user.role === 'admin') {
            // SQLite JOIN
            query = `
                SELECT d.*, s.name as school_name 
                FROM documents d 
                LEFT JOIN schools s ON d.target_school_id = s.id 
                ORDER BY d.upload_date DESC`;
        } else {
            query = `
                SELECT * FROM documents 
                WHERE (target_school_id IS NULL OR target_school_id = ?)
                AND release_date <= datetime('now')
                ORDER BY upload_date DESC
            `;
            // SQLite 'NOW' is `datetime('now')` or simple comparison if standard format
            params = [req.user.id];
        }

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Fetch failed' });
    }
});

// Download Document
router.get('/:id/download', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM documents WHERE id = ?', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });

        const doc = result.rows[0];

        if (req.user.role !== 'admin') {
            if (doc.target_school_id && doc.target_school_id !== req.user.id) {
                return res.status(403).json({ error: 'Access denied' });
            }
        }

        res.download(doc.file_path, doc.title);
    } catch (err) {
        res.status(500).json({ error: 'Download error' });
    }
});

// Delete Document (Admin Only)
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        await pool.query('DELETE FROM documents WHERE id = ?', [req.params.id]);
        res.json({ message: 'Deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Delete failed' });
    }
});

module.exports = router;
