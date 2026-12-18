import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Empty } from 'antd-mobile'
import { useClosetStore } from '@/store/closetStore'
import { getImage } from '@/db/image'
import type { ClothingItem } from '@/types'

export default function ClosetPage() {
  const items = useClosetStore((s) => s.items)
  const navigate = useNavigate()

  return (
    <div style={{ padding: 16 }}>
      <h2>衣橱首页</h2>
      {items.length === 0 ? (
        <Empty description="还没有衣物，点底部衣橱按钮添加吧" />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
          {items.map((item) => (
            <ClothingCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}

// 单个衣物卡片：从 IndexedDB 读图片显示
function ClothingCard({ item }: { item: ClothingItem }) {
  const [url, setUrl] = useState<string>('')

  useEffect(() => {
    let objectUrl = ''
    getImage(item.imageId).then((blob) => {
      if (blob) {
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      }
    })
    // 组件卸载时释放
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [item.imageId])

  return (
    <div style={{ borderRadius: 8, overflow: 'hidden', background: '#f7f7f7' }}>
      <div style={{ width: '100%', aspectRatio: '1', background: '#eee' }}>
        {url && <img src={url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      </div>
      <div style={{ padding: 8 }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{item.name}</div>
        <div style={{ fontSize: 12, color: '#999' }}>{item.color}</div>
      </div>
    </div>
  )
}