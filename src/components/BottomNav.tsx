import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ActionSheet } from 'antd-mobile'

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sheetVisible, setSheetVisible] = useState(false)

  // 判断当前是否就在衣橱首页
  // 用 === '/closet' 精确匹配，因为 /closet/add 这种子页面在 MainLayout 外面，不会渲染 BottomNav
  const isClosetPage = location.pathname === '/closet'

  const active = location.pathname.startsWith('/photos')
    ? 'photos'
    : location.pathname.startsWith('/profile')
      ? 'profile'
      : 'closet'

  // 点击衣橱：不在衣橱页 → 只跳转；在衣橱页 → 弹菜单
  const handleClosetClick = () => {
    if (!isClosetPage) {
      navigate('/closet')
    } else {
      setSheetVisible(true)
    }
  }

  return (
    <>
      <div className="bottom-nav">
        <div
          className={`nav-item ${active === 'photos' ? 'active' : ''}`}
          onClick={() => navigate('/photos')}
        >
          <span className="nav-icon">📷</span>
          <span>照片</span>
        </div>

        {/* 衣橱按钮：图标根据是否在衣橱页动态切换 */}
        <div
          className={`nav-item ${active === 'closet' ? 'active' : ''}`}
          onClick={handleClosetClick}
        >
          <span className="nav-icon">{isClosetPage ? '➕' : '👗'}</span>
          <span>衣橱</span>
        </div>

        <div
          className={`nav-item ${active === 'profile' ? 'active' : ''}`}
          onClick={() => navigate('/profile')}
        >
          <span className="nav-icon">👤</span>
          <span>我的</span>
        </div>
      </div>

      <ActionSheet
        visible={sheetVisible}
        actions={[
          { key: 'add', text: '新增衣物' },
          { key: 'checkin', text: '打卡上传' },
        ]}
        onAction={(action) => {
          setSheetVisible(false)
          if (action.key === 'add') navigate('/closet/add')
          if (action.key === 'checkin') navigate('/outfit/checkin')
        }}
        onClose={() => setSheetVisible(false)}
        cancelText="取消"
      />
    </>
  )
}