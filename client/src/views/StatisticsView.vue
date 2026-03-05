<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getStatistics } from '../api/invoice'

const searchForm = ref({
  dateRange: [],
  keyword: ''
})

const stats = ref({
  totalCount: 0,
  totalAmount: 0,
  totalAmountWithoutTax: 0,
  totalTaxAmount: 0
})

const loading = ref(false)

async function fetchStatistics() {
  loading.value = true
  try {
    const params = {
      keyword: searchForm.value.keyword || undefined,
      startDate: searchForm.value.dateRange?.[0] || undefined,
      endDate: searchForm.value.dateRange?.[1] || undefined
    }
    const res = await getStatistics(params)
    if (res.data.code === 200) {
      stats.value = res.data.data
    }
  } catch (err) {
    ElMessage.error('统计查询失败: ' + err.message)
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  fetchStatistics()
}

function formatMoney(val) {
  return '¥ ' + Number(val || 0).toFixed(2)
}

onMounted(() => {
  fetchStatistics()
})
</script>

<template>
  <div v-loading="loading">
    <!-- 筛选栏 -->
    <el-card shadow="never" style="margin-bottom: 20px; font-size: 20px;">
      <el-form :model="searchForm" inline size="large">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 300px;"
          />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索发票号/购买方/销售方..."
            clearable
            style="width: 280px;"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" @click="handleSearch">
            <el-icon><Search /></el-icon>统计查询
          </el-button>
          <el-button size="large" @click="searchForm.dateRange = []; searchForm.keyword = ''; handleSearch()"
            style="border-color: var(--pink-border); color: var(--pink-text-light);">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-number" style="color: #E8677D;">{{ stats.totalCount }}</div>
            <div class="stat-label">发票张数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-number" style="color: #D4566C;">{{ formatMoney(stats.totalAmount) }}</div>
            <div class="stat-label">价税合计总额</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-number" style="color: #F2A6B3;">{{ formatMoney(stats.totalAmountWithoutTax) }}</div>
            <div class="stat-label">不含税金额总计</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-number" style="color: #B07080;">{{ formatMoney(stats.totalTaxAmount) }}</div>
            <div class="stat-label">税额总计</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
