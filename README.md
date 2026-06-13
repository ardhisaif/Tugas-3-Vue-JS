# SITTA UT — Tugas Praktik 3 Vue.js
**STSI4209 · Pengembangan Aplikasi Web**

---

## Struktur Proyek

```
tugas3-vue-ut/
├── index.html                  ← Root: mount #app + semua <template> + navigasi tab
├── assets/
│   └── css/
│       └── style.css           ← Stylesheet global (CSS variables, komponen UI)
├── data/
│   └── dataBahanAjar.json      ← Sumber data dummy (JSON)
├── js/
│   ├── app.js                  ← Inisialisasi Vue root, state global, toast system
│   ├── services/
│   │   └── api.js              ← Fetch & cache dataBahanAjar.json
│   └── components/
│       ├── status-badge.js     ← <status-badge>     — badge Aman/Menipis/Kosong
│       ├── app-modal.js        ← <app-modal>         — modal reusable dengan slot
│       ├── stock-table.js      ← <ba-stock-table>    — tabel stok + CRUD + filter
│       ├── do-tracking.js      ← <do-tracking>       — tracking DO + tambah progress
│       └── order-form.js       ← <order-form>        — form pemesanan baru
└── templates/
    ├── status-badge.html       ← Template HTML (referensi, sudah inline di index.html)
    ├── app-modal.html
    ├── stock-table.html
    ├── do-tracking.html
    └── order-form.html
```

> **Catatan:** Semua `<template id="tpl-...">` sudah dimasukkan langsung ke `index.html`
> sesuai pola Vue 2 CDN agar tidak perlu bundler. File di `/templates/` berfungsi sebagai
> dokumentasi/referensi terpisah.

---

## Cara Menjalankan

**Gunakan Live Server** di VS Code (klik kanan `index.html` → *Open with Live Server*)

> ⚠️ **Tidak bisa dibuka langsung lewat `file://`** karena ada `fetch('/data/dataBahanAjar.json')`.
> Wajib menggunakan HTTP server seperti Live Server.

---

## Ringkasan Fitur per Indikator Capaian

| No  | Indikator | Implementasi |
|-----|-----------|-------------|
| 1.1 | Arsitektur & Struktur Proyek | 5 Vue Component (`status-badge`, `app-modal`, `ba-stock-table`, `do-tracking`, `order-form`) dengan template terpisah per file; kebab-case naming; tab-state routing di root |
| 1.2 | Data Binding & Directive & Filter | `v-text`, `v-html` (catatan HTML), `v-bind :class :value`, `v-model` (two-way), `v-for` nama-based & index; filter `formatRupiah` dan `formatBuah` dan `formatTanggal` |
| 1.3 | Conditional | `v-if`/`v-else-if`/`v-else` untuk badge status & pesan kosong; `v-show` untuk detail paket, panel filter kategori dependent, loading state |
| 1.4 | Computed & Methods | `filteredStok` (cached filter+sort), `availableKategori` (dependent options), `reorderCount`, `nextNoDO`, `selectedPaket`; methods: CRUD, validasi, navigasi tab |
| 1.5 | Watchers | ≥ 3 watcher di `stock-table.js` + ≥ 2 di `do-tracking.js` dan `order-form.js` — lihat detail di bawah |
| 1.6 | Formulir & Event Handler | Validasi per-field dengan pesan error; `@keyup.enter` untuk submit; `@keyup.esc` untuk clear search; `@click.self` untuk tutup modal; modal konfirmasi delete |
| 1.7 | UI/UX | Design akademik dengan CSS variables, sticky header, toast notification, timeline perjalanan, tooltip hover untuk catatan HTML, badge warna status, tabel sortable |
| 1.8 | Video Penjelasan | — (dibuat terpisah, maksimal 15 menit) |

---

## Detail Teknis Penting

### Computed Property (Cached)
`filteredStok` di `ba-stock-table` menggunakan `computed` — **tidak dihitung ulang** kecuali
`stok`, `filterUpbjj`, `filterKategori`, `filterReorder`, `sortBy`, atau `sortDir` berubah.
Ini lebih efisien dibanding `methods` untuk operasi filter/sort yang berat.

### Dependent Options (v-if)
Filter **Kategori MK hanya muncul** setelah UT-Daerah dipilih (`v-if="filterUpbjj"`),
dan pilihannya difilter via computed `availableKategori` — hanya menampilkan kategori
yang tersedia di daerah yang dipilih.

### Watchers yang Diimplementasikan

**`stock-table.js`:**
- `filterUpbjj` → reset `filterKategori` & toast notifikasi filter aktif
- `stok` (deep watcher) → deteksi item stok kosong, kirim toast peringatan merah
- `filterReorder` → toast notifikasi mode re-order aktif/nonaktif

**`do-tracking.js`:**
- `formDO.paketKode` → update `formDO.total` dari harga paket + toast info
- `formDO.ekspedisi` → toast notifikasi ekspedisi dipilih
- `doList` → toast notifikasi total DO terbaru

**`order-form.js`:**
- `form.paketKode` → update `form.total` dari harga paket + toast info
- `form.ekspedisi` → toast notifikasi ekspedisi dipilih

### `Vue.set()` untuk Reaktivitas Array
Pada update item di array (`saveForm` edit stok, `addProgress` DO), digunakan
`Vue.set(array, index, value)` agar Vue dapat mendeteksi perubahan secara reaktif —
mutasi langsung pada index (`array[i] = x`) tidak terdeteksi Vue 2.

### Slot pada `app-modal`
Komponen `<app-modal>` menggunakan dua slot:
- **default slot** → isi body modal
- **named slot `footer`** → tombol aksi (dengan `v-slot:footer`)

Ini memungkinkan reuse modal untuk berbagai keperluan (tambah, edit, konfirmasi hapus).

### Filter Vue (Formatting Teks)
- `formatRupiah` → `65000` → `Rp 65.000`
- `formatBuah` → `28` → `28 buah`
- `formatTanggal` → `2025-08-25` → `25 Agustus 2025`

Filter didefinisikan lokal di dalam masing-masing komponen (bukan global),
sehingga setiap komponen mandiri dan tidak bergantung satu sama lain.

---

## Referensi

- Sufandi, U. U., Aprijani, D. A., & Pandiangan, P. (2021). Evaluasi dan hasil review desain user interface prototype aplikasi mobile SITTA Universitas Terbuka. *JANAPATI, 10*(3), 147–156. https://doi.org/10.23887/janapati.v10i3.40281
- Sufandi, U. U. (2022). Analisis Kebutuhan dan Dokumentasi Sistem Informasi Tiras dan Transaksi Bahan Ajar Universitas Terbuka. *JANAPATI, 11*(2), 112–122. https://doi.org/10.23887/janapati.v11i2.42966
- Vue.js 2 Documentation: https://v2.vuejs.org/
- W3Schools CSS Modals: https://www.w3schools.com/howto/howto_css_modals.asp
- W3Schools JS Date Methods: https://www.w3schools.com/js/js_date_methods.asp
