// 图片压缩：把用户选的照片压到长边 ≤ 768px、JPEG 质量 0.8
// 为什么压？手机原图 3~5MB，压缩后 100~300KB，省存储、省传输、省 AI token

export async function compressImage(file: File, maxSize = 768, quality = 0.8): Promise<Blob> {
  // 1. 把 File 读成 Image 对象（为了拿到宽高）
  const img = await loadImage(file)

  // 2. 计算压缩后的宽高（保持比例）
  let { width, height } = img
  if (width > height && width > maxSize) {
    height = Math.round((height * maxSize) / width)
    width = maxSize
  } else if (height > width && height > maxSize) {
    width = Math.round((width * maxSize) / height)
    height = maxSize
  }

  // 3. 用 canvas 画上去，再导出 Blob
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img, 0, 0, width, height)

  // 4. toBlob 导出为 JPEG
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('图片压缩失败'))
      },
      'image/jpeg',
      quality
    )
  })
}

// 辅助：File → HTMLImageElement
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)   // 生成临时地址
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)   // 用完释放，防内存泄漏
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('图片加载失败'))
    }
    img.src = url
  })
}

// 生成唯一 id（时间戳 + 随机数，够用）
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

// Blob → 可显示的 URL（组件里用）
export function blobToObjectURL(blob: Blob): string {
  return URL.createObjectURL(blob)
}