import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      sorular: {
        Row: {
          id: string
          soru_metni: string
          secenekler: { label: string; metin: string }[]
          dogru_cevap: string
          aciklama: string
          konu: string
          sistem: string
          zorluk: number
          kurs: string
          created_at: string
        }
      }
      testler: {
        Row: {
          id: string
          kullanici_id: string
          isim: string
          mod: 'ogretmen' | 'sinav'
          durum: 'devam' | 'tamamlandi' | 'askida'
          sorular: string[]
          cevaplar: Record<string, string>
          skor: number
          created_at: string
        }
      }
      profil: {
        Row: {
          id: string
          kullanici_id: string
          ad_soyad: string
          toplam_dogru: number
          toplam_yanlis: number
          created_at: string
        }
      }
    }
  }
}
