import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Yönetim | Güler Yapı Proje',
  robots: { index: false, follow: false },
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-100 text-slate-900">{children}</div>
}
