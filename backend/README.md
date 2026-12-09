 # Kampüs Etkinlikleri — Backend REST API (Sprint 10: Kayıt, Giriş ve JWT)

- **Öğrenci Adı:** Engin Dağlayan  
- **Öğrenci Numarası:** 2416501069  

Bu proje, Kampüs Etkinlikleri platformunun Express ve Mongoose tabanlı RESTful API sunucusudur. Sprint 10 kapsamında `bcryptjs` ile parola hash'leme, `jsonwebtoken` ile JWT üretme/doğrulama, `/auth` rotaları ve etkinliklerde `owner` sahiplik kontrolü eklenmiştir.

---

## 🚀 Kurulum ve Çalıştırma

### 1. Bağımlılıkları Yükleme
```bash
cd backend
npm install
```

### 2. Ortam Değişkenlerini Ayarlama
`.env.example` dosyasını `.env` olarak kopyalayıp değerleri doldurun:
```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/kampus?retryWrites=true&w=majority
JWT_SECRET=<uzun-rastgele-bir-secret>
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:5173
```
Rastgele secret üretmek için:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
> Not: `JWT_SECRET` tanımlı değilse `server.js` sunucuyu hata verip durdurur. Kodda yedek secret yoktur.

### 3. Veritabanını Doldurma (Seed)
Koleksiyonları temizler, 1 seed kullanıcısı (hash'li parola ile) ve o kullanıcıya ait 6 başlangıç etkinliği ekler:
```bash
npm run seed
```

### 4. Geliştirme Sunucusunu Başlatma
```bash
npm run dev
```
Sunucu varsayılan olarak `http://localhost:3000` adresinde çalışır.

### 5. Testleri Çalıştırma
```bash
npm test
```
Veya sunucu çalışırken Newman ile:
```bash
newman run requests/kampus-api.json
```
Sonuç: **37 istek, 82 assertion, 0 hata**.

---

## 📜 REST API Sözleşmesi

| Yöntem | Endpoint | Yetki | Başarılı | Hata |
|---|---|---|---|---|
| `GET` | `/health` | Herkese açık | `200` | — |
| `POST` | `/auth/register` | Herkese açık | `201` | `400`, `409` |
| `POST` | `/auth/login` | Herkese açık | `200` · `{ token, user }` | `400`, `401` |
| `GET` | `/auth/me` | `Bearer <token>` | `200` | `401` |
| `GET` | `/events ?search= & ?category=` | Herkese açık | `200` | — |
| `GET` | `/events/upcoming` | Herkese açık | `200` | — |
| `GET` | `/events/:id` | Herkese açık | `200` | `404` |
| `POST` | `/events` | `Bearer <token>` | `201` | `400`, `401` |
| `PATCH` | `/events/:id` | `Bearer <token>` + sahip | `200` | `400`, `401`, `403`, `404` |
| `DELETE` | `/events/:id` | `Bearer <token>` + sahip | `204` | `401`, `403`, `404` |
