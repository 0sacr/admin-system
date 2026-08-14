import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios'
import { ElMessage } from 'element-plus'
import { mockAdapter } from '@/mock'

const TOKEN_KEY = 'nexus_token'

// 是否启用 Mock(通过环境变量控制,便于未来切换真实后端)
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  ...(USE_MOCK ? { adapter: mockAdapter } : {}),
})

// 请求拦截器:注入 token
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// 响应拦截器:统一处理业务码与 401
service.interceptors.response.use(
  (response) => {
    const res = response.data
    // 约定:code === 0 为成功,其余为业务错误
    if (res.code !== 0) {
      ElMessage.error(res.message || '请求失败')
      // 401:token 失效,清理并跳登录
      if (res.code === 401) {
        localStorage.removeItem(TOKEN_KEY)
        // 用 location 跳转,避免在守卫外引用 router 造成循环依赖
        setTimeout(() => {
          location.hash = '#/login'
          location.reload()
        }, 800)
      }
      return Promise.reject(new Error(res.message || 'Error'))
    }
    return res.data
  },
  (error) => {
    // 网络层错误
    const status = error.response?.status
    if (status === 401) {
      ElMessage.error('登录已过期,请重新登录')
      localStorage.removeItem(TOKEN_KEY)
      setTimeout(() => {
        location.hash = '#/login'
        location.reload()
      }, 800)
    } else {
      ElMessage.error(error.message || '网络异常')
    }
    return Promise.reject(error)
  },
)

// 封装请求方法,统一返回 data
export function request<T = any>(config: AxiosRequestConfig): Promise<T> {
  return service.request(config) as Promise<T>
}

export default service
