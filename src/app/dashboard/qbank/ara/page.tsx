'use client'
import { useState } from 'react'
import Topbar from '@/components/layout/Topbar'
import { supabase } from '@/lib/supabase'
import { Soru } from '@/types'
import { Search } from 'lucide-react'

const KURSLAR = ['TUS Temel Bilimler', 'TUS Klinik Bilimler', 'YDUS']

export default function AramaPage() {
  const [sorgu, setSorgu] = useState('')
  const [kurs, setKurs] = useState('TUS Temel Bilimler')
  const [sonuclar, setSonuclar] = useState<Soru[]>([])
  const [arandi, setArandi] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(false)

  const ara = async () => {
    if (!sorgu.trim()) return
    setYukleniyor(true)
    setArandi(true)
    const { data } = await supabase
      .from('sorular')
      .select('*')
      .eq('kurs', kurs)
      .ilike('soru_metni', `%${sorgu}%`)
      .limit(200)
    setSonuclar(data || [])
    setYukleniyor(false)
  }

  return (
    <>
      <Topbar title="Aramak" />
      <div className="page-content max-w-3xl">
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
          <div className="flex gap-3 items-end flex-wrap">
            <div className="flex-1 min-w-48">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                Soru Kimliğini veya Anahtar Kelimeleri Girin
              </label>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={sorgu}
                  onChange={e => setSorgu(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && ara()}
                  placeholder="Arama yapmak için yazın..."
                  className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none focus:border-teal text-slate-700"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Kurs</label>
              <select
                value={kurs}
                onChange={e => setKurs(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 bg-white"
              >
                {KURSLAR.map(k => <option key={k}>{k}</option>)}
              </select>
            </div>
            <button onClick={ara}
              className="bg-teal text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-teal-dark transition-colors">
              <Search size={15} /> Aramak
            </button>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800 mb-4">
          <strong>Not:</strong>
          <ol className="list-decimal pl-5 mt-2 space-y-1.5">
            <li>Arama en fazla 200 soru üretebilir. Daha fazla soru üretmek için lütfen arama kriterlerinizi iyileştirin.</li>
            <li>Arama özelliğiyle görüntülenen soruların doğru cevapları gösterilecektir. Bu soruları cevapsız olarak çözmek için "Kimlikleri Kopyala" düğmesini kullanarak soru kimliklerini kopyalayın ve bunları kullanarak özel bir sınav oluşturun.</li>
          </ol>
        </div>

        {!arandi && (
          <div className="text-center py-16 text-slate-400">
            <Search size={48} className="mx-auto mb-3 opacity-30" />
            <div>Aramak için yukarıya yazın ve Aramak'a tıklayın.</div>
          </div>
        )}

        {yukleniyor && (
          <div className="text-center py-12 text-slate-400">Aranıyor...</div>
        )}

        {arandi && !yukleniyor && sonuclar.length === 0 && (
          <div className="text-center py-12 text-slate-400">Sonuç bulunamadı.</div>
        )}

        {sonuclar.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">{sonuclar.length} soru bulundu</span>
              <button
                onClick={() => {
                  const ids = sonuclar.map(s => s.id).join(', ')
                  navigator.clipboard.writeText(ids)
                  alert('Kimlikler kopyalandı!')
                }}
                className="text-sm text-teal hover:text-teal-dark font-semibold"
              >
                Kimlikleri Kopyala
              </button>
            </div>
            {sonuclar.map((soru, i) => (
              <div key={soru.id} className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex items-start gap-3">
                  <span className="text-xs font-bold text-slate-400 mt-0.5 flex-shrink-0">#{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700 mb-3">{soru.soru_metni}</p>
                    <div className="space-y-1">
                      {soru.secenekler.map(({ label, metin }) => (
                        <div key={label} className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-2
                          ${label === soru.dogru_cevap ? 'bg-green-50 text-green-700 font-semibold' : 'text-slate-500'}`}>
                          <span className="font-bold">{label}.</span> {metin}
                          {label === soru.dogru_cevap && <span className="ml-auto">✓</span>}
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-2">
                      <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded">{soru.konu}</span>
                      <span className="text-xs bg-teal-light text-teal-dark px-2 py-0.5 rounded">{'★'.repeat(soru.zorluk)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
