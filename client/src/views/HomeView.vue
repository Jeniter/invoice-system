<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { uploadInvoice, getInvoiceImageUrl } from '../api/invoice'

const uploading = ref(false)
const result = ref(null)
const uploadedId = ref(null)

// 字段中文映射
const fieldLabels = {
  invoice_code: '发票代码',
  invoice_number: '发票号码',
  invoice_date: '开票日期',
  invoice_type: '发票类型',
  buyer_name: '购买方名称',
  buyer_tax_no: '购买方纳税人识别号',
  seller_name: '销售方名称',
  seller_tax_no: '销售方纳税人识别号',
  amount: '金额(不含税)',
  tax_amount: '税额',
  total_amount: '价税合计',
  remarks: '备注'
}

function beforeUpload(file) {
  const isImage = /\.(jpe?g|png|bmp|webp)$/i.test(file.name)
  if (!isImage) {
    ElMessage.error('仅支持 JPG/PNG/BMP/WEBP 图片格式')
    return false
  }
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('图片大小不能超过 10MB')
    return false
  }
  return true
}

async function handleUpload(options) {
  uploading.value = true
  result.value = null
  try {
    const res = await uploadInvoice(options.file)
    if (res.data.code === 200) {
      result.value = res.data.data
      uploadedId.value = res.data.data.id
      ElMessage.success('发票识别成功！')
    } else {
      ElMessage.error(res.data.message || '识别失败')
    }
  } catch (err) {
    ElMessage.error('上传失败: ' + (err.response?.data?.message || err.message))
  } finally {
    uploading.value = false
  }
}

function formatValue(key, value) {
  if (value === null || value === undefined) return '未识别'
  if (['amount', 'tax_amount', 'total_amount'].includes(key)) {
    return '¥ ' + Number(value).toFixed(2)
  }
  return value
}
</script>

<template>
  <div>
    <!-- 上传区域 -->
    <div class="upload-area">
      <el-card shadow="hover">
        <template #header>
          <div style="display: flex; align-items: center; gap: 8px; color: var(--pink-text);">
            <el-icon :size="20" color="#E8677D"><Upload /></el-icon>
            <span style="font-weight: 600;">上传发票图片</span>
          </div>
        </template>
        <el-upload
          drag
          :auto-upload="true"
          :show-file-list="false"
          :http-request="handleUpload"
          :before-upload="beforeUpload"
          accept=".jpg,.jpeg,.png,.bmp,.webp"
        >
          <div v-if="uploading" style="padding: 70px 0;">
            <el-icon class="el-icon--loading" :size="56" color="#E8677D"><Loading /></el-icon>
            <div style="margin-top: 20px; color: var(--pink-text-light); font-size: 17px;">AI 正在识别发票中，请稍候...</div>
          </div>
          <div v-else style="padding: 70px 0;">
            <el-icon :size="64" color="#F2A6B3"><UploadFilled /></el-icon>
            <div style="margin-top: 20px; color: var(--pink-text); font-size: 17px;">
              将发票图片拖拽到此处，或 <em style="color: #E8677D; font-style: normal; font-weight: 600;">点击上传</em>
            </div>
            <div style="margin-top: 12px; color: var(--pink-text-light); font-size: 14px;">支持 JPG / PNG / BMP / WEBP 格式，最大 10MB</div>
          </div>
        </el-upload>
      </el-card>
    </div>

    <!-- 识别结果 -->
    <div v-if="result" class="result-card">
      <el-card shadow="hover">
        <template #header>
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 8px; color: var(--pink-text);">
              <el-icon :size="20" color="#E8677D"><SuccessFilled /></el-icon>
              <span style="font-weight: 600;">识别结果</span>
            </div>
            <el-tag effect="dark" round style="background-color: #E8677D; border-color: #E8677D;">识别成功</el-tag>
          </div>
        </template>

        <!-- 发票图片预览 -->
        <div v-if="uploadedId" style="text-align: center; margin-bottom: 24px;">
          <el-image
            :src="getInvoiceImageUrl(uploadedId)"
            :preview-src-list="[getInvoiceImageUrl(uploadedId)]"
            fit="contain"
            style="max-height: 300px; border-radius: 10px; border: 2px solid var(--pink-border);"
          />
        </div>

        <el-descriptions :column="2" border>
          <el-descriptions-item
            v-for="(label, key) in fieldLabels"
            :key="key"
            :label="label"
          >
            <span :style="['amount','tax_amount','total_amount'].includes(key) ? 'color: #E8677D; font-weight: 700;' : ''">
              {{ formatValue(key, result[key]) }}
            </span>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>
    </div>
  </div>
</template>
