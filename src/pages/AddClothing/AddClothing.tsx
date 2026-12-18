import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Form, Input, Picker, Toast, NavBar } from 'antd-mobile'
import { useClosetStore } from '@/store/closetStore'
import { saveImage } from '@/db/image'
import { compressImage, generateId } from '@/utils/image'
import type { ClothingItem } from '@/types'

const CATEGORY_OPTIONS = [
  { label: '上装', value: 'top' },
  { label: '下装', value: 'bottom' },
  { label: '连衣裙', value: 'dress' },
  { label: '外套', value: 'outer' },
  { label: '鞋', value: 'shoes' },
  { label: '包', value: 'bag' },
  { label: '配饰', value: 'accessory' },
]

export default function AddClothingPage() {
  const navigate = useNavigate()
  const addItem = useClosetStore((s) => s.addItem)

  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // 选图 + 压缩
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const blob = await compressImage(file)
      setCompressedBlob(blob)
      // 生成预览 URL（注意：这个 URL 用完要释放，但这里简化处理，页面卸载时释放）
      setPreviewUrl(URL.createObjectURL(blob))
    } catch {
      Toast.show('图片处理失败')
    }
  }

  // 提交表单
  const handleSubmit = async (values: any) => {
    if (!compressedBlob) {
      Toast.show('请先选择图片')
      return
    }
    setSubmitting(true)
    try {
      const id = generateId()
      // 1. 图片存 IndexedDB
      await saveImage(id, compressedBlob)
      // 2. 元数据存 Zustand
      const item: ClothingItem = {
        id,
        name: values.name,
        category: Array.isArray(values.category) ? values.category[0] : values.category,
        color: values.color,
        price: values.price ? Number(values.price) : undefined,
        wearCount: 0,
        imageId: id,          // 指向 IndexedDB 的 key
        createdAt: Date.now(),
      }
      addItem(item)
      Toast.show({ icon: 'success', content: '添加成功' })
      navigate('/closet')
    } catch {
      Toast.show('保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <NavBar onBack={() => navigate(-1)}>新增衣物</NavBar>

      <Form
        layout="vertical"
        onFinish={handleSubmit}
        footer={
          <Button block type="submit" color="primary" loading={submitting}>
            保存
          </Button>
        }
      >
        {/* 图片上传 */}
        <Form.Item label="衣物图片" required>
          <label style={{
            display: 'block',
            width: 120,
            height: 120,
            border: '1px dashed #ccc',
            borderRadius: 8,
            overflow: 'hidden',
            cursor: 'pointer',
          }}>
            {previewUrl ? (
              <img src={previewUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#999' }}>
                点击选图
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </label>
        </Form.Item>

        <Form.Item name="name" label="名称" rules={[{ required: true }]}>
          <Input placeholder="比如：白色衬衫" />
        </Form.Item>

        <Form.Item
          name="category"
          label="分类"
          rules={[{ required: true, message: '请选择分类' }]}
          trigger="onConfirm"
          onClick={(_, pickerRef) => {
            pickerRef.current?.open()
          }}
        >
          <Picker columns={[CATEGORY_OPTIONS]}>
            {(items) => items[0]?.label ?? '请选择'}
          </Picker>
        </Form.Item>

        <Form.Item name="color" label="颜色" rules={[{ required: true }]}>
          <Input placeholder="比如：白色" />
        </Form.Item>

        <Form.Item name="price" label="价格">
          <Input type="number" placeholder="选填" />
        </Form.Item>
      </Form>
    </div>
  )
}