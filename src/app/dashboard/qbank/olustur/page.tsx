'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Topbar from '@/components/layout/Topbar'
import { supabase } from '@/lib/supabase'

const KURSLAR = ['TUS Temel Bilimler', 'TUS Klinik Bilimler', 'YDUS']

export default function SinavOlusturPage() {
  const router = useRouter()
  const [mod, setMod] = useState<'ogretmen' | 'sinav'>('ogretmen')
  const [zamanli, setZamanli] = useState(false)
  const [isim, setIsim] = useState(`Custom Quiz ${new Date().toLocaleString('tr-TR')}`)
  const [tip, setTip] = useState('standart')
  const [kurs, setKurs] = useState('TUS Temel Bilimler')
  const [soruTipi, setSoruTipi] = useState('kullanilmayan')
  const [zorluk, setZorluk] = useState([1, 2, 3, 4, 5])
  const [soruSayisi, setSoruSayisi] = useState(10)
  const [yukleniyor, setYukleniyor] = useState(false)

  const toggleZorluk = (d: number) => {
    setZorluk(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])
  }

  const testOlustur = async () => {
    setYukleniyor(true)
    try {
      // Supabase'den sorular çek
      let query = supabase.from('sorular').select('id').eq('kurs', kurs).in('zorluk', zorluk)
      if (soruTipi === 'kullanilmayan') {
        // Kullanılmayan soruları getir - basit versiyon
      }
      const { data: sorularData, error } = await query.limit(soruSayisi)
      if (error) throw error

      const soruIds = (sorularData || []).map((s: { id: string }) => s.id)

      // Test oluştur
      const { data: test, error: testError } = await supabase.from('testler').insert({
        isim,
        mod,
        durum: 'devam',
        sorular: soruIds,
        cevaplar: {},
        skor: 0,
        kurs,
      }).select().single()

      if (testError) throw testError
      router.push(`/dashboard/qbank/coz/${test.id}`)
    } catch (err) {
      console.error(err)
      alert('Test oluşturulurken hata oluştu.')
    } finally {
      setYukleniyor(false)
    }
  }

  return (
    <>
      <Topbar title="Sınav Oluştur" />
      <div className="page-content max-w-3xl">

        {/* Test Modu */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Test Modu</p>
          <p className="text-xs text-slate-400 mb-4">Tercih ettiğiniz test deneyimini seçin.</p>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <button
              onClick={() => setMod('ogretmen')}
              className={`border-2 rounded-xl p-3 flex items-center gap-3 transition-all
                ${mod === 'ogretmen' ? 'border-teal bg-teal-light' : 'border-slate-200 bg-white'}`}
            >
              <div className="w-9 h-9 bg-teal-light rounded-lg flex items-center justify-center text-lg">👨‍🏫</div>
              <div className="text-left">
                <div className={`text-sm font-semibold ${mod === 'ogretmen' ? 'text-teal-dark' : 'text-slate-700'}`}>Öğretmen Modu</div>
                <div className="text-xs text-slate-400">Öğrenerek ilerleyin</div>
              </div>
            </button>
            <button
              onClick={() => setMod('sinav')}
              className={`border-2 rounded-xl p-3 flex items-center gap-3 transition-all
                ${mod === 'sinav' ? 'border-teal bg-teal-light' : 'border-slate-200 bg-white'}`}
            >
              <div className="w-9 h-9 bg-teal-light rounded-lg flex items-center justify-center text-lg">🎓</div>
              <div className="text-left">
                <div className={`text-sm font-semibold ${mod === 'sinav' ? 'text-teal-dark' : 'text-slate-700'}`}>Sınav Modu</div>
                <div className="text-xs text-slate-400">Gerçek sınav simüle edin</div>
              </div>
            </button>
          </div>
          <div className="flex items-center justify-between border border-slate-200 rounded-xl p-3">
            <div>
              <div className="text-sm font-semibold text-slate-700">⏱ Zamanlı Mod</div>
              <div className="text-xs text-slate-400">Sınavınıza zaman baskısı ekleyin.</div>
            </div>
            <button
              onClick={() => setZamanli(!zamanli)}
              className={`w-11 h-6 rounded-full transition-colors relative ${zamanli ? 'bg-teal' : 'bg-slate-300'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${zamanli ? 'left-5' : 'left-0.5'}`} />
            </button>
          </div>
        </div>

        {/* Sınav Türü */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Sınav Türü</p>
          <div className="relative border border-slate-200 rounded-xl mb-4">
            <label className="absolute -top-2 left-3 bg-white px-1 text-xs text-teal font-semibold">SINAV ADINI DÜZENLE</label>
            <input
              value={isim}
              onChange={e => setIsim(e.target.value)}
              className="w-full px-3 py-3 rounded-xl text-sm text-slate-700 outline-none"
            />
          </div>
          <div className="flex gap-2">
            {['standart', 'gelenek', 'yapayZeka'].map(t => (
              <button
                key={t}
                onClick={() => setTip(t)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors
                  ${tip === t ? 'bg-teal text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                {t === 'standart' ? 'Standart' : t === 'gelenek' ? 'Gelenek' : 'Yapay Zeka İstemi'}
              </button>
            ))}
          </div>
        </div>

        {/* Kurs Seçimi */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
          <div className="flex gap-5 border-b border-slate-200 mb-4">
            {['Kurslar', 'QBank', 'Konular', 'Sistemler'].map(tab => (
              <button key={tab} className={`pb-2 text-sm font-medium border-b-2 -mb-px transition-colors
                ${tab === 'Kurslar' ? 'border-teal text-teal' : 'border-transparent text-slate-400'}`}>
                {tab}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {KURSLAR.map(k => (
              <label key={k} className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => setKurs(k)}
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors
                    ${kurs === k ? 'border-teal bg-teal' : 'border-slate-300'}`}>
                  {kurs === k && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <span className="text-sm text-slate-700">{k}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Soru Tipleri & Zorluk */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
          <div className="flex justify-between gap-8">
            <div className="flex-1">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Soru Tipleri</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: 'isaretli', label: 'İşaretli Sorular' },
                  { val: 'atlanan', label: 'Atlanan Sorular' },
                  { val: 'kullanilmayan', label: 'Kullanılmayan Sorular' },
                  { val: 'dogru', label: 'Doğru Sorular' },
                  { val: 'yanlis', label: 'Yanlış Sorular' },
                  { val: 'tum', label: 'Tüm' },
                ].map(item => (
                  <label key={item.val} className="flex items-center gap-2 cursor-pointer">
                    <div onClick={() => setSoruTipi(item.val)}
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors
                        ${soruTipi === item.val ? 'border-teal bg-teal' : 'border-slate-300'}`}>
                      {soruTipi === item.val && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <span className="text-sm text-slate-700">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Zorluk</p>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map(d => (
                  <button
                    key={d}
                    onClick={() => toggleZorluk(d)}
                    className={`w-9 h-9 rounded-lg font-bold text-sm transition-colors
                      ${zorluk.includes(d) ? 'bg-teal text-white' : 'bg-slate-100 text-slate-500'}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Soru Sayısı & Oluştur */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 text-sm text-teal-700 flex items-center gap-2 mb-4">
            ℹ️ 40'tan fazla soru seçemezsiniz.
          </div>
          <div className="flex items-center gap-4 mb-4">
            <span className="text-sm text-slate-500">Oluştur</span>
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold text-slate-800">{soruSayisi}</span>
              <div className="flex flex-col">
                <button onClick={() => setSoruSayisi(Math.min(40, soruSayisi + 1))} className="w-6 h-5 border border-slate-200 text-xs flex items-center justify-center hover:bg-slate-50 rounded-t">▲</button>
                <button onClick={() => setSoruSayisi(Math.max(1, soruSayisi - 1))} className="w-6 h-5 border border-slate-200 border-t-0 text-xs flex items-center justify-center hover:bg-slate-50 rounded-b">▼</button>
              </div>
            </div>
            <span className="text-sm text-slate-500">Sorular</span>
          </div>
          <button
            onClick={testOlustur}
            disabled={yukleniyor}
            className="bg-teal text-white px-8 py-2.5 rounded-lg font-semibold text-sm hover:bg-teal-dark transition-colors disabled:opacity-60"
          >
            {yukleniyor ? 'Oluşturuluyor...' : 'Test Oluştur'}
          </button>
        </div>
      </div>
    </>
  )
}
