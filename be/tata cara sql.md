1. Masuk ke folder bin di folder xampp
2. Buat file txt di dalam folder bin tersebut, misal nama nya kueri.txt
3. buka file dan isi file nya dengan query berikut

CREATE DATABASE abcd;

USE abcd;

CREATE TABLE users (
    id INT,
    name VARCHAR(100)
);

INSERT INTO users (id, name) VALUES (1, 'orang');

SELECT * FROM users;

4. lalu simpan dan keluar dari file
5. klik kotak yang berisi folder2 di explorer lalu ketik cmd
6. jika sudah, run mysql dengan cara

mysql -u root < kueri.txt

# Penjelasan isi file kueri.txt sederhana
 - disitu pertama2 kita membuat database bernama abcd
 - lalu setelah database dibuat maka kita akan langsung memakai database itu dengan
 perintah "USE abcd"
 - setelah kita masuk ke dalam database tersebut kita langsung membuat table baru dengan nama
 users
 - setelah table terbuat, kita langsung memasukan data contoh ke dalam table users nya
 - nah supaya saat nanti kita menjalankan mysql -u root < kueri.txt bisa terlihat output nya
 makanya kita pakai "SELECT * FROM users", supaya data nya diambil dan ditunjukan kepada kita
 dan mengindikasikan jika proses query nya berhasil