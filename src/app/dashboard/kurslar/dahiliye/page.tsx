'use client'
import Topbar from '@/components/layout/Topbar'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { CheckCircle2, XCircle, ArrowRight, HelpCircle } from 'lucide-react'

// Veritabanındaki soru şablonuna uygun TypeScript tipi
interface Soru {
  id: string
  soru_metni: string
  secenekler: { label: string; metin: string }[]
  dogru_cevap: string
  aciklama: string
  konu: string
  sistem: string
  zorluk: number
}

export default function DahiliyePage() {
  const [sorular, setSorular] = useState<Soru[]>([])
  const [currentSoruIndex, setCurrentSoruIndex] = useState(0)
  const [selectedSecenek, setSelectedSecenek] = useState<string | null>(null)
  const [cevapKontrolEdildi, setCevapKontrolEdildi] = useState(false)
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    const fetchSorular = async () => {
      try {
        // 1. Giriş yapmış kullanıcının ID'sini al
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUserId(session.user.id)
        }

        // 2. Supabase'den sadece 'Dahiliye' kursuna ait soruları çek
        const { data, error } = await supabase
          .from('sorular')
          .select('*')
          .eq('kurs', 'Dahiliye')

        if (data) {
          setSorular(data as Soru[])
        }
      } catch (error) {
        console.error('Sorular yüklenirken hata oluştu:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSorular()
  }, [])

  const handleCevapla = async () => {
    if (!selectedSecenek || cevapKontrolEdildi || !userId) return

    const mevcutSoru = sorular[currentSoruIndex]
    const isDogru = selectedSecenek === mevcutSoru.dogru_cevap

    setCevapKontrolEdildi(true)

    try {
      // Profil tablosundaki mevcut skorları oku
      const { data: profilData } = await supabase
        .from('profil')
        .select('toplam_dogru, toplam_yanlis')
        .eq('kullanici_id', userId)
        .single()

      if (profilData) {
        const yeniDogru = isDogru ? (profilData.toplam_dogru || 0) + 1 : (profilData.toplam_dogru || 0)
        const yeniYanlis = !isDogru ? (profilData.toplam_yanlis || 0) + 1 : (profilData.toplam_yanlis || 0)

        // Veritabanındaki profil istatistiklerini anlık güncelle
        await supabase
          .from('profil')
          .update({
            toplam_dogru: yeniDogru,
            toplam_yanlis: yeniYanlis
          })
          .eq('kullanici_id', userId)
      }
    } catch (error) {
      console.error('İstatistikler güncellenirken veritabanı hatası:', error)
    }
  }

  const sonrakiSoru = () => {
    setSelectedSecenek(null)
    setCevapKontrolEdildi(false)
    setCurrentSoruIndex(prev => prev + 1)
  }

  if (loading) {
    return (
      <>
        <Topbar title="Dahiliye Kursu" />
        <div className="page-content flex items-center justify-center py-20">
          <div className="text-slate-500 font-medium animate-pulse">Sorular yükleniyor...</div>
        </div>
      </>
    )
  }

  if (sorular.length === 0) {
    return (
      <>
        <Topbar title="Dahiliye Kursu" />
        <div className="page-content p-6">
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-2xl mx-auto mt-10">
            <div className="text-5xl mb-4">📝</div>
            <div className="text-lg font-bold text-slate-700 mb-1">Henüz Soru Eklenmemiş</div>
            <div className="text-sm text-slate-400">Dahiliye kategorisinde henüz aktif soru bulunmuyor.</div>
          </div>
        </div>
      </>
    )
  }

  const bittiMi = currentSoruIndex >= sorular.length
  if (bittiMi) {
    return (
      <>
        <Topbar title="Dahiliye Kursu" />
        <div className="page-content p-6">
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-2xl mx-auto mt-10">
            <div className="text-5xl mb-4">🎉</div>
            <div className="text-lg font-bold text-slate-700 mb-1">Tüm Soruları Tamamladın!</div>
            <div className="text-sm text-slate-400 mb-6">Dahiliye kursundaki mevcut tüm soruları başarıyla çözdün.</div>
            <button 
              onClick={() => {
                setCurrentSoruIndex(0)
                setSelectedSecenek(null)
                setCevapKontrolEdildi(false)
              }}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Testi Yeniden Başlat
            </button>
          </div>
        </div>
      </>
    )
  }

  const mevcutSoru = sorular[currentSoruIndex]

  return (
    <>
      <Topbar title={`Dahiliye Kursu — Soru #${currentSoruIndex + 1}`} />
      <div className="page-content p-6 max-w-3xl mx-auto">
        
        {/* Soru Kartı */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm mb-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-md">
              {mevcutSoru.konu} • {mevcutSoru.sistem}
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Zorluk: {mevcutSoru.zorluk}/5
            </span>
          </div>

          <p className="text-base font-semibold text-slate-800 leading-relaxed mb-6 whitespace-pre-wrap">
            {mevcutSoru.soru_metni}
          </p>

          {/* Seçenekler Listesi */}
          <div className="space-y-3">
            {mevcutSoru.secenekler.map((secenek) => {
              const isSelected = selectedSecenek === secenek.label
              const isCorrectAnswer = secenek.label === mevcutSoru.dogru_cevap
              
              let optionStyle = "border-slate-200 hover:bg-slate-50 text-slate-700"
              let badgeStyle = "bg-slate-100 text-slate-600"

              if (isSelected) {
                optionStyle = "border-blue-500 bg-blue-50 text-blue-900"
                badgeStyle = "bg-blue-600 text-white"
              }

              // Cevap kontrol edildiyse şıkları renklendir
              if (cevapKontrolEdildi) {
                if (isCorrectAnswer) {
                  optionStyle = "border-green-500 bg-green-50 text-green-900 font-bold"
                  badgeStyle = "bg-green-600 text-white"
                } else if (isSelected && !isCorrectAnswer) {
                  optionStyle = "border-red-500 bg-red-50 text-red-900"
                  badgeStyle = "bg-red-600 text-white"
                } else {
                  optionStyle = "border-slate-100 opacity-50 text-slate-400 pointer-events-none"
                  badgeStyle = "bg-slate-100 text-slate-400"
                }
              }

              return (
                <button
                  key={secenek.label}
                  disabled={cevapKontrolEdildi}
                  onClick={() => setSelectedSecenek(secenek.label)}
                  className={`w-full flex items-start gap-4 p-4 border rounded-xl text-left font-medium text-sm transition-all outline-none ${optionStyle}`}
                >
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5 ${badgeStyle}`}>
                    {secenek.label}
                  </span>
                  <span className="leading-relaxed">{secenek.metin}</span>
                </button>
              )
            })}
          </div>

          {/* Alt Aksiyon Butonları */}
          <div className="mt-6 flex justify-end pt-4 border-t border-slate-100">
            {!cevapKontrolEdildi ? (
              <button
                onClick={handleCevapla}
                disabled={!selectedSecenek}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                <HelpCircle size={16} />
                Cevabı Kontrol Et
              </button>
            ) : (
              <button
                onClick={sonrakiSoru}
                className="bg-slate-800 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-slate-900 transition-colors flex items-center gap-2"
              >
                {currentSoruIndex + 1 < sorular.length ? 'Sonraki Soru' : 'Testi Bitir'}
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Açıklama Kartı (Sadece cevap verildikten sonra açılır) */}
        {cevapKontrolEdildi && (
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 shadow-inner transition-all">
            <div className="flex items-center gap-2 mb-3">
              {selectedSecenek === mevcutSoru.dogru_cevap ? (
                <div className="flex items-center gap-1.5 text-green-700 font-bold text-sm">
                  <CheckCircle2 size={18} className="text-green-600" />
                  Doğru Cevap!
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-red-700 font-bold text-sm">
                  <XCircle size={18} className="text-red-600" />
                  Yanlış Cevap. Doğru Şık: {mevcutSoru.dogru_cevap}
                </div>
              )}
            </div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Soru Açıklaması</div>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
              {mevcutSoru.aciklama}
            </p>
          </div>
        )}

      </div>
    </>
  )
}