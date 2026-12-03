'use server'

import { randomUUID } from 'crypto'
import { revalidatePath, updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { checkPassword, createSession, destroySession, requireAdmin } from '@/lib/auth'
import * as r2 from '@/lib/r2'
import {
  PROJECTS_TAG,
  mediaFolder,
  mediaKey,
  readProjects,
  writeProjects,
  type MediaType,
  type StoredProject,
} from '@/lib/projects'

// ---- Yükleme kuralları (izinli tipler ve boyut sınırları) ----
const ALLOWED: Record<string, { type: MediaType; ext: string }> = {
  'image/jpeg': { type: 'image', ext: 'jpg' },
  'image/png': { type: 'image', ext: 'png' },
  'image/webp': { type: 'image', ext: 'webp' },
  'video/mp4': { type: 'video', ext: 'mp4' },
  'video/quicktime': { type: 'video', ext: 'mov' },
}
const MAX_BYTES: Record<MediaType, number> = {
  image: 25 * 1024 * 1024, // 25 MB
  video: 500 * 1024 * 1024, // 500 MB
}

// ---- Yardımcılar ----
async function save(list: StoredProject[]): Promise<void> {
  await writeProjects(list)
  updateTag(PROJECTS_TAG)
  revalidatePath('/')
  revalidatePath('/admin', 'layout')
}

function findProject(list: StoredProject[], id: string): StoredProject {
  const project = list.find((p) => p.id === id)
  if (!project) throw new Error('Proje bulunamadı')
  return project
}

/** Öğeleri verilen anahtar sırasına dizer. Liste bu arada değiştiyse (eklenen/silinen) reddeder. */
function reorder<T>(items: T[], keyOf: (item: T) => string, order: unknown): T[] {
  const keys = z.array(z.string()).parse(order)
  const byKey = new Map(items.map((item) => [keyOf(item), item]))
  if (keys.length !== items.length || new Set(keys).size !== keys.length || !keys.every((k) => byKey.has(k))) {
    throw new Error('Liste değişmiş, sayfayı yenile')
  }
  return keys.map((k) => byKey.get(k)!)
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))

const projectFields = z.object({
  title: z.string().trim().min(1, 'Başlık boş olamaz').max(200),
  description: optionalText(5000),
  location: optionalText(200),
})

function readProjectForm(formData: FormData) {
  return projectFields.parse({
    title: formData.get('title') ?? '',
    description: formData.get('description') ?? '',
    location: formData.get('location') ?? '',
  })
}

// ---- Giriş / çıkış ----
export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  const password = String(formData.get('password') ?? '')
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 1000)) // deneme-yanılmayı yavaşlat
    return { error: 'Şifre yanlış' }
  }
  await createSession()
  redirect('/admin')
}

export async function logout() {
  await destroySession()
  redirect('/admin/giris')
}

// ---- Projeler ----
export async function createProject(formData: FormData) {
  await requireAdmin()
  const fields = readProjectForm(formData)
  const list = await readProjects()
  const project: StoredProject = {
    id: randomUUID(),
    ...fields,
    startDate: null,
    endDate: null,
    displayOrder: 0,
    media: [],
  }
  await save([project, ...list]) // yeni proje en üste
  redirect(`/admin/projeler/${project.id}`)
}

export async function updateProject(id: string, formData: FormData) {
  await requireAdmin()
  const fields = readProjectForm(formData)
  const list = await readProjects()
  Object.assign(findProject(list, id), fields)
  await save(list)
}

export async function reorderProjects(ids: string[]) {
  await requireAdmin()
  await save(reorder(await readProjects(), (p) => p.id, ids))
}

export async function deleteProject(id: string) {
  await requireAdmin()
  const list = await readProjects()
  const project = findProject(list, id)
  // Önce listeden çıkar (site artık göstermesin), sonra dosyaları sil.
  await save(list.filter((p) => p.id !== id))
  await Promise.all(project.media.map((m) => r2.remove(mediaKey(m))))
  redirect('/admin')
}

// ---- Medya ----
type UploadTicket = { ok: true; url: string; path: string; type: MediaType } | { ok: false; error: string }

/** 1. adım: dosya bilgisi doğrulanır, tarayıcıya R2'ye doğrudan yükleme adresi verilir. */
export async function requestUpload(
  projectId: string,
  file: { contentType: string; size: number },
): Promise<UploadTicket> {
  await requireAdmin()
  const rule = ALLOWED[file.contentType]
  if (!rule) return { ok: false, error: 'Bu dosya tipi desteklenmiyor (JPG, PNG, WEBP, MP4, MOV olmalı)' }
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > MAX_BYTES[rule.type]) {
    return { ok: false, error: `Dosya çok büyük (en fazla ${MAX_BYTES[rule.type] / 1024 / 1024} MB)` }
  }
  findProject(await readProjects(), projectId)
  const path = `${projectId}/${Date.now()}-${randomUUID().slice(0, 8)}.${rule.ext}`
  const url = await r2.presignPut(`${mediaFolder(rule.type)}/${path}`, file.contentType)
  return { ok: true, url, path, type: rule.type }
}

/** 2. adım: yükleme bitince dosya R2'de kontrol edilir, uygunsa projeye eklenir. */
export async function confirmUpload(
  projectId: string,
  upload: { path: string; type: MediaType },
): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireAdmin()
  if (upload.type !== 'image' && upload.type !== 'video') return { ok: false, error: 'Geçersiz tip' }
  if (!upload.path.startsWith(`${projectId}/`) || upload.path.includes('..')) {
    return { ok: false, error: 'Geçersiz dosya yolu' }
  }
  const key = mediaKey(upload)
  const info = await r2.head(key)
  const rule = info && ALLOWED[info.contentType]
  if (!info || !rule || rule.type !== upload.type || info.size > MAX_BYTES[rule.type]) {
    if (info) await r2.remove(key)
    return { ok: false, error: 'Yüklenen dosya doğrulanamadı' }
  }
  const list = await readProjects()
  const project = findProject(list, projectId)
  if (!project.media.some((m) => m.path === upload.path)) {
    project.media.push({ type: upload.type, path: upload.path, displayOrder: project.media.length })
  }
  await save(list)
  return { ok: true }
}

export async function reorderMedia(projectId: string, paths: string[]) {
  await requireAdmin()
  const list = await readProjects()
  const project = findProject(list, projectId)
  project.media = reorder(project.media, (m) => m.path, paths)
  await save(list)
}

export async function deleteMedia(projectId: string, path: string) {
  await requireAdmin()
  const list = await readProjects()
  const project = findProject(list, projectId)
  const media = project.media.find((m) => m.path === path)
  if (!media) return
  project.media = project.media.filter((m) => m.path !== path)
  await save(list)
  await r2.remove(mediaKey(media))
}
