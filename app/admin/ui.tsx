'use client'

import { useActionState, useRef, useState } from 'react'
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
      className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      {pending ? 'Siliniyor…' : children}
    </button>
  )
}

type SortItem = { id: string; node: React.ReactNode }

/**
 * Sıralanabilir liste/ızgara. Sıra ekranda anında değişir (tutamaktan sürükle, sıra numarası yaz
 * ya da oklarla), sunucuya arka planda tek seferde kaydedilir.
 */
export function Sortable({
  items,
  onSave,
  grid = false,
}: {
  items: SortItem[]
  onSave: (ids: string[]) => Promise<void>
  grid?: boolean
}) {
  const serverIds = items.map((i) => i.id)
  const [order, setOrder] = useState(serverIds)
  const [base, setBase] = useState(serverIds)
  const [dragging, setDragging] = useState<string | null>(null)
  const [armed, setArmed] = useState<string | null>(null)
  const [saving, setSaving] = useState<'idle' | 'pending' | 'saved'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sunucudan gelen liste değiştiyse (ekleme/silme) yerel sırayı sıfırla; sadece sıra değiştiyse dokunma.
  if (serverIds.join() !== base.join()) {
    setBase(serverIds)
    const same = serverIds.length === order.length && serverIds.every((id) => order.includes(id))
    if (!same) setOrder(serverIds)
  }

  const nodes = new Map(items.map((i) => [i.id, i.node]))

  function scheduleSave(next: string[]) {
    setSaving('pending')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      try {
        await onSave(next)
        setSaving('saved')
      } catch (err) {
        setSaving('idle')
        toast.error(err instanceof Error ? err.message : 'Sıra kaydedilemedi')
      }
    }, 700)
  }

  function moveTo(id: string, index: number, save = true) {
    setOrder((prev) => {
      const from = prev.indexOf(id)
      const to = Math.max(0, Math.min(prev.length - 1, index))
      if (from === to) return prev
      const next = [...prev]
      next.splice(from, 1)
      next.splice(to, 0, id)
      if (save) scheduleSave(next)
      return next
    })
  }

  const arrow = 'h-8 w-8 rounded-md border border-slate-300 leading-none hover:bg-slate-100 disabled:opacity-30'

  return (
    <div>
      <p className="mb-2 h-4 text-xs text-slate-500">
        {saving === 'pending' ? 'Sıra kaydediliyor…' : saving === 'saved' ? 'Sıra kaydedildi ✓' : ''}
      </p>
      <ul className={grid ? 'grid grid-cols-2 gap-3 sm:grid-cols-3' : 'divide-y divide-slate-200'}>
        {order.map((id, i) => (
          <li
            key={id}
            draggable={armed === id}
            onDragStart={(e) => {
              setDragging(id)
              e.dataTransfer.effectAllowed = 'move'
            }}
            onDragOver={(e) => {
              if (!dragging) return
              e.preventDefault()
              if (dragging !== id) moveTo(dragging, i, false)
            }}
            onDragEnd={() => {
              setDragging(null)
              setArmed(null)
              if (order.join() !== serverIds.join()) scheduleSave(order)
            }}
            className={`${grid ? 'overflow-hidden rounded-lg border border-slate-200 bg-white' : 'flex items-center gap-3 bg-white p-3'} ${dragging === id ? 'opacity-40' : ''}`}
          >
            {grid && nodes.get(id)}
            <div className={`flex items-center gap-1 ${grid ? 'border-t border-slate-100 p-2' : ''}`}>
              <span
                title="Sürükle"
                onPointerDown={() => setArmed(id)}
                onPointerUp={() => setArmed(null)}
                className="cursor-grab select-none px-1 text-xl leading-none text-slate-400 hover:text-slate-700 active:cursor-grabbing"
              >
                ⠿
              </span>
              <button type="button" disabled={i === 0} onClick={() => moveTo(id, i - 1)} className={arrow} aria-label="Öne al">
                {grid ? '←' : '↑'}
              </button>
              <input
                key={`${id}-${i}`}
                type="number"
                min={1}
                max={order.length}
                defaultValue={i + 1}
                aria-label="Sıra numarası"
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                onBlur={(e) => {
                  const n = Number(e.currentTarget.value)
                  if (Number.isInteger(n) && n >= 1) moveTo(id, n - 1)
                  else e.currentTarget.value = String(i + 1)
                }}
                className="h-8 w-12 rounded-md border border-slate-300 text-center text-sm"
              />
              <button
                type="button"
                disabled={i === order.length - 1}
                onClick={() => moveTo(id, i + 1)}
                className={arrow}
                aria-label="Geriye al"
              >
                {grid ? '→' : '↓'}
              </button>
            </div>
            {!grid && nodes.get(id)}
          </li>
        ))}
      </ul>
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
