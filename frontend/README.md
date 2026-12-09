# Kampüs Etkinlikleri — Frontend (Sprint 11: Full-Stack API Entegrasyonu)

Bu proje, **Sprint 11** kapsamında backend REST API'sine bağlanmış React + TypeScript kampüs etkinlikleri yönetim uygulamasıdır.

- **Öğrenci Adı:** Engin Dağlayan
- **Öğrenci Numarası:** 2416501069

---

## 🚀 Başlangıç ve Kurulum

### 1. Bağımlılıkları Yükleme
```bash
cd frontend
npm install
```

### 2. Ortam Değişkenlerini Ayarlama
`.env.example` dosyasını `.env` olarak kopyalayın:
```env
VITE_API_BASE_URL=http://localhost:3000
```
> Not: Kod içinde sabit API adresi veya `fetch` yoktur; tüm istekler `src/api/client.ts` üzerinden Axios ile `VITE_API_BASE_URL` adresine gider.

### 3. Geliştirme Sunucusunu Başlatma
```bash
npm run dev
```
Uygulama varsayılan olarak `http://localhost:5173` adresinde çalışacaktır.

### 4. Derleme ve Kod Denetimi
```bash
npm run lint
npm run build
```

---

## 📁 Proje Klasör Yapısı

```
frontend/
├── .env.example          # VITE_API_BASE_URL şablonu
├── src/
│   ├── api/
│   │   ├── client.ts         # Ortak Axios istemcisi, Bearer interceptor, hata yardımcısı
│   │   ├── auth-service.ts   # register, login, getCurrentUser
│   │   └── event-service.ts  # getEvents, getUpcomingEvents, getEventById, create, update, delete
│   ├── components/
│   │   ├── auth/         # ProtectedRoute
│   │   ├── layout/       # Header, Navigation, Footer
│   │   ├── events/       # EventCard, EventList, EventFilter, EventDetail
│   │   └── forms/        # EventForm (çift gönderim korumalı)
│   ├── context/
│   │   ├── AuthContext.tsx   # Oturum state'i, localStorage token, /auth/me doğrulaması
│   │   └── EventsContext.tsx # API tabanlı etkinlik state'i (loading, error, CRUD)
│   ├── pages/            # Sayfa bileşenleri
│   ├── types/            # TypeScript tipleri (CampusEvent, User, Category)
│   └── utils/            # format-date (GG-AA-YYYY ↔ YYYY-AA-GG), validate-event
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## ✨ Sprint 11 Özellikleri

- **API Tabanlı Veri ve Üç Durum:** Tüm etkinlik listesi, yaklaşanlar (`/events/upcoming`), arama/kategori filtreleme (`/events?search=&category=`) ve detay (`/events/:id`) API'den alınır; `Yükleniyor...`, hata (`role="alert"`) ve boş liste (`Henüz etkinlik yok.`) durumları yönetilir.
- **Oturum ve Korumalı Rotalar:** Giriş/kayıt formları `401`, `409` ve ağ hatalarını gösterir; token `localStorage`'da tutulup sayfa yenilenince `/auth/me` ile korunur. `/admin`, `/admin/new` ve `/admin/:id/edit` giriş gerektirir.
- **Sahiplik Kontrolü ve Çift Gönderim Koruması:** `Düzenle`, `Sil` ve `Bu etkinliği güncelle` yalnızca etkinliğin sahibine görünür; ekleme/güncelleme sırasında gönder düğmesi kilitlenir ve liste sayfa yenilemeden güncellenir.
