import Link from 'next/link'
import { notFound } from 'next/navigation'
import { mediaKey, readProjects } from '@/lib/projects'
import { deleteMedia, deleteProject, moveMedia, updateProject } from '../../../actions'
import { ConfirmButton, MoveButtons, SubmitButton, ToastForm, Uploader } from '../../../ui'

const R2_URL = process.env.NEXT_PUBLIC_R2_URL ?? ''

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const project = (await readProjects()).find((p) => p.id === id)
  if (!project) notFound()

  const input = 'w-full rounded-lg border border-slate-300 px-3 py-2'

  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm text-slate-600 hover:underline">
        ← Tüm projeler
      </Link>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold">Proje bilgileri</h2>
        <ToastForm action={updateProject.bind(null, project.id)} success="Kaydedildi" className="space-y-3">
          <label className="block">
            <span className="text-sm text-slate-600">Başlık</span>
            <input name="title" required maxLength={200} defaultValue={project.title} className={input} />
          </label>
          <label className="block">
            <span className="text-sm text-slate-600">Konum</span>
            <input name="location" maxLength={200} defaultValue={project.location ?? ''} placeholder="Örn. Arnavutköy / İstanbul" className={input} />
          </label>
          <label className="block">
            <span className="text-sm text-slate-600">Açıklama</span>
            <textarea name="description" rows={5} maxLength={5000} defaultValue={project.description ?? ''} className={input} />
          </label>
          <SubmitButton>Kaydet</SubmitButton>
        </ToastForm>
      </section>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-1 font-semibold">Fotoğraf ve videolar</h2>
        <p className="mb-3 text-sm text-slate-500">İlk fotoğraf sitede kapak olarak görünür.</p>
        <Uploader projectId={project.id} />

        {project.media.length === 0 ? (
          <p className="mt-4 text-slate-500">Henüz dosya yok.</p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {project.media.map((m, i) => {
              const src = `${R2_URL}/${mediaKey(m)}`
              return (
                <li key={m.path} className="overflow-hidden rounded-lg border border-slate-200">
                  <div className="relative aspect-[4/3] bg-slate-200">
                    {m.type === 'video' ? (
                      <video src={src} preload="metadata" muted controls className="h-full w-full object-cover" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element -- admin önizlemesi; görsel optimizasyon kotası harcanmasın
                      <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                    )}
                    <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white">
                      {i + 1}
                      {m.type === 'video' ? ' · video' : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2">
                    <MoveButtons
                      horizontal
                      up={i > 0 ? moveMedia.bind(null, project.id, m.path, -1) : undefined}
                      down={i < project.media.length - 1 ? moveMedia.bind(null, project.id, m.path, 1) : undefined}
                    />
                    <form action={deleteMedia.bind(null, project.id, m.path)}>
                      <ConfirmButton message="Bu dosya kalıcı olarak silinsin mi?">Sil</ConfirmButton>
                    </form>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-red-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 font-semibold text-red-700">Projeyi sil</h2>
        <form action={deleteProject.bind(null, project.id)}>
          <ConfirmButton message={`"${project.title}" projesi ve tüm fotoğraf/videoları kalıcı olarak silinsin mi?`}>
            Projeyi ve tüm dosyalarını sil
          </ConfirmButton>
        </form>
      </section>
    </div>
  )
}
