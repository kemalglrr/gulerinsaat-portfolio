import Link from 'next/link'
import { mediaKey, readProjects } from '@/lib/projects'
import { createProject, deleteProject, reorderProjects } from '../actions'
import { ConfirmButton, Sortable, SubmitButton } from '../ui'

const R2_URL = process.env.NEXT_PUBLIC_R2_URL ?? ''

export default async function AdminHome() {
  const projects = await readProjects()

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold">Yeni proje ekle</h2>
        <form action={createProject} className="flex flex-col gap-2 sm:flex-row">
          <input
            name="title"
            required
            maxLength={200}
            placeholder="Proje adı"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
          />
          <SubmitButton>Ekle</SubmitButton>
        </form>
        <p className="mt-2 text-xs text-slate-500">
          Yeni proje listenin en üstüne eklenir; açıklama ve fotoğrafları sonraki ekranda girersin.
        </p>
      </section>

      <section className="rounded-xl bg-white shadow-sm">
        <h2 className="border-b border-slate-200 p-4 font-semibold">
          Projeler <span className="font-normal text-slate-500">(sitedeki sırayla)</span>
        </h2>
        {projects.length === 0 && <p className="p-4 text-slate-500">Henüz proje yok.</p>}
        <div className="px-3 pb-3">
          <Sortable
            onSave={reorderProjects}
            items={projects.map((p) => {
              const cover = p.media.find((m) => m.type === 'image')
              return {
                id: p.id,
                node: (
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Link
                      href={`/admin/projeler/${p.id}`}
                      className="h-14 w-20 shrink-0 overflow-hidden rounded-md bg-slate-200"
                    >
                      {cover && (
                        // eslint-disable-next-line @next/next/no-img-element -- admin küçük resmi; görsel optimizasyon kotası harcanmasın
                        <img
                          src={`${R2_URL}/${mediaKey(cover)}`}
                          alt=""
                          loading="lazy"
                          draggable={false}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </Link>
                    <Link href={`/admin/projeler/${p.id}`} className="min-w-0 flex-1">
                      <div className="truncate font-medium hover:text-orange-600">{p.title}</div>
                      <div className="text-sm text-slate-500">
                        {p.media.length} dosya
                        {p.location ? ` · ${p.location}` : ''}
                      </div>
                    </Link>
                    <Link
                      href={`/admin/projeler/${p.id}`}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      Düzenle
                    </Link>
                    <form action={deleteProject.bind(null, p.id)}>
                      <ConfirmButton message={`"${p.title}" projesi ve tüm fotoğraf/videoları silinsin mi?`}>
                        Sil
                      </ConfirmButton>
                    </form>
                  </div>
                ),
              }
            })}
          />
        </div>
      </section>
    </div>
  )
}
