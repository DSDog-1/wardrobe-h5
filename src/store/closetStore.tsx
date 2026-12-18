import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ClothingItem } from '../types'

// 先补一个最小类型（如果 types/index.ts 里还没有）
// export interface ClothingItem {
//   id: string
//   name: string
//   category: string
//   color: string
//   price?: number
//   wearCount: number
//   imageId: string
//   createdAt: number
// }

interface ClosetState {
  items: ClothingItem[]
  addItem: (item: ClothingItem) => void
  removeItem: (id: string) => void
  updateItem: (id: string, patch: Partial<ClothingItem>) => void
}

export const useClosetStore = create<ClosetState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (item) =>
        set((state) => ({ items: [...state.items, item] })),

      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

      updateItem: (id, patch) =>
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        })),
    }),
    {
      name: 'anime-closet-items',   // localStorage 的 key
      // 只持久化 items，不持久化方法（方法本来就不会被序列化）
      partialize: (state) => ({ items: state.items }),
    }
  )
)