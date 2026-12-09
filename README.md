# Kampüs Etkinlikleri — Sprint 11 (Full-Stack: Frontend + Backend Bağlantısı)

- **Öğrenci Adı:** Engin Dağlayan  
- **Öğrenci Numarası:** 2416501069  

Bu proje, Kampüs Etkinlikleri platformunun React + TypeScript frontend'ini Express + Mongoose REST API'sine bağlayan tam yığın (full-stack) uygulamasıdır. Sprint 11 kapsamında sahte veriler (`src/data`) kaldırılmış; tüm etkinlik listeleme, detay, arama/kategori filtreleme, kayıt, giriş, oturum koruma ve CRUD işlemleri ortak Axios istemcisi üzerinden backend API'ye bağlanmıştır.

---

## 🚀 Kurulum ve Çalıştırma

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # PORT, MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN, CORS_ORIGIN değerlerini girin
npm run seed           # Veritabanını temizler, 1 seed kullanıcısı ve 6 etkinlik ekler
npm run dev            # http://localhost:3000 adresinde başlar
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:3000
npm run dev            # http://localhost:5173 adresinde başlar
```

---

## ✅ Sprint 11 Özellikleri

- **Ortak Axios İstemcisi (`frontend/src/api/client.ts`):** `VITE_API_BASE_URL` ortam değişkenini kullanır; `Authorization: Bearer <token>` başlığını interceptor ile ekler ve hata durum kodlarını Türkçe mesajlara dönüştürür.
- **API Tabanlı Etkinlikler:** `HomePage` yaklaşan etkinlikleri `GET /events/upcoming`'ten, `EventsPage` ise arama/kategori parametreleriyle `GET /events`'ten çeker; `EventDetailPage` `GET /events/:id` kullanır.
- **Üç Durum Yönetimi:** Yükleniyor, hata (`role="alert"`) ve boş liste (`Henüz etkinlik yok.`) durumları tüm veri sayfalarında gösterilir.
- **Kimlik Doğrulama ve Oturum (`AuthContext`):** `localStorage`'daki token ile sayfa yenilemede `GET /auth/me` üzerinden oturum korunur; menüde kullanıcı adı ve `Çıkış` düğmesi yer alır.
- **Korumalı Rotalar ve Sahiplik:** `/admin`, `/admin/new` ve `/admin/:id/edit` giriş gerektirir. `Düzenle`, `Sil` ve `Bu etkinliği güncelle` yalnızca etkinliğin sahibine görünür; backend ayrıca `401` ve `403` ile yetkiyi doğrular.
- **CORS Kısıtlaması:** Backend `app.js` içinde yalnızca `CORS_ORIGIN` adresine izin verir.
