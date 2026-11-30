# Kumpul

## 1. Siapkan Supabase
1. Buat project di https://supabase.com.
2. Authentication → Providers → Email: **matikan "Confirm email"** (login memakai username, email internalnya `username@kumpul.app`).
3. SQL Editor → tempel & jalankan `supabase/schema.sql`.
4. Salin `.env.example` menjadi `.env`, isi URL dan anon key (Project Settings → API).

## 2. Jalankan
```
npm install
npx expo install --fix   # wajib: menyelaraskan react & semua paket dengan SDK 58
npx expo-doctor          # cek masalah umum proyek
npx expo start
```
Akun, jadwal, grup, undangan (realtime), dan foto profil tersimpan di Supabase. Akses data diatur lewat Row Level Security di `schema.sql`:
jadwal hanya bisa diubah pemiliknya dan hanya terlihat oleh sesama anggota grup yang sudah accepted.

## Catatan SDK 58
- Proyek ini memakai Expo SDK 58 (React Native 0.88). Versi paket selain `expo` dan `react-native` sengaja ditulis `*` lalu diselaraskan oleh `npx expo install --fix`.
- Jika Expo Go di HP belum mendukung SDK 58, jalankan lewat development build (`npx expo run:android` / `npx expo run:ios`).
