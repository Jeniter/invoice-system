import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000 // AI识别可能较慢，设60秒超时
})

// 上传发票图片
export function uploadInvoice(file) {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/invoices/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

// 查询发票列表
export function getInvoiceList(params) {
  return api.get('/invoices', { params })
}

// 获取发票详情
export function getInvoiceDetail(id) {
  return api.get(`/invoices/${id}`)
}

// 获取发票图片URL
export function getInvoiceImageUrl(id) {
  return `/api/invoices/${id}/image`
}

// 统计汇总
export function getStatistics(params) {
  return api.get('/invoices/statistics/summary', { params })
}

// 删除发票
export function deleteInvoice(id) {
  return api.delete(`/invoices/${id}`)
}
