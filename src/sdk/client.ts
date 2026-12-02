// src/sdk/client.ts
import { POST_SETTINGS } from './PostSettings'
import { HttpUnavailableError, isHttpUnavailable } from './http/httpAvailability'
import axios, { AxiosError } from 'axios'

export const api = axios.create({
  baseURL: POST_SETTINGS.baseUrl,
  timeout: 5000,
})

// HTTP が使えない環境(file://)では、リクエストを送らずに失敗させる(失敗の原因が分かり、コンソールも汚さない)
api.interceptors.request.use((config) => {
  if (isHttpUnavailable()) throw new HttpUnavailableError()
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError | HttpUnavailableError) => {
    if (error instanceof HttpUnavailableError) return Promise.reject(error)
    console.error('API Error:', {
      baseURL: error.config?.baseURL,
      url: error.config?.url,
      method: error.config?.method,
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    })
    return Promise.reject(error)
  }
)
