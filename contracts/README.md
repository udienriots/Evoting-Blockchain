# E-Voting Smart Contracts

Folder ini merangkum *development environment* (Hardhat) untuk jaringan Ethereum / EVM-compatible. Konfigurasi saat ini mencakup jaringan lokal Hardhat dan Polygon Amoy (`chainId` 80002).

## Arsitektur `VotingSystem.sol`

Kontrak utama (`VotingSystem.sol`) ditulis dengan standar `^0.8.28` Solidity dan membawahi dua pilar utama: logika identitas dan voting.

### 1. Sistem NFT `Soulbound` (Kartu Pemilih)
- Menginheritasi standar `ERC721`.
- Memanfaatkan teknik *Override* fungsi transfer standar (`_update` di OpenZeppelin v5) demi memblokir pengiriman token antar satu pengguna ke pengguna lainnya (Non-transferable). Token yang diterbitkan ini *mutlak terikat permanen* merepresentasikan status keaktifan sebagai identitas siswa terdaftar di Universitas/Organisasi.

### 2. Fungsi Manajemen Pemilihan (Voting)
- Struktur data untuk mendefinisikan *Sessions* (`id`, nama, deskripsi, waktu mulai, waktu selesai, status aktif) dan *Candidates* (`id`, nama, jumlah suara). Foto, visi, dan misi kandidat saat ini disimpan off-chain melalui backend `/api/candidates/metadata`.
- Menyediakan *safeguard validator* yang memastikan hanya pemegang NFT (yang otomatis merupakan entitas tersertifikasi verifikasi awal *backend*) yang berhak memancarkan konfirmasi tanda tangan kriptografi `vote`.
- **Fitur *Voter Allowlist*** — Kemampuan membatasi hak voting pada sesi tertentu hanya untuk alamat yang masuk dalam daftar akun tervalidasi per sesi.

## Panduan Lokal & Workflow

Semua pembaruan pada direktori `contracts/` memengaruhi struktur utama proyek keseluruhan.  

Abaikan *Warning: Gas Estimation* dan manfaatkan skrip komprehensif kami:

1.  **Jalankan Node RPC Virtual:**  
    ```bash
    npx hardhat node
    ```
    Skrip ini memastikan tiruan Mainnet Ethereum akan berjalan di *Background*, lengkap dengan 20 daftar akun donatur dummy ETH untuk keperluan *testing fee*.

2.  **Kompilasi dan sebarkan Jembatan (Deploy):**  
    Buka terminal yang terpisah (dengan Node RPC tetap dibiarkan menyala):
    ```bash
    npx hardhat run scripts/deploy_combined.js --network localhost
    ```
    Skrip `deploy_combined.js` ini memperbarui alamat kontrak di `backend/.env` dan `frontend/.env`, lalu menyalin ulang ABI `VotingSystem.json` ke `frontend/src/contracts/` tanpa input copy-paste manual.

3.  (Opsional) **Test case tertulis:**  
    Gunakan `npx hardhat test` untuk mensertifikasi integritas validasi unit, modifikasi, kelancaran eksekusi token *Soulbound* dan mitigasi kelemahan keamanan.
