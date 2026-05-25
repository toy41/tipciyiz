'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Soru, Test } from '@/types'
import { Flag, ChevronLeft, ChevronRight, List, Clock, CheckCircle, XCircle } from 'lucide-react'

export default function SoruCozPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [test, setTest] = useState<Test | null>(null)
  const [sorular, setSorular] = useState<Soru[]>([])
  const [aktifIndex, setAktifIndex] = useState(0)
  const [secilen, setSecilen] = useState<Record<string, string>>({})
  const [gosterAciklama, setGosterAciklama] = useState<Record<string, boolean>>({})
  const [isaretli, setIsaretli] = useState<Record<string, boolean>>({})
  const [panelAcik, setPanelAcik] = useState(false)
  const [sure, setSure] = useState(0)
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const { data: testData } = await supabase
        .from('testler').select('*').eq('id', id).single()
      if (!testData) return
      setTest(testData)
      setSecilen(testData.cevaplar || {})

      const { data: soruData } = await supabase
        .from('sorular').select('*').in('id', testData.sorular || [])
      if (soruData) {
        // Orijinal sırayı koru
        const sirali = testData.sorular.map((sid: string) =>
          soruData.find((s: Soru) => s.id === sid)
        ).filter(Boolean)
        setSorular(sirali)
      }
      setYukleniyor(false)
    }
    fetchData()
  }, [id])

  // Süre sayacı
  useEffect(() => {
    if (!test || test.mod !== 'sinav') return
    const interval = setInterval(() => setSure(s => s + 1), 1000)
    return () => clearInterval(interval)
  }, [test])

  const aktifSoru = sorular[aktifIndex]

  const cevapSec = async (soruId: string, cevap: string) => {
    const yeniCevaplar = { ...secilen, [soruId]: cevap }
    setSecilen(yeniCevaplar)

    // Öğretmen modunda açıklama göster
    if (test?.mod === 'ogretmen') {
      setGosterAciklama(prev => ({ ...prev, [soruId]: true }))
    }

    // Supabase'e kaydet
    await supabase.from('testler').update({ cevaplar: yeniCevaplar }).eq('id', id)

    // Otomatik ileri git (öğretmen modunda 1.5sn sonra)
    if (test?.mod === 'ogretmen') {
      setTimeout(() => {
        if (aktifIndex < sorular.length - 1) setAktifIndex(aktifIndex + 1)
      }, 1500)
    }
  }

  const testiBitir = async () => {
    if (!test) return
    const dogru = sorular.filter(s => secilen[s.id] === s.dogru_cevap).length
    const skor = (dogru / sorular.length) * 100

    await supabase.from('testler').update({
      durum: 'tamamlandi',
      skor,
      cevaplar: secilen
    }).eq('id', id)

    router.push(`/dashboard/qbank/sonuc/${id}`)
  }

  const formatSure = (s: number) => {
    const dk = Math.floor(s / 60)
    const sn = s % 60
    return `${dk.toString().padStart(2, '0')}:${sn.toString().padStart(2, '0')}`
  }

  const cevapRenk = (soru: Soru, secenek: string) => {
    const secildi = secilen[soru.id] === secenek
    const goster = gosterAciklama[soru.id]

    if (!secildi && !goster) return 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
    if (secildi && !goster) return 'border-teal bg-teal-light text-teal-dark'
    if (goster && secenek === soru.dogru_cevap) return 'border-green-400 bg-green-50 text-green-700'
    if (goster && secildi && secenek !== soru.dogru_cevap) return 'border-red-400 bg-red-50 text-red-700'
    return 'border-slate-200 bg-white text-slate-500'
  }

  if (yukleniyor) return (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <div className="text-center text-slate-400">
        <div className="text-4xl mb-3 animate-spin">⏳</div>
        <div>Sorular yükleniyor...</div>
      </div>
    </div>
  )

  if (!aktifSoru) return (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <div className="text-center text-slate-400">Soru bulunamadı.</div>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">

      {/* Sol Panel - Soru Listesi */}
      {panelAcik && (
        <div className="w-64 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
          <div className="p-3 border-b border-slate-200 flex items-center justify-between">
            <span className="font-semibold text-sm text-slate-700">Sorular</span>
            <button onClick={() => setPanelAcik(false)} className="text-slate-400 hover:text-slate-600">✕</button>
          </div>
          <div className="overflow-y-auto flex-1 p-2">
            <div className="grid grid-cols-5 gap-1">
              {sorular.map((s, i) => {
                const cevaplandi = !!secilen[s.id]
                const dogru = secilen[s.id] === s.dogru_cevap
                const flagged = isaretli[s.id]
                return (
                  <button
                    key={s.id}
                    onClick={() => { setAktifIndex(i); setPanelAcik(false) }}
                    className={`w-9 h-9 rounded-lg text-xs font-bold border-2 transition-colors relative
                      ${i === aktifIndex ? 'border-teal bg-teal text-white' :
                        cevaplandi ? (dogru ? 'border-green-400 bg-green-50 text-green-700' : 'border-red-400 bg-red-50 text-red-700') :
                        'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                  >
                    {i + 1}
                    {flagged && <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full" />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Ana İçerik */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Üst Bar */}
        <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setPanelAcik(!panelAcik)}
              className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-800 border border-slate-200 px-3 py-1.5 rounded-lg">
              <List size={15} /> Sorular
            </button>
            <span className="text-sm text-slate-400">{aktifIndex + 1} / {sorular.length}</span>
          </div>

          <div className="font-bold text-slate-700 text-sm">{test?.isim}</div>

          <div className="flex items-center gap-3">
            {test?.mod === 'sinav' && (
              <div className="flex items-center gap-1 text-sm font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
                <Clock size={14} /> {formatSure(sure)}
              </div>
            )}
            <button onClick={testiBitir}
              className="bg-teal text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-teal-dark transition-colors">
              Testi Bitir
            </button>
          </div>
        </div>

        {/* Soru & Cevaplar */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto p-6">

            {/* Soru Başlık */}
            <div className="flex items-start justify-between mb-4">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Soru {aktifIndex + 1}
                <span className="ml-2 text-teal">• {aktifSoru.konu}</span>
                <span className="ml-2 text-slate-300">• Zorluk: {'★'.repeat(aktifSoru.zorluk)}</span>
              </div>
              <button
                onClick={() => setIsaretli(prev => ({ ...prev, [aktifSoru.id]: !prev[aktifSoru.id] }))}
                className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg border transition-colors
                  ${isaretli[aktifSoru.id] ? 'border-yellow-400 bg-yellow-50 text-yellow-600' : 'border-slate-200 text-slate-400 hover:border-yellow-300'}`}
              >
                <Flag size={12} /> {isaretli[aktifSoru.id] ? 'İşaretlendi' : 'İşaretle'}
              </button>
            </div>

            {/* Soru Metni */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
              <p className="text-slate-800 text-base leading-relaxed">{aktifSoru.soru_metni}</p>
            </div>

            {/* Seçenekler */}
            <div className="space-y-2 mb-4">
              {aktifSoru.secenekler.map(({ label, metin }) => (
                <button
                  key={label}
                  onClick={() => !gosterAciklama[aktifSoru.id] && cevapSec(aktifSoru.id, label)}
                  disabled={!!gosterAciklama[aktifSoru.id]}
                  className={`w-full text-left border-2 rounded-xl px-4 py-3 text-sm transition-all flex items-start gap-3
                    ${cevapRenk(aktifSoru, label)}`}
                >
                  <span className="font-bold flex-shrink-0 w-6">{label}.</span>
                  <span>{metin}</span>
                  {gosterAciklama[aktifSoru.id] && label === aktifSoru.dogru_cevap && (
                    <CheckCircle size={16} className="ml-auto text-green-500 flex-shrink-0 mt-0.5" />
                  )}
                  {gosterAciklama[aktifSoru.id] && secilen[aktifSoru.id] === label && label !== aktifSoru.dogru_cevap && (
                    <XCircle size={16} className="ml-auto text-red-500 flex-shrink-0 mt-0.5" />
                  )}
                </button>
              ))}
            </div>

            {/* Açıklama (Öğretmen Modu) */}
            {gosterAciklama[aktifSoru.id] && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                <div className="font-semibold text-blue-800 text-sm mb-2">📖 Açıklama</div>
                <p className="text-blue-700 text-sm leading-relaxed">{aktifSoru.aciklama}</p>
              </div>
            )}

            {/* Navigasyon */}
            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => setAktifIndex(Math.max(0, aktifIndex - 1))}
                disabled={aktifIndex === 0}
                className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft size={16} /> Önceki
              </button>

              <div className="flex gap-1">
                {sorular.map((_, i) => (
                  <button key={i} onClick={() => setAktifIndex(i)}
                    className={`w-2 h-2 rounded-full transition-colors ${i === aktifIndex ? 'bg-teal' : 'bg-slate-300'}`} />
                ))}
              </div>

              <button
                onClick={() => setAktifIndex(Math.min(sorular.length - 1, aktifIndex + 1))}
                disabled={aktifIndex === sorular.length - 1}
                className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                Sonraki <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
