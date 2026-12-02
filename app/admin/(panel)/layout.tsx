import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { logout } from '../actions'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  return (
    <>
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/admin" className="font-bold">
            Güler Yapı · Yönetim
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <a href="/" target="_blank" className="underline-offset-4 hover:underline">
              Siteyi aç ↗
            </a>
            <form action={logout}>
              <button className="rounded bg-white/10 px-3 py-1.5 hover:bg-white/20">Çıkış</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>
    </>
  )
}
