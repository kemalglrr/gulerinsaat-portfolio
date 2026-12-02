// R2 (S3 uyumlu) erişimi — sadece sunucuda kullanılır.
// Storage değişirse düzeltilecek tek dosya burası.
import { AwsClient } from 'aws4fetch'

function env(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`${name} ortam değişkeni eksik`)
  return value
}

let client: AwsClient | null = null
function r2(): AwsClient {
  client ??= new AwsClient({
    accessKeyId: env('R2_ACCESS_KEY_ID'),
    secretAccessKey: env('R2_SECRET_ACCESS_KEY'),
    service: 's3',
    region: 'auto',
  })
  return client
}

function objectUrl(key: string): string {
  const encodedKey = key.split('/').map(encodeURIComponent).join('/')
  return `https://${env('R2_ACCOUNT_ID')}.r2.cloudflarestorage.com/${env('R2_BUCKET')}/${encodedKey}`
}

async function fail(res: Response, op: string, key: string): Promise<never> {
  const body = await res.text().catch(() => '')
  throw new Error(`R2 ${op} ${key} başarısız: ${res.status} ${body.slice(0, 200)}`)
}

export async function getText(key: string): Promise<string | null> {
  const res = await r2().fetch(objectUrl(key), { cache: 'no-store' })
  if (res.status === 404) return null
  if (!res.ok) return fail(res, 'GET', key)
  return res.text()
}

export async function putText(key: string, body: string, contentType: string): Promise<void> {
  // İmzalı isteği kendimiz gönderiyoruz: gövde byte dizisi olunca Content-Length kesin gider
  // (Next'in fetch'i string gövdeyi akışa çevirince R2 411 MissingContentLength veriyordu).
  const bytes = new TextEncoder().encode(body)
  const signed = await r2().sign(objectUrl(key), {
    method: 'PUT',
    body: bytes,
    headers: { 'content-type': contentType, 'content-length': String(bytes.byteLength) },
  })
  const res = await fetch(signed.url, { method: 'PUT', headers: signed.headers, body: bytes, cache: 'no-store' })
  if (!res.ok) return fail(res, 'PUT', key)
}

export async function head(key: string): Promise<{ size: number; contentType: string } | null> {
  const res = await r2().fetch(objectUrl(key), { method: 'HEAD' })
  if (res.status === 404) return null
  if (!res.ok) return fail(res, 'HEAD', key)
  return {
    size: Number(res.headers.get('content-length') ?? 0),
    contentType: res.headers.get('content-type') ?? '',
  }
}

export async function remove(key: string): Promise<void> {
  const res = await r2().fetch(objectUrl(key), { method: 'DELETE' })
  if (!res.ok && res.status !== 404) return fail(res, 'DELETE', key)
}

/** Tarayıcının dosyayı doğrudan R2'ye yükleyebilmesi için kısa ömürlü imzalı PUT adresi. */
export async function presignPut(key: string, contentType: string, expiresSeconds = 900): Promise<string> {
  const url = new URL(objectUrl(key))
  url.searchParams.set('X-Amz-Expires', String(expiresSeconds))
  const signed = await r2().sign(
    new Request(url, { method: 'PUT', headers: { 'content-type': contentType } }),
    { aws: { signQuery: true, allHeaders: true } },
  )
  return signed.url
}
