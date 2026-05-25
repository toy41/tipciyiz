-- TUS Fighter - Supabase Veritabanı Şeması
-- Bu SQL'i Supabase Dashboard > SQL Editor'da çalıştır

-- 1. SORULAR TABLOSU
create table if not exists sorular (
  id uuid default gen_random_uuid() primary key,
  soru_metni text not null,
  secenekler jsonb not null default '[]',  -- [{label: "A", metin: "..."}, ...]
  dogru_cevap text not null,               -- "A", "B", "C", "D", "E"
  aciklama text not null default '',
  konu text not null default '',
  sistem text not null default '',
  zorluk int not null default 3 check (zorluk between 1 and 5),
  kurs text not null default 'TUS Temel Bilimler',
  created_at timestamptz default now()
);

-- 2. TESTLER TABLOSU
create table if not exists testler (
  id uuid default gen_random_uuid() primary key,
  kullanici_id uuid references auth.users(id) on delete cascade,
  isim text not null,
  mod text not null default 'ogretmen' check (mod in ('ogretmen', 'sinav')),
  durum text not null default 'devam' check (durum in ('devam', 'tamamlandi', 'askida')),
  sorular uuid[] not null default '{}',
  cevaplar jsonb not null default '{}',
  skor numeric default 0,
  konu text,
  kurs text,
  created_at timestamptz default now()
);

-- 3. PROFİL TABLOSU
create table if not exists profil (
  id uuid default gen_random_uuid() primary key,
  kullanici_id uuid references auth.users(id) on delete cascade unique,
  ad_soyad text not null default '',
  toplam_dogru int default 0,
  toplam_yanlis int default 0,
  created_at timestamptz default now()
);

-- 4. FLASHCARD'LAR TABLOSU
create table if not exists flashcardlar (
  id uuid default gen_random_uuid() primary key,
  kullanici_id uuid references auth.users(id) on delete cascade,
  on_yuz text not null,
  arka_yuz text not null,
  konu text not null default '',
  zorluk int default 1,
  sonraki_tekrar timestamptz default now(),
  created_at timestamptz default now()
);

-- 5. NOTLAR TABLOSU
create table if not exists notlar (
  id uuid default gen_random_uuid() primary key,
  kullanici_id uuid references auth.users(id) on delete cascade,
  baslik text not null,
  icerik text not null default '',
  soru_id uuid references sorular(id),
  created_at timestamptz default now()
);

-- RLS (Row Level Security) - Her kullanıcı sadece kendi verisini görsün
alter table testler enable row level security;
alter table profil enable row level security;
alter table flashcardlar enable row level security;
alter table notlar enable row level security;

-- Testler politikaları
create policy "Kullanicı testlerini görebilir" on testler
  for select using (auth.uid() = kullanici_id);
create policy "Kullanicı test oluşturabilir" on testler
  for insert with check (auth.uid() = kullanici_id);
create policy "Kullanicı testini güncelleyebilir" on testler
  for update using (auth.uid() = kullanici_id);

-- Sorular herkese açık (okuma)
alter table sorular enable row level security;
create policy "Sorular herkese açık" on sorular
  for select using (true);

-- Örnek soru ekle (test için)
insert into sorular (soru_metni, secenekler, dogru_cevap, aciklama, konu, sistem, zorluk, kurs)
values
(
  'Gram pozitif, katalaz pozitif, koagülaz pozitif bir bakteri izole edilmiştir. Bu bakteri en olasılıkla hangisidir?',
  '[{"label":"A","metin":"Streptococcus aureus"},{"label":"B","metin":"Staphylococcus aureus"},{"label":"C","metin":"Staphylococcus epidermidis"},{"label":"D","metin":"Enterococcus faecalis"},{"label":"E","metin":"Streptococcus pyogenes"}]',
  'B',
  'Staphylococcus aureus gram pozitif, katalaz POZİTİF ve koagülaz POZİTİF bir koktur. Koagülaz pozitiflik S. aureus için ayırt edici özelliktir. S. epidermidis katalaz + ama koagülaz negatiftir. Streptokoklar ise katalaz negatiftir.',
  'Mikrobiyoloji',
  'İnfeksiyon',
  3,
  'TUS Temel Bilimler'
),
(
  'Bir hastada akut miyokard enfarktüsü sonrası 48. saatte troponin I düzeyi hâlâ yüksek seyretmektedir. Bu bulgunun en olası açıklaması nedir?',
  '[{"label":"A","metin":"Laboratuvar hatası"},{"label":"B","metin":"Troponin I yarı ömrü uzundur ve 10-14 gün yüksek kalabilir"},{"label":"C","metin":"Tekrar enfarktüs gelişimi"},{"label":"D","metin":"Perikardit"},{"label":"E","metin":"Pulmoner emboli"}]',
  'B',
  'Troponin I, miyokard hasarında salınan kardiyak spesifik bir proteindir. AMI sonrası 3-12. saatlerde yükselir, 24-48. saatte pik yapar ve 10-14 gün boyunca yüksek kalabilir. Bu uzun kalış süresi, geç başvuran hastalarda tanı koymada oldukça değerlidir.',
  'Kardiyoloji',
  'Kardiyovasküler',
  4,
  'TUS Klinik Bilimler'
);
