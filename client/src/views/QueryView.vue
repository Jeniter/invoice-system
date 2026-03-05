<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getInvoiceList, getInvoiceDetail, getInvoiceImageUrl, deleteInvoice } from '../api/invoice'

// 搜索参数
const searchForm = ref({
  dateRange: [],
  keyword: ''
})

// 表格数据
const tableData = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref(null)
const detailImageUrl = ref('')

// 查询
async function fetchData() {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined,
      startDate: searchForm.value.dateRange?.[0] || undefined,
      endDate: searchForm.value.dateRange?.[1] || undefined
    }
    const res = await getInvoiceList(params)
    if (res.data.code === 200) {
      tableData.value = res.data.data.list
      total.value = res.data.data.total
    }
  } catch (err) {
    ElMessage.error('查询失败: ' + err.message)
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  currentPage.value = 1
  fetchData()
}

function handlePageChange(page) {
  currentPage.value = page
  fetchData()
}

function handleSizeChange(size) {
  pageSize.value = size
  currentPage.value = 1
  fetchData()
}

// 查看详情
async function handleDetail(row) {
  try {
    const res = await getInvoiceDetail(row.id)
    if (res.data.code === 200) {
      detailData.value = res.data.data
      detailImageUrl.value = getInvoiceImageUrl(row.id)
      detailVisible.value = true
    }
  } catch (err) {
    ElMessage.error('获取详情失败: ' + err.message)
  }
}

// 删除
async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除这张发票吗？', '提示', { type: 'warning' })
    const res = await deleteInvoice(row.id)
    if (res.data.code === 200) {
      ElMessage.success('删除成功')
      fetchData()
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('删除失败: ' + err.message)
    }
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '-'
  return dateStr.substring(0, 10)
}

function formatMoney(val) {
  if (val === null || val === undefined) return '-'
  return '¥ ' + Number(val).toFixed(2)
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div>
    <!-- 搜索栏 -->
    <el-card shadow="never" style="margin-bottom: 16px; font-size: 20px;">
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
            style="width: 300px;"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" @click="handleSearch">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button size="large" @click="searchForm.dateRange = []; searchForm.keyword = ''; handleSearch()"
            style="border-color: var(--pink-border); color: var(--pink-text-light);">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card shadow="never">
      <el-table :data="tableData" v-loading="loading" stripe style="width: 100%;">
        <el-table-column prop="invoice_number" label="发票号码" min-width="130" />
        <el-table-column prop="invoice_date" label="开票日期" width="110" :formatter="(r) => formatDate(r.invoice_date)" />
        <el-table-column prop="invoice_type" label="发票类型" min-width="140" show-overflow-tooltip />
        <el-table-column prop="buyer_name" label="购买方" min-width="150" show-overflow-tooltip />
        <el-table-column prop="seller_name" label="销售方" min-width="150" show-overflow-tooltip />
        <el-table-column prop="total_amount" label="价税合计" width="120" align="right">
          <template #default="{ row }">
            <span style="color: #E8677D; font-weight: 700;">{{ formatMoney(row.total_amount) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link size="small" @click="handleDetail(row)" style="color: #E8677D;">
              <el-icon><View /></el-icon>详情
            </el-button>
            <el-button link size="small" @click="handleDelete(row)" style="color: var(--pink-text-light);">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div style="display: flex; justify-content: flex-end; margin-top: 16px;">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="发票详情" width="700px" top="5vh">
      <template v-if="detailData">
        <!-- 发票图片 -->
        <div style="text-align: center; margin-bottom: 24px;">
          <el-image
            :src="detailImageUrl"
            :preview-src-list="[detailImageUrl]"
            fit="contain"
            style="max-height: 350px; border-radius: 10px; border: 2px solid var(--pink-border);"
          />
        </div>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="发票代码">{{ detailData.invoice_code || '-' }}</el-descriptions-item>
          <el-descriptions-item label="发票号码">{{ detailData.invoice_number || '-' }}</el-descriptions-item>
          <el-descriptions-item label="开票日期">{{ formatDate(detailData.invoice_date) }}</el-descriptions-item>
          <el-descriptions-item label="发票类型">{{ detailData.invoice_type || '-' }}</el-descriptions-item>
          <el-descriptions-item label="购买方名称">{{ detailData.buyer_name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="购买方税号">{{ detailData.buyer_tax_no || '-' }}</el-descriptions-item>
          <el-descriptions-item label="销售方名称">{{ detailData.seller_name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="销售方税号">{{ detailData.seller_tax_no || '-' }}</el-descriptions-item>
          <el-descriptions-item label="金额(不含税)">
            <span style="color: #E8677D; font-weight: 700;">{{ formatMoney(detailData.amount) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="税额">
            <span style="color: #F2A6B3; font-weight: 600;">{{ formatMoney(detailData.tax_amount) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="价税合计" :span="2">
            <span style="color: #E8677D; font-weight: 700; font-size: 20px;">{{ formatMoney(detailData.total_amount) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ detailData.remarks || '-' }}</el-descriptions-item>
        </el-descriptions>
      </template>
    </el-dialog>
  </div>
</template>
