# Laporan Praktik Keamanan — Pertemuan 12

Nama: Suryana

NIM: 12523014

Repository GitHub: https://github.com/sry04/learning-github-actions

## 1. Dependency audit

**Perintah:** `bun audit`

**Hasil:** No vulnerabilities found (checked 25 packages).

**Analisis:** Audit ini tidak menemukan kerentanan yang dikenal pada dependency yang diperiksa. Hasilnya bukan bukti bahwa aplikasi bebas dari semua kerentanan; audit bergantung pada data advisory dan cakupan paket yang diperiksa. Contoh package di `simulasi/CONTOH_LAPORAN_AUDIT.md` bersifat fiktif, bukan temuan pada project.

**Tindakan dan pemeriksaan ulang:** Tidak ada pembaruan dependency yang diperlukan berdasarkan hasil audit ini. Audit berhasil dijalankan dan tidak menemukan temuan.

## 2. Konfigurasi rahasia

**Temuan:** `.env` dikecualikan oleh `.gitignore`. `.env.example` berisi nilai contoh untuk latihan, sedangkan `config/demo-credentials.txt` secara eksplisit menandai kredensialnya sebagai dummy. Nilai contoh tersebut bukan untuk kredensial sungguhan atau deployment.

**Perbaikan:** Aplikasi menerima konfigurasi database melalui environment variable; Compose meneruskan konfigurasi tersebut. Gunakan nilai privat di `.env` lokal dan jangan mengunggahnya.

**Verifikasi Git:** `git check-ignore -v .env` menunjukkan aturan `.gitignore:1:.env`; `git status --short --ignored` menampilkan `.env` sebagai diabaikan (`!! .env`). File `.env` tidak dimasukkan ke commit.

## 3. Validasi dan tampilan web

**Hasil `bun test` sebelum perubahan:** 2 lulus, 8 gagal.

**Masalah yang ditemukan:** Validasi nama belum memangkas atau menolak nama kosong dan nama di atas 60 karakter. Validasi harga belum menolak nilai negatif, pecahan, nol, `NaN`, atau nilai di atas batas. Halaman juga menampilkan nama produk menggunakan `innerHTML`.

**Perubahan:** `validateProductName` memangkas spasi dan menolak nama kosong atau lebih dari 60 karakter. `validatePrice` menerima hanya bilangan bulat positif hingga 1.000.000.000 yang finite. Tampilan produk menggunakan `textContent`, sehingga teks nama tidak diparse sebagai HTML.

**Hasil `bun test` setelah perubahan:** 10 lulus, 0 gagal. `bun run typecheck` juga berhasil.

**Keamanan query database:** Query menggunakan tagged template Bun SQL, contohnya `VALUES (${name}, ${price})`. Nilai input diperlakukan sebagai parameter terpisah dari struktur SQL, bukan digabung menjadi teks query, sehingga mengurangi risiko SQL injection.

## 4. GitHub Actions

Workflow `.github/workflows/security.yml` berjalan pada push dan pull request, lalu menjalankan `bun install`, `bun test`, dan `bun audit`.

**URL workflow run:** https://github.com/sry04/learning-github-actions/actions/runs/48788276657

**Status dan langkah yang diperiksa:** Run `Security & Tests` pada push ke `main` berstatus sukses. Checkout, setup Bun, instalasi dependency, `bun test`, dan `bun audit` semuanya berhasil.


## 5. Penggunaan bantuan AI

**Alat:** Copilot (AI assistant).

**Pertanyaan/perintah:** Menanyakan lokasi validasi harga, lalu meminta pengisian laporan dan push perubahan ke GitHub.

**Bagian yang digunakan:** Bantuan untuk menentukan lokasi validasi, menerapkan validasi input serta penyajian teks yang aman, dan menyusun draf laporan berdasarkan hasil pemeriksaan project.

**Verifikasi:** Menjalankan `bun test`, `bun run typecheck`, `bun audit`, memeriksa aturan ignore Git, dan memeriksa hasil GitHub Actions secara langsung.

## Kesimpulan

Audit dependency hanya memeriksa kerentanan yang diketahui untuk paket yang tercakup; audit bersih tidak menjamin aplikasi aman sepenuhnya. Tes otomatis hanya memeriksa kasus yang ditulis dan tidak menggantikan tinjauan kode, pengujian browser, atau pengujian pada konfigurasi produksi. Kredensial contoh harus tetap dummy, dan secret sungguhan tidak boleh dimasukkan ke repository.
