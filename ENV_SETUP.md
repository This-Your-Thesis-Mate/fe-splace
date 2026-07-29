# Environment Setup Guide

## Development Environment

### Setup `.env.local`
Copy dari `.env.example` dan sesuaikan untuk development:

```bash
cp .env.example .env.local
```

Kemudian edit `.env.local`:
```env
PORT=3000
NEXT_PUBLIC_API_URL=https://api.example.com
```

### Run Development Server
```bash
npm run dev
```

Server akan berjalan di port yang dikonfigurasi di `.env.local` (default: 3000)

---

## Production Environment

### Setup `.env.production.local`
Copy dari `.env.production.example` dan sesuaikan untuk production:

```bash
cp .env.production.example .env.production.local
```

Kemudian edit `.env.production.local`:
```env
PORT=8080
NEXT_PUBLIC_API_URL=https://api.production.com
```

### Build & Run Production Server
```bash
# Build aplikasi
npm run build

# Run production server (akan membaca .env.production.local)
npm start
```

---

## Environment Variables Explanation

| Variable | Description | Default | Example |
|----------|-------------|---------|---------|
| `PORT` | Port untuk development server (`npm run dev`) dan production server (`npm start`) | `3000` | `3005`, `8080` |
| `NEXT_PUBLIC_API_URL` | Base URL untuk API calls (accessible di client-side) | - | `https://api.example.com` |

---

## Alternative: Set PORT via System Environment

Jika ingin override PORT tanpa mengubah file `.env`:

### Development
```bash
PORT=3001 npm run dev
```

### Production
```bash
PORT=8080 npm start
```

---

## Deployment Checklist

- [ ] Buat `.env.production.local` dari `.env.production.example`
- [ ] Update `NEXT_PUBLIC_API_URL` dengan API production
- [ ] Pastikan `PORT` sesuai dengan konfigurasi server/container
- [ ] Jalankan `npm run build`
- [ ] Test dengan `npm start` secara lokal
- [ ] Deploy ke production

---

## Notes

- **`.env.local`** - Untuk development (JANGAN commit ke git)
- **`.env.production.local`** - Untuk production (JANGAN commit ke git)
- **`.env.example`** - Template untuk development (bisa commit)
- **`.env.production.example`** - Template untuk production (bisa commit)
