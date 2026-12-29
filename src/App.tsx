import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { PickerBar } from './showcase/PickerBar'
import { V1Page } from './variants/v1/V1Page'
import { V2Page } from './variants/v2/V2Page'
import { V3Page } from './variants/v3/V3Page'
import { V4Page } from './variants/v4/V4Page'
import { V5Page } from './variants/v5/V5Page'

function ShowcaseLayout() {
  return (
    <>
      <Outlet />
      <PickerBar />
    </>
  )
}

export function App() {
  return (
    <Routes>
      <Route element={<ShowcaseLayout />}>
        <Route path="/" element={<V1Page />} />
        <Route path="/v1" element={<V1Page />} />
        <Route path="/v2" element={<V2Page />} />
        <Route path="/v3" element={<V3Page />} />
        <Route path="/v4" element={<V4Page />} />
        <Route path="/v5" element={<V5Page />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace /> } />
    </Routes>
  )
}
