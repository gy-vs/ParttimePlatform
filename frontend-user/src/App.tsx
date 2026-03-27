import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/auth'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import JobDetailPage from './pages/JobDetailPage'
import PostJobPage from './pages/PostJobPage'
import ProfilePage from './pages/ProfilePage'
import MyJobsPage from './pages/MyJobsPage'
import MyUnlocksPage from './pages/MyUnlocksPage'
import PointsPage from './pages/PointsPage'
import RechargePage from './pages/RechargePage'

// 需要登录的路由守卫
function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* 公开路由 */}
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="jobs/:id" element={<JobDetailPage />} />
        
        {/* 需要登录的路由 */}
        <Route
          path="post"
          element={
            <PrivateRoute>
              <PostJobPage />
            </PrivateRoute>
          }
        />
        <Route
          path="profile"
          element={
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          }
        />
        <Route
          path="my-jobs"
          element={
            <PrivateRoute>
              <MyJobsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="my-unlocks"
          element={
            <PrivateRoute>
              <MyUnlocksPage />
            </PrivateRoute>
          }
        />
        <Route
          path="points"
          element={
            <PrivateRoute>
              <PointsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="recharge"
          element={
            <PrivateRoute>
              <RechargePage />
            </PrivateRoute>
          }
        />
      </Route>
    </Routes>
  )
}

export default App
