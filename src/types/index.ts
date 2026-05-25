export interface Soru {
  id: string
  soru_metni: string
  secenekler: { label: string; metin: string }[]
  dogru_cevap: string
  aciklama: string
  konu: string
  sistem: string
  zorluk: number
  kurs: string
}

export interface Test {
  id: string
  kullanici_id: string
  isim: string
  mod: 'ogretmen' | 'sinav'
  durum: 'devam' | 'tamamlandi' | 'askida'
  sorular: string[]
  cevaplar: Record<string, string>
  skor: number
  created_at: string
  konu?: string
}

export interface TestOlusturForm {
  mod: 'ogretmen' | 'sinav'
  zamanliMod: boolean
  isim: string
  tip: 'standart' | 'gelenek' | 'yapayZeka'
  kurs: string
  soruTipleri: string[]
  zorluk: number[]
  soruSayisi: number
}
