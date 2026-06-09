CREATE DATABASE seminarify;

USE seminarify;

CREATE TABLE acara (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(255),
    tanggal DATE,
    kapasitas INT,
    nama_pembicara VARCHAR(255),
    waktu_mulai TIME,
    waktu_selesai TIME
);

CREATE TABLE peserta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(255),
    email VARCHAR(255),
    no_telp VARCHAR(20),
    universitas VARCHAR(255),
    fakultas VARCHAR(255),
    semester INT
);

CREATE TABLE pembayaran (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(255),
    status VARCHAR(50),
    jumlah INT
);