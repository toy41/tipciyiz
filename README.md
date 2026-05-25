# TUS Fighter - Kurulum Rehberi

## Adım 1: Node.js Kur

https://nodejs.org adresine git, LTS sürümü indir ve kur.

Terminal'de şunu çalıştır, version görünüyorsa hazırsın:
```
node --version
```

---

## Adım 2: Projeyi Başlat

Bu klasörü istediğin bir yere koy. Terminal/Command Prompt'u aç:

```bash
cd tus-fighter
npm install
```

Yaklaşık 2-3 dakika bekle.

---

## Adım 3: Supabase Hesabı Aç (Ücretsiz)

1. https://supabase.com adresine git
2. "Start your project" → GitHub ile giriş yap
3. "New Project" → İsim ver (tus-fighter) → Şifre belirle → Region: Europe (Frankfurt) seç
4. Proje oluşana kadar 2 dk bekle

---

## Adım 4: Veritabanını Kur

1. Supabase Dashboard'da sol menüden **SQL Editor**'a tıkla
2. **"New query"** butonuna bas
3. `supabase-schema.sql` dosyasının içindeki tüm SQL'i kopyala ve yapıştır
4. **Run** butonuna bas

---

## Adım 5: API Anahtarlarını Al

1. Supabase sol menü → **Settings** → **API**
2. Şunları kopyala:
   - **Project URL** (https://xxxxx.supabase.co)
   - **anon public** key (uzun bir JWT token)

---

## Adım 6: .env.local Dosyası Oluştur

`tus-fighter` klasöründe `.env.local` adında dosya oluştur (`.example` uzantısız):

```
NEXT_PUBLIC_SUPABASE_URL=https://SENIN_URL.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=senin_anon_key_buraya
```

---

## Adım 7: Uygulamayı Çalıştır

```bash
npm run dev
```

Tarayıcıda http://localhost:3000 adresini aç. 🎉

---

## Adım 8: Vercel'e Deploy Et (Ücretsiz Yayın)

1. Kodu GitHub'a push et:
```bash
git init
git add .
git commit -m "ilk versiyon"
# GitHub'da repo oluştur, sonra:
git remote add origin https://github.com/KULLANICI/tus-fighter.git
git push -u origin main
```

2. https://vercel.com → GitHub ile giriş → "New Project" → repoyu seç
3. Environment Variables bölümüne `.env.local`'deki değerleri ekle
4. Deploy! → Birkaç dakika sonra site yayında

---

## Proje Yapısı

```
src/
  app/
    dashboard/          → Ana sayfa
    qbank/
      olustur/          → Sınav Oluştur sayfası
      onceki/           → Önceki Testler
      ara/              → Arama
      coz/[id]/         → Soru Çözme ekranı ⭐
  components/
    layout/
      Sidebar.tsx       → Sol menü
      Topbar.tsx        → Üst bar
  lib/
    supabase.ts         → Veritabanı bağlantısı
  types/
    index.ts            → TypeScript tipleri
supabase-schema.sql     → Veritabanı tabloları
```

---

## Soru Ekleme

Supabase Dashboard → Table Editor → `sorular` tablosu → Insert row

Veya SQL ile toplu ekle:
```sql
insert into sorular (soru_metni, secenekler, dogru_cevap, aciklama, konu, zorluk, kurs)
values ('Soru metni buraya...', '[{"label":"A","metin":"..."},...]', 'A', 'Açıklama...', 'Konu', 3, 'TUS Temel Bilimler');
```
