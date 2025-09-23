const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, 'budget.db');
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) console.error('Erreur ouverture DB :', err.message);
    else console.log('SQLite connecté ->', DB_PATH);
});

// Crée les tables si elles n'existent pas
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS revenus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    description TEXT NOT NULL,
    montant REAL NOT NULL,
    date TEXT NOT NULL
)`);
    db.run(`CREATE TABLE IF NOT EXISTS depenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    description TEXT NOT NULL,
    montant REAL NOT NULL,
    date TEXT NOT NULL
)`);
});

// Endpoints

app.post('/revenu', (req, res) => {
    const { description, montant } = req.body;
    if (!description || montant == null) return res.status(400).json({ error: 'description et montant requis' });

    const sql = 'INSERT INTO revenus (description, montant, date) VALUES (?, ?, ?)';
    db.run(sql, [description, parseFloat(montant), new Date().toISOString()], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, description, montant: parseFloat(montant) });
    });
});

app.post('/depense', (req, res) => {
    const { description, montant } = req.body;
    if (!description || montant == null) return res.status(400).json({ error: 'description et montant requis' });

    const sql = 'INSERT INTO depenses (description, montant, date) VALUES (?, ?, ?)';
    db.run(sql, [description, parseFloat(montant), new Date().toISOString()], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, description, montant: parseFloat(montant) });
    });
});

app.get('/transactions', (req, res) => {
    db.all('SELECT * FROM revenus ORDER BY date DESC', (err, revenus) => {
        if (err) return res.status(500).json({ error: err.message });
        db.all('SELECT * FROM depenses ORDER BY date DESC', (err2, depenses) => {
            if (err2) return res.status(500).json({ error: err2.message });
            res.json({ revenus, depenses });
        });
    });
});

app.get('/solde', (req, res) => {
    db.get('SELECT COALESCE(SUM(montant),0) AS total FROM revenus', (err, rev) => {
        if (err) return res.status(500).json({ error: err.message });
        db.get('SELECT COALESCE(SUM(montant),0) AS total FROM depenses', (err2, dep) => {
            if (err2) return res.status(500).json({ error: err2.message });
            const totalRevenus = rev.total || 0;
            const totalDepenses = dep.total || 0;
            res.json({ totalRevenus, totalDepenses, solde: totalRevenus - totalDepenses });
        });
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Backend lancé sur http://localhost:${PORT}`);
});
