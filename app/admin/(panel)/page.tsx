import Link from 'next/link'
import { readProjects } from '@/lib/projects'
import { createProject, deleteProject, moveProject } from '../actions'
import { ConfirmButton, MoveButtons, SubmitButton } from '../ui'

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
        <p className="mt-2 text-xs text-slate-500">Yeni proje listenin en üstüne eklenir; açıklama ve fotoğrafları sonraki ekranda girersin.</p>
      </section>

      <section className="rounded-xl bg-white shadow-sm">
        <h2 className="border-b border-slate-200 p-4 font-semibold">
          Projeler <span className="font-normal text-slate-500">(sitedeki sırayla)</span>
        </h2>
        {projects.length === 0 && <p className="p-4 text-slate-500">Henüz proje yok.</p>}
        <ul className="divide-y divide-slate-200">
          {projects.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3 p-3">
              <MoveButtons
                up={i > 0 ? moveProject.bind(null, p.id, -1) : undefined}
                down={i < projects.length - 1 ? moveProject.bind(null, p.id, 1) : undefined}
              />
              <Link href={`/admin/projeler/${p.id}`} className="min-w-0 flex-1">
                <div className="truncate font-medium hover:text-orange-600">{p.title}</div>
                <div className="text-sm text-slate-500">
                  {p.media.length} dosya{p.location ? ` · ${p.location}` : ''}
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
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
