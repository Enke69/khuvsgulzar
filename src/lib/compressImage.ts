// Shrinks a photo in the browser before it is uploaded to Supabase Storage.
// Phone photos are often 3–8 MB; served as-is (images are `unoptimized`)
// they waste bandwidth on every view. This resizes to MAX_DIMENSION on the
// longest side and re-encodes as WebP (JPEG fallback).

const MAX_DIMENSION = 1600
const QUALITY = 0.8

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new window.Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read image'))
    }
    img.src = url
  })
}

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(resolve, type, QUALITY))
}

export async function compressImage(file: File): Promise<File> {
  // GIFs (animation) and SVGs (vector) are left untouched.
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return file
  }

  try {
    const img = await loadImage(file)
    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight))
    const width = Math.round(img.naturalWidth * scale)
    const height = Math.round(img.naturalHeight * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(img, 0, 0, width, height)

    let blob = await toBlob(canvas, 'image/webp')
    let ext = 'webp'
    if (!blob || blob.type !== 'image/webp') {
      blob = await toBlob(canvas, 'image/jpeg')
      ext = 'jpg'
    }
    // Keep the original if re-encoding didn't actually help.
    if (!blob || blob.size >= file.size) return file

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image'
    return new File([blob], `${baseName}.${ext}`, { type: blob.type, lastModified: Date.now() })
  } catch {
    return file
  }
}
