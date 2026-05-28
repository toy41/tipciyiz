'use client'
import { Settings } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase' // Oluşturduğumuz bağlantıyı içe aktarıyoruz (yol projene göre değişebilir)

interface TopbarProps {
  title: string
}

export default function Topbar({ title }: TopbarProps) {
  // Kullanıcı adını tutacağımız değişken. Başlangıçta 'Yükleniyor...' yazacak.
  const [userName, setUserName] = useState<string>('Yükleniyor...')

  useEffect(() => {
    // Supabase'den kullanıcıyı çeken fonksiyon
    const fetchUser = async () => {
      try {
        // Şu an oturum açmış kullanıcı var mı kontrol et
        const { data: { session } } = await supabase.auth.getSession()

        if (session && session.user) {
          // Eğer giriş yapmış bir kullanıcı varsa, 'profil' tablosundan adını çek
          const { data, error } = await supabase
            .from('profil')
            .select('ad_soyad')
            .eq('kullanici_id', session.user.id)
            .single()

          if (data && data.ad_soyad) {
            setUserName(data.ad_soyad)
          } else {
            // Profil tablosunda adı yoksa mail adresinin başını göster
            setUserName(session.user.email?.split('@')[0] || 'Kullanıcı')
          }
        } else {
          // Giriş yapılmamışsa (şuan test aşamasında olduğumuz için senin adını varsayılan yapıyoruz)
          setUserName('Misafir') // veya '...'
        }
      } catch (error) {
        console.error("Kullanıcı çekilirken hata oluştu:", error)
        setUserName('Misafir')
      }
    }

    fetchUser()
  }, [])

  // İsmin baş harfini almak için küçük bir yardımcı fonksiyon
  const getInitial = (name: string) => {
    return name.charAt(0).toUpperCase()
  }

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
      <h1 className="text-lg font-bold text-slate-800">{title}</h1>
      <div className="flex items-center gap-3">
        <Settings size={20} className="text-slate-500 cursor-pointer hover:text-slate-700" />
        <span className="text-sm text-slate-500">{userName}</span>
        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
          {getInitial(userName)}
        </div>
      </div>
    </header>
  )
}