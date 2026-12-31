# SYZGOLD • Toko Makau

Simulasi toko emas dan perak dengan tampilan yang dirancang untuk ponsel. Versi 3 mendukung pilihan berat perhiasan dan ukuran cincin berdasarkan stok per unit.

## Menjalankan di komputer

Buka folder proyek di VS Code dan jalankan Live Server pada `index.html`. Jika Python tersedia di Windows, jalankan perintah berikut dari folder proyek sebagai alternatif.

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Buka [Toko Makau di komputer ini](http://127.0.0.1:8000/). Situs menggunakan HTML, CSS dan JavaScript biasa tanpa proses build.

## Berkas utama

- `index.html` dan `style.css` mengatur struktur dan tampilan.
- `app.js` menangani interaksi dan penyimpanan lokal.
- `variants.js` memuat model perhiasan dan varian tiap unit.
- `OFL.txt` berisi lisensi font yang disertakan.

## Batasan demo

Gunakan data contoh. Perubahan data tersimpan di localStorage browser pada perangkat yang digunakan. Data tersebut tidak disinkronkan ke perangkat lain atau ke GitHub.

Repositori ini berisi salinan kode dan aset versi 3. Perubahan selanjutnya di Sites dan GitHub perlu disinkronkan secara terpisah.
