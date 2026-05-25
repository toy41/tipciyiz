'use client'
import { useEffect, useState } from 'react'
import Topbar from '@/components/layout/Topbar'
import { supabase } from '@/lib/supabase'
import { Test } from '@/types'
import Link from 'next/link'
import { Play, FileText, BarChart2, Trash2, Edit2 } from 'lucide-react'

export default function OncekiTestlerPage() {
  const [testler, setTestler] = useState<Test[]>([])
  const [durum, setDurum] = useState('Tüm')
  const [arama, setArama] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    const fetchTestler = async () => {
      let query = supabase.from('testler').select('*').order('created_at', { ascending: false })
      if (durum !== 'Tüm') query = query.eq('durum', durum)
      const { data } = await query
      setTestler(data || [])
      setYukleniyor(false)
    }
    fetchTestler()
  }, [durum])

  const filtrelenmis = testler.filter(t =>
    t.isim.toLowerCase().includes(arama.toLowerCase())
  )

  const durumRenk = (d: string) => {
    if (d === 'tamamlandi') return 'bg-green-100 text-green-700'
    if (d === 'askida') return 'bg-yellow-100 text-yellow-700'
    return 'bg-slate-100 text-slate-600'
  }

  const durumTr = (d: string) => {
    if (d === 'tamamlandi') return 'tamamlanmış'
    if (d === 'askida') return 'askıya alınmış'
    return d
  }

  return (
    <>
      <Topbar title="Önceki Testler" />
      <div className="page-content">
        {/* Filtreler */}
        <div className="flex gap-4 items-center mb-4 flex-wrap">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-400">Durum</label>
            <select
              value={durum}
              onChange={e => setDurum(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 bg-white"
            >
              {['Tüm', 'tamamlandi', 'askida', 'devam'].map(d => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-400">Aramak</label>
            <input
              value={arama}
              onChange={e => setArama(e.target.value)}
              placeholder="Arama testleri..."
              className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-700 w-48"
            />
          </div>
        </div>

        {/* Tablo */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
          <table className="w-full">
            <thead className="bg-teal">
              <tr>
                {['İsim', 'Göl', 'Tarih', 'Mod', 'Durum', 'Konular', 'Sorular', 'Eylemler'].map(h => (
                  <th key={h} className="text-white text-xs font-semibold px-3 py-3 text-left whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={8} className="text-center py-8 text-slate-400">Yükleniyor...</td></tr>
              ) : filtrelenmis.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8 text-slate-400">Henüz test yok.</td></tr>
              ) : filtrelenmis.map(test => (
                <tr key={test.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-3">
                    <div className="font-semibold text-sm text-slate-800">{test.isim}</div>
                    <div className="flex gap-1 mt-1">
                      <button className="text-slate-400 hover:text-slate-600"><Edit2 size={12} /></button>
                      <button className="text-red-400 hover:text-red-600"><Trash2 size={12} /></button>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-sm text-slate-600">{test.skor.toFixed(2)}%</td>
                  <td className="px-3 py-3 text-sm text-slate-600 whitespace-nowrap">
                    {new Date(test.created_at).toLocaleDateString('tr-TR')}
                  </td>
                  <td className="px-3 py-3">
                    <span className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-md">
                      {test.mod === 'ogretmen' ? 'özel öğretmen' : 'sınav'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`text-xs px-2 py-1 rounded-md ${durumRenk(test.durum)}`}>
                      {durumTr(test.durum)}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-sm text-slate-600">{test.konu || 'Çoklu'}</td>
                  <td className="px-3 py-3 text-sm text-slate-600">{test.sorular?.length || 0}</td>
                  <td className="px-3 py-3">
                    <div className="flex gap-1">
                      {test.durum === 'askida' && (
                        <Link href={`/dashboard/qbank/coz/${test.id}`}>
                          <button className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center hover:bg-orange-200" title="Sürdür">
                            <Play size={12} />
                          </button>
                        </Link>
                      )}
                      <Link href={`/dashboard/qbank/sonuc/${test.id}`}>
                        <button className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center hover:bg-blue-200" title="Sonuçlar">
                          <FileText size={12} />
                        </button>
                      </Link>
                      <Link href={`/dashboard/qbank/analiz/${test.id}`}>
                        <button className="w-7 h-7 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-200" title="Test Analizi">
                          <BarChart2 size={12} />
                        </button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
