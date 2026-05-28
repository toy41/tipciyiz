import Topbar from '@/components/layout/Topbar'

export default function PlaceholderPage() {
  return (
    <>
      <Topbar title="Sayfa Başlığı Buraya" />
      <div className="page-content p-6">
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-2xl mx-auto mt-10 shadow-sm">
          <div className="text-6xl mb-4">🚧</div>
          <div className="text-xl font-bold text-slate-800 mb-2">Bu Modül Yapım Aşamasında</div>
          <div className="text-sm text-slate-500">
            Arka plan bağlantıları ve arayüz tasarımları şu an kodlanıyor. Çok yakında aktif olacak!
          </div>
        </div>
      </div>
    </>
  )
}