'use client'
import { Settings } from 'lucide-react'

interface TopbarProps {
  title: string
}

export default function Topbar({ title }: TopbarProps) {
  return (
    <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
      <h1 className="text-lg font-bold text-slate-800">{title}</h1>
      <div className="flex items-center gap-3">
        <Settings size={20} className="text-slate-500 cursor-pointer hover:text-slate-700" />
        <span className="text-sm text-slate-500">Toygar</span>
        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
          T
        </div>
      </div>
    </header>
  )
}
