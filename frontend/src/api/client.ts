import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Products
export const getProducts = () => api.get('/api/products/')
export const createProduct = (data: any) => api.post('/api/products/', data)
export const updateProduct = (id: number, data: any) => api.put(`/api/products/${id}`, data)
export const deleteProduct = (id: number) => api.delete(`/api/products/${id}`)

// Customers
export const getCustomers = () => api.get('/api/customers/')
export const createCustomer = (data: any) => api.post('/api/customers/', data)
export const deleteCustomer = (id: number) => api.delete(`/api/customers/${id}`)

// Orders
export const getOrders = () => api.get('/api/orders/')
export const createOrder = (data: any) => api.post('/api/orders/', data)
export const deleteOrder = (id: number) => api.delete(`/api/orders/${id}`)
export const updateOrderStatus = (id: number, status: string) =>
  api.patch(`/api/orders/${id}/status?status=${status}`)