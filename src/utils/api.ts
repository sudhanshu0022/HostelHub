import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  withCredentials: true // necessary to send refresh token HTTP-only cookies
})

// Automatically attach JWT access token if it exists in local storage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hub_token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default api
