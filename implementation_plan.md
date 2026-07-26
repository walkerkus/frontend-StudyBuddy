# Implementasi Fitur Pembuatan Flashcard Berbasis AI

Goal: Menambahkan kemampuan pada halaman Flashcard untuk memilih topik (project) yang telah dipelajari, mengirimkan permintaan pembuatan flashcard ke Admin AI, dan memberikan fitur bagi user untuk meminta revisi flashcard (regenerate) dengan instruksi khusus.

## Proposed Changes

### 1. Database & Backend Models
- Tidak ada perubahan skema database yang diperlukan, `AdminRequest` dan `Flashcard` sudah cukup.
- Penambahan tipe baru pada `AdminRequest`: `generate_flashcards`.

### 2. Backend Controllers
#### [NEW] API Endpoint untuk Request Flashcard
- Membuat rute baru `POST /api/topics/{id}/flashcards/generate` di `FlashcardController`.
- Menyimpan `AdminRequest` dengan `Type = "generate_flashcards"` dan `Payload = {"project_id": id, "message": "instruksi user"}`.

#### [MODIFY] `AdminController.RespondRequest`
- Menambahkan logika penanganan ketika Admin membalas request dengan tipe `generate_flashcards`.
- Admin akan mengirimkan JSON array berisi pasangan `front_text` dan `back_text`.
- Backend akan menghapus flashcard lama untuk project tersebut (karena user meminta "buatkan ulang") dan menyimpan flashcard baru ke database `flashcards`.
- Melakukan broadcast WebSocket ke user (`chat_user`) dengan tipe `flashcards_generated` untuk memberitahu bahwa flashcard telah berhasil diperbarui.

### 3. Halaman Admin (Backend Views)
#### [NEW] `resources/views/admin-ai-flashcard.tmpl`
- Membuat antarmuka khusus di panel admin agar Admin dapat melihat instruksi user, dan men-generate JSON flashcard, kemudian menekan tombol "Kirim Flashcard".

#### [MODIFY] `resources/views/admin-dashboard.tmpl`
- Menampilkan request bertipe `generate_flashcards` di tabel antrean tugas Admin dengan link menuju halaman `admin-ai-flashcard.tmpl`.

### 4. Frontend Web (`Flashcard.jsx`)
#### [MODIFY] Layout Halaman Flashcard
- Membagi tampilan menjadi dua bagian utama (misal menggunakan Tab atau Split Screen):
  1. **Mode Review**: Antarmuka saat ini yang menampilkan kartu jatuh tempo (Due).
  2. **Daftar Topik (Generate)**: Menampilkan list seluruh topik (project) yang dimiliki user.
- Saat user mengklik sebuah topik:
  - Akan muncul panel obrolan/instruksi mirip dengan `Tanya AI` atau `Materi`.
  - User dapat menekan "Buatkan Flashcard" atau mengetik instruksi "Buatkan ulang dengan fokus pada tokoh sejarah".
  - Saat request dikirim, halaman akan terhubung ke WebSocket `chat_user`.
  - Saat balasan diterima (status sukses dari admin), UI akan memperbarui daftar flashcard dan user bisa langsung mereviewnya.

## Open Questions untuk User

> [!WARNING]
> Sebelum saya mulai menulis kodenya, saya butuh persetujuan Anda mengenai beberapa hal teknis ini:
> 1. **Perilaku "Buat Ulang"**: Jika user meminta Admin AI untuk membuat ulang flashcard untuk topik X, apakah flashcard yang *sebelumnya* sudah ada di topik X harus **dihapus/ditimpa** dengan yang baru, atau **ditambahkan** ke koleksi yang sudah ada? (Rencana saya: Dihapus dan ditimpa yang baru agar tidak duplikat).
> 2. **Tampilan Frontend**: Apakah Anda setuju jika halaman `Flashcard.jsx` dibagi menjadi dua Tab? Tab 1: **"Mulai Belajar"** (untuk review SM-2 harian), Tab 2: **"Kelola Topik"** (untuk melihat daftar topik dan meminta AI membuatkan flashcard).

## Verification Plan
1. Memastikan user bisa melihat daftar topik di `/flashcards`.
2. Memastikan user bisa mengirim instruksi pembuatan flashcard ke Admin.
3. Memastikan Admin melihat request tersebut, mengirimkan JSON flashcard, dan flashcard tersimpan di database.
4. Memastikan user mendapatkan notifikasi *real-time* via WebSocket bahwa flashcard siap digunakan.
