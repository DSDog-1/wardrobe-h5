// 衣服数据类型
export interface ClothingItem {
  id: string
  name: string
  category: string      // 先不细化枚举，用 string 占位
  color: string
  price?: number
  wearCount: number
  imageId: string
  createdAt: number
}