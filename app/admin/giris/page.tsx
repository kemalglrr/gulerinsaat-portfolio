import { redirect } from 'next/navigation'
import { isAdmin } from '@/lib/auth'
import { LoginForm } from '../ui'

export default async function LoginPage() {
  if (await isAdmin()) redirect('/admin')
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow">
        <h1 className="mb-4 text-xl font-bold text-navy">Yönetim Paneli</h1>
        <LoginForm />
      </div>
    </main>
  )
}
