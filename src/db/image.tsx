// ───── IndexedDB 基础封装 ─────
// 只做一件事：按 key 存/取/删图片 Blob。
// 不暴露复杂 API，业务层只用 saveImage / getImage / deleteImage。

const DB_NAME = 'anime-closet'
const STORE_NAME = 'images'
const DB_VERSION = 1

// 打开数据库（返回 Promise，因为 IndexedDB 原生是回调式，用 Promise 包装更好用）
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    // 数据库第一次创建或版本升级时触发，用来建"表"（object store）
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        // keyPath: 'id' 表示每条记录用 id 字段当主键
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// 存图片：传入 id 和 Blob，存进去
export async function saveImage(id: string, blob: Blob): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    // transaction：事务。'readwrite' 表示要读写
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.put({ id, blob })   // put 是"有则覆盖，无则新增"
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

// 取图片：返回 Blob，找不到返回 null
export async function getImage(id: string): Promise<Blob | null> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const request = store.get(id)
    request.onsuccess = () => {
      const record = request.result
      resolve(record ? record.blob : null)
    }
    request.onerror = () => reject(request.error)
  })
}

// 删图片：衣物删除时清理
export async function deleteImage(id: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}