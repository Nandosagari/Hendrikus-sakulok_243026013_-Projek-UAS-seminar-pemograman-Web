// server.js - REST API Backend SEMINARIFY
// Jalankan: node server.js

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const { pool, initDB } = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;

// ========================= MIDDLEWARE =========================
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // sajikan HTML frontend dari folder /public

// ========================= HELPER =========================
// Kirim respons sukses & error secara konsisten
const ok  = (res, data, msg = 'Berhasil')   => res.json({ success: true,  message: msg, data });
const err = (res, msg, code = 500)           => res.status(code).json({ success: false, message: msg });


// =============================================================
//  ACARA
// =============================================================

// GET semua acara
app.get('/api/acara', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM acara ORDER BY tanggal DESC');
        ok(res, rows);
    } catch (e) { err(res, e.message); }
});

// GET satu acara
app.get('/api/acara/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM acara WHERE id = ?', [req.params.id]);
        if (!rows.length) return err(res, 'Acara tidak ditemukan', 404);
        ok(res, rows[0]);
    } catch (e) { err(res, e.message); }
});

// POST tambah acara
app.post('/api/acara', async (req, res) => {
    const { nama, tanggal, kapasitas, namaPembicara, waktuMulai, waktuSelesai } = req.body;
    if (!nama || !tanggal || !kapasitas || !namaPembicara || !waktuMulai || !waktuSelesai)
        return err(res, 'Semua field acara wajib diisi', 400);
    try {
        const [result] = await pool.query(
            'INSERT INTO acara (nama, tanggal, kapasitas, nama_pembicara, waktu_mulai, waktu_selesai) VALUES (?,?,?,?,?,?)',
            [nama, tanggal, kapasitas, namaPembicara, waktuMulai, waktuSelesai]
        );
        ok(res, { id: result.insertId }, 'Acara berhasil ditambahkan');
    } catch (e) { err(res, e.message); }
});

// PUT update acara
app.put('/api/acara/:id', async (req, res) => {
    const { nama, tanggal, kapasitas, namaPembicara, waktuMulai, waktuSelesai } = req.body;
    if (!nama || !tanggal || !kapasitas || !namaPembicara || !waktuMulai || !waktuSelesai)
        return err(res, 'Semua field acara wajib diisi', 400);
    try {
        const [result] = await pool.query(
            'UPDATE acara SET nama=?, tanggal=?, kapasitas=?, nama_pembicara=?, waktu_mulai=?, waktu_selesai=? WHERE id=?',
            [nama, tanggal, kapasitas, namaPembicara, waktuMulai, waktuSelesai, req.params.id]
        );
        if (!result.affectedRows) return err(res, 'Acara tidak ditemukan', 404);
        ok(res, null, 'Acara berhasil diperbarui');
    } catch (e) { err(res, e.message); }
});

// DELETE hapus acara
app.delete('/api/acara/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM acara WHERE id = ?', [req.params.id]);
        if (!result.affectedRows) return err(res, 'Acara tidak ditemukan', 404);
        ok(res, null, 'Acara berhasil dihapus');
    } catch (e) { err(res, e.message); }
});


// =============================================================
//  PESERTA
// =============================================================

// GET semua peserta
app.get('/api/peserta', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM peserta ORDER BY created_at DESC');
        ok(res, rows);
    } catch (e) { err(res, e.message); }
});

// GET satu peserta
app.get('/api/peserta/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM peserta WHERE id = ?', [req.params.id]);
        if (!rows.length) return err(res, 'Peserta tidak ditemukan', 404);
        ok(res, rows[0]);
    } catch (e) { err(res, e.message); }
});

// POST tambah peserta
app.post('/api/peserta', async (req, res) => {
    const { nama, email, noTelp, universitas, fakultas, semester } = req.body;
    if (!nama || !email) return err(res, 'Nama dan email wajib diisi', 400);
    try {
        const [result] = await pool.query(
            'INSERT INTO peserta (nama, email, no_telp, universitas, fakultas, semester) VALUES (?,?,?,?,?,?)',
            [nama, email, noTelp || null, universitas || null, fakultas || null, semester || null]
        );
        ok(res, { id: result.insertId }, 'Peserta berhasil ditambahkan');
    } catch (e) { err(res, e.message); }
});

// PUT update peserta
app.put('/api/peserta/:id', async (req, res) => {
    const { nama, email, noTelp, universitas, fakultas, semester } = req.body;
    if (!nama || !email) return err(res, 'Nama dan email wajib diisi', 400);
    try {
        const [result] = await pool.query(
            'UPDATE peserta SET nama=?, email=?, no_telp=?, universitas=?, fakultas=?, semester=? WHERE id=?',
            [nama, email, noTelp || null, universitas || null, fakultas || null, semester || null, req.params.id]
        );
        if (!result.affectedRows) return err(res, 'Peserta tidak ditemukan', 404);
        ok(res, null, 'Peserta berhasil diperbarui');
    } catch (e) { err(res, e.message); }
});

// DELETE hapus peserta
app.delete('/api/peserta/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM peserta WHERE id = ?', [req.params.id]);
        if (!result.affectedRows) return err(res, 'Peserta tidak ditemukan', 404);
        ok(res, null, 'Peserta berhasil dihapus');
    } catch (e) { err(res, e.message); }
});


// =============================================================
//  PEMBAYARAN
// =============================================================

// GET semua pembayaran
app.get('/api/pembayaran', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM pembayaran ORDER BY created_at DESC');
        ok(res, rows);
    } catch (e) { err(res, e.message); }
});

// GET satu pembayaran
app.get('/api/pembayaran/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM pembayaran WHERE id = ?', [req.params.id]);
        if (!rows.length) return err(res, 'Pembayaran tidak ditemukan', 404);
        ok(res, rows[0]);
    } catch (e) { err(res, e.message); }
});

// POST tambah pembayaran
app.post('/api/pembayaran', async (req, res) => {
    const { nama, status, jumlah } = req.body;
    if (!nama || !status || !jumlah) return err(res, 'Semua field pembayaran wajib diisi', 400);
    if (!['Lunas','Pending'].includes(status)) return err(res, 'Status harus Lunas atau Pending', 400);
    try {
        const [result] = await pool.query(
            'INSERT INTO pembayaran (nama, status, jumlah) VALUES (?,?,?)',
            [nama, status, jumlah]
        );
        ok(res, { id: result.insertId }, 'Pembayaran berhasil ditambahkan');
    } catch (e) { err(res, e.message); }
});

// PUT update pembayaran
app.put('/api/pembayaran/:id', async (req, res) => {
    const { nama, status, jumlah } = req.body;
    if (!nama || !status || !jumlah) return err(res, 'Semua field pembayaran wajib diisi', 400);
    if (!['Lunas','Pending'].includes(status)) return err(res, 'Status harus Lunas atau Pending', 400);
    try {
        const [result] = await pool.query(
            'UPDATE pembayaran SET nama=?, status=?, jumlah=? WHERE id=?',
            [nama, status, jumlah, req.params.id]
        );
        if (!result.affectedRows) return err(res, 'Pembayaran tidak ditemukan', 404);
        ok(res, null, 'Pembayaran berhasil diperbarui');
    } catch (e) { err(res, e.message); }
});

// DELETE hapus pembayaran
app.delete('/api/pembayaran/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM pembayaran WHERE id = ?', [req.params.id]);
        if (!result.affectedRows) return err(res, 'Pembayaran tidak ditemukan', 404);
        ok(res, null, 'Pembayaran berhasil dihapus');
    } catch (e) { err(res, e.message); }
});


// =============================================================
//  DASHBOARD - statistik ringkas dalam 1 request
// =============================================================
app.get('/api/dashboard', async (req, res) => {
    try {
        const [[{ totalAcara }]]    = await pool.query('SELECT COUNT(*) AS totalAcara FROM acara');
        const [[{ totalPeserta }]]  = await pool.query('SELECT COUNT(*) AS totalPeserta FROM peserta');
        const [[{ totalPendapatan }]] = await pool.query(
            "SELECT IFNULL(SUM(jumlah),0) AS totalPendapatan FROM pembayaran WHERE status='Lunas'"
        );
        const [[{ totalPembayaran }]] = await pool.query('SELECT COUNT(*) AS totalPembayaran FROM pembayaran');
        ok(res, { totalAcara, totalPeserta, totalPendapatan, totalPembayaran });
    } catch (e) { err(res, e.message); }
});


// =============================================================
//  JALANKAN SERVER
// =============================================================
initDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Server SEMINARIFY berjalan di http://localhost:${PORT}`);
        console.log(`📌 API tersedia:`);
        console.log(`   GET/POST        /api/acara`);
        console.log(`   GET/PUT/DELETE  /api/acara/:id`);
        console.log(`   GET/POST        /api/peserta`);
        console.log(`   GET/PUT/DELETE  /api/peserta/:id`);
        console.log(`   GET/POST        /api/pembayaran`);
        console.log(`   GET/PUT/DELETE  /api/pembayaran/:id`);
        console.log(`   GET             /api/dashboard`);
    });
});