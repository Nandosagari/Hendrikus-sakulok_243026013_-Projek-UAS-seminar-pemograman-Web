// db.js - Koneksi & Inisialisasi Database MySQL
// Jalankan: node db.js untuk membuat tabel otomatis

const mysql = require('mysql2/promise');

// ===================== KONFIGURASI =====================
// Sesuaikan dengan kredensial MySQL Anda
const DB_CONFIG = {
    host:     process.env.DB_HOST     || 'localhost',
    port:     process.env.DB_PORT     || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',        // ganti dengan password MySQL Anda
    database: process.env.DB_NAME     || 'seminarify_db',
    waitForConnections: true,
    connectionLimit:    10,
    queueLimit:         0,
    timezone:           '+07:00',   // WIB
};

// ===================== BUAT POOL KONEKSI =====================
const pool = mysql.createPool(DB_CONFIG);

// ===================== INISIALISASI TABEL =====================
async function initDB() {
    let conn;
    try {
        // Buat database kalau belum ada, lalu gunakan
        const tempPool = mysql.createPool({
            host:     DB_CONFIG.host,
            port:     DB_CONFIG.port,
            user:     DB_CONFIG.user,
            password: DB_CONFIG.password,
        });
        await tempPool.query(`CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        await tempPool.end();

        conn = await pool.getConnection();

        // ─── Tabel ACARA ───────────────────────────────────────────
        await conn.query(`
            CREATE TABLE IF NOT EXISTS acara (
                id              INT AUTO_INCREMENT PRIMARY KEY,
                nama            VARCHAR(255)  NOT NULL,
                tanggal         DATE          NOT NULL,
                kapasitas       INT           NOT NULL DEFAULT 0,
                nama_pembicara  VARCHAR(255)  NOT NULL,
                waktu_mulai     TIME          NOT NULL,
                waktu_selesai   TIME          NOT NULL,
                created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
                updated_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        // ─── Tabel PESERTA ─────────────────────────────────────────
        await conn.query(`
            CREATE TABLE IF NOT EXISTS peserta (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                nama        VARCHAR(255)  NOT NULL,
                email       VARCHAR(255)  NOT NULL,
                no_telp     VARCHAR(20),
                universitas VARCHAR(255),
                fakultas    VARCHAR(255),
                semester    TINYINT,
                created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
                updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        // ─── Tabel PEMBAYARAN ──────────────────────────────────────
        await conn.query(`
            CREATE TABLE IF NOT EXISTS pembayaran (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                nama        VARCHAR(255)   NOT NULL,
                status      ENUM('Lunas','Pending') NOT NULL DEFAULT 'Pending',
                jumlah      DECIMAL(15,2)  NOT NULL DEFAULT 0,
                created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
                updated_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        console.log('✅ Database & tabel berhasil diinisialisasi');
    } catch (err) {
        console.error('❌ Gagal inisialisasi database:', err.message);
        process.exit(1);
    } finally {
        if (conn) conn.release();
    }
}

module.exports = { pool, initDB };