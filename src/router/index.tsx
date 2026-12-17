import { createBrowserRouter, Navigate } from 'react-router-dom'
import MainLayout from '@/App'
import ClosetPage from '@/pages/Home/Home'
import PhotosPage from '@/pages/Detail/Detail'
import ProfilePage from '@/pages/Profile/Profile'
import AddClothingPage from '@/pages/AddClothing/AddClothing'
import CheckinPage from '@/pages/Checkin/Checkin'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <Navigate to="/closet" replace /> },
      { path: 'closet', element: <ClosetPage /> },
      { path: 'photos', element: <PhotosPage /> },
      { path: 'profile', element: <ProfilePage /> },
    ],
  },
  // 下面两个在 MainLayout 外面 → 不显示底部导航
  { path: '/closet/add', element: <AddClothingPage /> },
  { path: '/outfit/checkin', element: <CheckinPage /> },
  // 未匹配的路径统一重定向到首页
  { path: '*', element: <Navigate to="/" replace /> },
])