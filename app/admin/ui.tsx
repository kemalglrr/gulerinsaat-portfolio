'use client'

import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { confirmUpload, login, requestUpload } from './actions'

const btn = 'rounded-lg px-4 py-2 font-medium disabled:opacity-50'

export function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className={`${btn} bg-orange-500 text-white hover:bg-orange-600`}>
      {pending ? 'Bekleyin…' : children}
    </button>
  )
}

/** Silme gibi geri alınamaz işlemler için onay soran gönder butonu. */
export function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault()
      }}
      className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      {pending ? 'Siliniyor…' : children}
    </button>
  )
}

/** Yukarı/aşağı (veya sola/sağa) taşıma butonları. Uçtaki öğede ilgili buton pasif. */
export function MoveButtons({
  up,
  down,
  horizontal = false,
}: {
  up?: () => Promise<void>
  down?: () => Promise<void>
  horizontal?: boolean
}) {
  const cls = 'h-9 w-9 rounded-lg border border-slate-300 text-lg leading-none hover:bg-slate-100 disabled:opacity-30'
  return (
    <div className={`flex gap-1 ${horizontal ? 'flex-row' : 'flex-col'}`}>
      <form action={up}>
        <button disabled={!up} className={cls} aria-label="Öne al">
          {horizontal ? '←' : '↑'}
        </button>
      </form>
      <form action={down}>
        <button disabled={!down} className={cls} aria-label="Geriye al">
          {horizontal ? '→' : '↓'}
        </button>
      </form>
    </div>
  )
}

/** Kaydedince "Kaydedildi" bildirimi gösteren form. */
export function ToastForm({
  action,
  success,
  className,
  children,
}: {
  action: (formData: FormData) => Promise<void>
  success: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <form
      className={className}
      action={async (formData) => {
        try {
          await action(formData)
          toast.success(success)
        } catch {
          toast.error('Kaydedilemedi, tekrar dene')
        }
      }}
    >
      {children}
    </form>
  )
}

export function LoginForm() {
  const [state, action] = useActionState(login, undefined)
  return (
    <form action={action} className="space-y-3">
      <input
        type="password"
        name="password"
        required
        autoFocus
        autoComplete="current-password"
        placeholder="Şifre"
        className="w-full rounded-lg border border-slate-300 px-3 py-2"
      />
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <SubmitButton>Giriş</SubmitButton>
    </form>
  )
}

const ACCEPT = 'image/jpeg,image/png,image/webp,video/mp4,video/quicktime'

function putWithProgress(url: string, file: File, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    xhr.setRequestHeader('content-type', file.type)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`R2 ${xhr.status}`)))
    xhr.onerror = () => reject(new Error('Bağlantı hatası'))
    xhr.send(file)
  })
}

/** Dosyalar sırayla, tarayıcıdan doğrudan R2'ye yüklenir; her biri sunucuda doğrulanıp projeye eklenir. */
export function Uploader({ projectId }: { projectId: string }) {
  const router = useRouter()
  const [status, setStatus] = useState<string | null>(null)
  const busy = status !== null

  async function upload(files: FileList) {
    const list = Array.from(files)
    let failed = 0
    for (const [i, file] of list.entries()) {
      const label = `${i + 1}/${list.length} · ${file.name}`
      try {
        setStatus(`${label} hazırlanıyor…`)
        const ticket = await requestUpload(projectId, { contentType: file.type, size: file.size })
        if (!ticket.ok) throw new Error(ticket.error)
        await putWithProgress(ticket.url, file, (pct) => setStatus(`${label} · %${pct}`))
        setStatus(`${label} kontrol ediliyor…`)
        const done = await confirmUpload(projectId, { path: ticket.path, type: ticket.type })
        if (!done.ok) throw new Error(done.error)
      } catch (err) {
        failed++
        toast.error(`${file.name}: ${err instanceof Error ? err.message : 'yüklenemedi'}`)
      }
    }
    setStatus(null)
    if (failed < list.length) toast.success(`${list.length - failed} dosya yüklendi`)
    router.refresh()
  }

  return (
    <div>
      <label
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 p-6 text-center hover:border-orange-400 ${busy ? 'pointer-events-none opacity-60' : ''}`}
      >
        <span className="font-medium">{busy ? status : '+ Fotoğraf / video seç'}</span>
        <span className="mt-1 text-xs text-slate-500">
          {"JPG, PNG, WEBP (25 MB'a kadar) · MP4, MOV (500 MB'a kadar) · birden fazla seçebilirsin"}
        </span>
        <input
          type="file"
          multiple
          accept={ACCEPT}
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            if (e.target.files?.length) upload(e.target.files)
            e.target.value = ''
          }}
        />
      </label>
    </div>
  )
}
