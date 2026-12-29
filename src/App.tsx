import { Navigate, Route, Routes } from 'react-router-dom'
import { DocsRoute } from './docs/DocsRoute'
import { V1Page } from './variants/v1/V1Page'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<V1Page />} />
      <Route path="/docs/*" element={<DocsRoute />} />
      <Route path="/v1" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
