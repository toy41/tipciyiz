'use client'
import Topbar from '@/components/layout/Topbar'
import { Percent, BarChart2, Calendar, Timer } from 'lucide-react'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function DashboardPage() {
  // Veritabanından çekeceğimiz değerleri tutacak stateler
  const [dogruSayisi, setDogruSayisi] = useState(0)
  const [cozulenSoruSayisi, setCozulenSoruSayisi] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchIstatistikler = async () => {
      try {
        // Şu an giriş yapmış kullanıcıyı bul
        const { data: { session } } = await supabase.auth.getSession()

        if (session?.user) {
          // Giriş yapan kullanıcının profil tablosundaki istatistiklerini çek
          const { data, error } = await supabase
            .from('profil')
            .select('toplam_dogru, toplam_yanlis')
            .eq('kullanici_id', session.user.id)
            .single()

          if (data) {
            setDogruSayisi(data.toplam_dogru || 0)
            setCozulenSoruSayisi((data.toplam_dogru || 0) + (data.toplam_yanlis || 0))
          }
        }
      } catch (error) {
        console.error("İstatistikler çekilirken hata:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchIstatistikler()
  }, [])

  // Gerçek zamanlı tarih göstermek için
  const bugun = new Date().toLocaleDateString('tr-TR', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  })

  // Yüzde hesaplama (Bölme hatasını önlemek için kontrol)
  const dogruYuzdesi = cozulenSoruSayisi > 0 
    ? ((dogruSayisi / cozulenSoruSayisi) * 100).toFixed(1) 
    : "0.0"

  return (
    <>
      <Topbar title="Dashboard" />
      <div className="page-content">

        {/* Stat kartları */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
              <Percent size={22} className="text-yellow-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {loading ? '...' : `${dogruYuzdesi}%`}
              </div>
              <div className="text-sm text-slate-500">Doğru Oranı</div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <BarChart2 size={22} className="text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">
                {loading ? '...' : cozulenSoruSayisi}
              </div>
              <div className="text-sm text-slate-500">Toplam Çözülen Soru</div>
            </div>
          </div>
        </div>

        {/* Alt grid */}
        <div className="grid grid-cols-[1fr_300px] gap-4">
          {/* Çalışma Planı */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar size={18} className="text-blue-600" />
                </div>
                <div>
                  <div className="font-bold text-slate-800 text-sm">Çalışma Planı</div>
                  <div className="text-xs text-slate-400">Bugün, {bugun}</div>
                </div>
              </div>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1 hover:bg-blue-700 transition-colors">
                Planı Gör →
              </button>
            </div>
            <div className="flex gap-2 mb-4">
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2">
                Yaklaşan <span className="bg-blue-700 text-white text-xs px-2 py-0.5 rounded-full">0</span>
              </button>
              <button className="bg-white border border-slate-200 text-slate-500 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2">
                Gecikmiş <span className="bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full">0</span>
              </button>
            </div>
            <div className="text-center py-8">
              <div className="text-5xl mb-3">📅</div>
              <div className="font-semibold text-slate-700 mb-1">Hepsi tamam!</div>
              <div className="text-sm text-slate-400 mb-4">Mola ver veya sonraki haftanın görevlerini yükle.</div>
              <button className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                Daha Fazla Görev Yükle
              </button>
            </div>
          </div>

          {/* Çalışma İlerlemesi */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 text-center">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
                <Timer size={18} className="text-green-600" />
              </div>
              <div className="font-bold text-slate-800 text-sm">Çalışma İlerlemesi</div>
            </div>
            <div className="text-sm text-slate-500 mb-2">0 / 0 gün (0 kalan)</div>
            <div className="relative w-36 h-36 mx-auto my-4">
              <svg viewBox="0 0 120 120" className="-rotate-90 w-full h-full">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                <circle cx="60" cy="60" r="50" fill="none" stroke="#2563eb" strokeWidth="12"
                  strokeDasharray="0 314" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-800">0%</span>
                <span className="text-xs text-slate-400">Tamamlandı</span>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4 text-xs text-slate-500 flex-wrap">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>Tamamlanan <strong className="text-slate-700">0</strong></span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span>Gecikmiş <strong className="text-slate-700">0</strong></span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span>Eksik <strong className="text-slate-700">0</strong></span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
} 