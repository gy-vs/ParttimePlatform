import { useAuthStore } from '../store/auth'
import { login as loginApi, register as registerApi, getCurrentUser } from '../services/auth'
import { useNavigate } from 'react-router-dom'

export function useAuth() {
  const { setAuth, logout: storeLogout, user, isAuthenticated, updateUser } = useAuthStore()
  const navigate = useNavigate()

  const login = async (username: string, password: string) => {
    const response = await loginApi({ username, password })
    setAuth(response.access_token, response.user)
    navigate('/')
  }

  const register = async (username: string, email: string, password: string) => {
    await registerApi({ username, email, password })
    // 注册成功后跳转到登录页
    navigate('/login')
  }

  const logout = () => {
    storeLogout()
    navigate('/login')
  }

  const refreshUser = async () => {
    try {
      const user = await getCurrentUser()
      updateUser(user)
    } catch (error) {
      console.error('Failed to refresh user:', error)
    }
  }

  return {
    user,
    isAuthenticated,
    login,
    register,
    logout,
    refreshUser,
    updateUser,
  }
}
