// Proje verisi: R2'deki data/projects.json okunur/yazılır. İş mantığı burada değil (bkz. app/admin/actions.ts).
import { unstable_cache } from 'next/cache'
import * as r2 from '@/lib/r2'
import type { ProjectWithMedia } from '@/lib/types/database'

export const PROJECTS_TAG = 'projects'
const DATA_KEY = 'data/projects.json'
const BACKUP_PREFIX = 'data/backups/'
const R2_URL = process.env.NEXT_PUBLIC_R2_URL ?? ''

export type MediaType = 'image' | 'video'

export type StoredMedia = {
  type: MediaType
  path: string // bucket klasörüne göre göreli: <projeId>/<dosya>
  displayOrder: number
}

export type StoredProject = {
  id: string
  title: string
  description: string | null
  location: string | null
  startDate: string | null
  endDate: string | null
  displayOrder: number
  media: StoredMedia[]
}

const byOrder = (a: { displayOrder: number }, b: { displayOrder: number }) => a.displayOrder - b.displayOrder

export function mediaFolder(type: MediaType): string {
  return type === 'video' ? 'project-videos' : 'project-images'
}

export function mediaKey(m: Pick<StoredMedia, 'type' | 'path'>): string {
  return `${mediaFolder(m.type)}/${m.path}`
}

/** Admin için: her zaman taze, sıralı liste. */
export async function readProjects(): Promise<StoredProject[]> {
  const text = await r2.getText(DATA_KEY)
  if (text === null) return []
  const list = JSON.parse(text) as StoredProject[]
  return list.sort(byOrder).map((p) => ({ ...p, media: [...p.media].sort(byOrder) }))
}

/** Listeyi kaydeder; önceki hali yedekler. Sıra numaraları dizi sırasından yeniden yazılır. */
export async function writeProjects(list: StoredProject[]): Promise<void> {
  const normalized = list.map((p, i) => ({
    ...p,
    displayOrder: i,
    media: p.media.map((m, j) => ({ ...m, displayOrder: j })),
  }))
  const previous = await r2.getText(DATA_KEY)
  if (previous !== null) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    await r2.putText(`${BACKUP_PREFIX}${stamp}.json`, previous, 'application/json')
  }
  await r2.putText(DATA_KEY, JSON.stringify(normalized, null, 2), 'application/json')
}

function toPublic(p: StoredProject): ProjectWithMedia {
  const media = p.media.map((m, i) => ({
    id: `${p.id}-${i}`,
    project_id: p.id,
    media_type: m.type,
    storage_path: m.path,
    public_url: `${R2_URL}/${mediaKey(m)}`,
    display_order: m.displayOrder,
  }))
  const firstImage = media.find((m) => m.media_type === 'image') ?? media[0]
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    location: p.location,
    start_date: p.startDate,
    end_date: p.endDate,
    display_order: p.displayOrder,
    media,
    thumbnail: firstImage?.public_url,
  }
}

const readCached = unstable_cache(readProjects, ['projects-v1'], {
  tags: [PROJECTS_TAG],
  revalidate: 3600,
})

/**
 * Site için: önbellekli. Hata yutulmaz: build sırasında R2'ye ulaşılamazsa deploy durur
 * (boş galeri yayına çıkmaz); çalışma anında yenileme hata verirse Next son sağlam sayfayı sunar.
 */
export async function getPublicProjects(): Promise<ProjectWithMedia[]> {
  return (await readCached()).map(toPublic)
}
