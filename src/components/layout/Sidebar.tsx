'use client'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home, BookOpen, Database, ClipboardList, BarChart2,
  BookMarked, Zap, User, Gift, LogOut, ChevronDown, ChevronUp, Search
} from 'lucide-react'

const menuItems = [
  { label: 'Hoş Geldiniz', icon: Home, href: '/dashboard' },
  {
    label: 'Kurslar', icon: BookOpen,
    children: [
      { label: 'Dahiliye', href: '/dashboard/kurslar/dahiliye' },
      { label: 'Cerrahi', href: '/dashboard/kurslar/cerrahi' },
      { label: 'Pediatri', href: '/dashboard/kurslar/pediatri' },
      { label: 'Kadın Hastalıkları', href: '/dashboard/kurslar/kadin' },
    ]
  },
  {
    label: 'Qbanks', icon: Database,
    children: [
      { label: 'Önceki Test', href: '/dashboard/qbank/onceki' },
      { label: 'Sınav Oluştur', href: '/dashboard/qbank/olustur' },
      { label: 'Aramak', href: '/dashboard/qbank/ara' },
    ]
  },
  {
    label: 'Öz Değerlendirmeler', icon: ClipboardList,
    children: [
      { label: 'Deneme Sınavları', href: '/dashboard/ozd/deneme' },
      { label: 'Konu Testi', href: '/dashboard/ozd/konu' },
    ]
  },
  {
    label: 'Performans', icon: BarChart2,
    children: [
      { label: 'Genel Analiz', href: '/dashboard/performans' },
      { label: 'Konu Bazlı', href: '/dashboard/performans/konu' },
    ]
  },
  {
    label: 'Notlar ve Çalışma', icon: BookMarked,
    children: [
      { label: 'Notlarım', href: '/dashboard/notlar' },
      { label: 'Yanlışlarım', href: '/dashboard/notlar/yanlislar' },
    ]
  },
  {
    label: 'Bilgi Kartları', icon: Zap,
    children: [
      { label: 'Kart Setleri', href: '/dashboard/flashcard' },
      { label: 'Tekrar Zamanı', href: '/dashboard/flashcard/tekrar' },
    ]
  },
  {
    label: 'Hesap', icon: User,
    children: [
      { label: 'Profilim', href: '/dashboard/hesap/profil' },
      { label: 'Abonelik', href: '/dashboard/hesap/abonelik' },
    ]
  },
  { label: 'Arkadaş Davet Et', icon: Gift, href: '/dashboard/davet' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

const handleLogout = async () => {
  await supabase.auth.signOut()
  router.push('/login') // Çıkış yapınca login ekranına at
}
  // Sayfa ilk yüklendiğinde, mevcut URL'yi (pathname) içeren menüyü bul ve onu açık başlat
const [openMenus, setOpenMenus] = useState<string[]>(() => {
  const activeMenu = menuItems.find(item => 
    item.children?.some(child => pathname === child.href)
  )
  return activeMenu ? [activeMenu.label] : []
})

  const toggleMenu = (label: string) => {
    setOpenMenus(prev =>
      prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]
    )
  }

  return (
    <aside className="w-[250px] bg-sidebar flex flex-col flex-shrink-0 overflow-y-auto h-full">
      <div className="p-4 border-b border-[#2a3a52] flex items-center gap-2">
        <span className="bg-amber-400 text-black font-black text-sm px-3 py-1 rounded-md tracking-wider">TUS</span>
        <span className="text-white font-bold text-base">Fighter</span>
      </div>

      <nav className="flex-1 p-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isOpen = openMenus.includes(item.label)
          const isActive = item.href ? pathname === item.href : false

          if (!item.children) {
            return (
              <Link key={item.label} href={item.href!}>
                <div className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm cursor-pointer mb-0.5 transition-colors
                  ${isActive ? 'bg-sidebar-active text-white' : 'text-slate-300 hover:bg-sidebar-hover'}`}>
                  <Icon size={16} />
                  {item.label}
                </div>
              </Link>
            )
          }

          return (
            <div key={item.label}>
              <div
                onClick={() => toggleMenu(item.label)}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-sidebar-hover cursor-pointer mb-0.5 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Icon size={16} />
                  {item.label}
                </div>
                {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </div>
              {isOpen && (
                <div className="pl-7 mb-1">
                  {item.children.map(child => (
                    <Link key={child.label} href={child.href}>
                      <div className={`px-3 py-2 rounded-lg text-xs cursor-pointer mb-0.5 transition-colors
                        ${pathname === child.href
                          ? 'bg-sidebar-active text-white'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-sidebar-hover'}`}>
                        {child.label}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      <div className="p-2 border-t border-[#2a3a52]">
        <div
        onClick={handleLogout}
        className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-sidebar-hover cursor-pointer transition-colors">
          <LogOut size={16} />
          Çıkış Yap
        </div>
      </div>
    </aside>
  )
}
