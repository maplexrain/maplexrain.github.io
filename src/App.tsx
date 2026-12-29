import { Navigate, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      {/* 项目骨架已接入 React Router：后续功能详情页 /features、下载页 /download、文档站 /docs 可在此注册 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
