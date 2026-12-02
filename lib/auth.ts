// Tek kullanıcılı admin girişi: ortam değişkenindeki şifre + imzalı (HMAC) çerez.
import { createHash, createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const COOKIE = 'admin_session'
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 gün

function secret(): string {
  const value = process.env.ADMIN_SESSION_SECRET
  if (!value || value.length < 32) throw new Error('ADMIN_SESSION_SECRET eksik ya da çok kısa')
  return value
}

function sign(value: string): string {
  return createHmac('sha256', secret()).update(value).digest('base64url')
}

function safeEqual(a: string, b: string): boolean {
  // Uzunluk farkı sızmasın diye önce özetle, sonra sabit sürede karşılaştır.
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}

export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected || expected.length < 12) throw new Error('ADMIN_PASSWORD eksik ya da çok kısa')
  return safeEqual(input, expected)
}

export async function createSession(): Promise<void> {
  const expires = String(Date.now() + MAX_AGE_SECONDS * 1000)
  const store = await cookies()
  store.set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/admin',
    maxAge: MAX_AGE_SECONDS,
  })
}

export async function destroySession(): Promise<void> {
  const store = await cookies()
  store.delete({ name: COOKIE, path: '/admin' })
}

export async function isAdmin(): Promise<boolean> {
  const value = (await cookies()).get(COOKIE)?.value
  if (!value) return false
  const [expires, signature] = value.split('.')
  if (!expires || !signature) return false
  if (!safeEqual(signature, sign(expires))) return false
  return Number(expires) > Date.now()
}

/** Her admin sayfası ve her sunucu işlemi başında çağrılır. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect('/admin/giris')
}
