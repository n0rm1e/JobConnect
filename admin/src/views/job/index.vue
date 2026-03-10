<template>
  <div class="job-page">
    <el-card>
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="职位名称" clearable />
        </el-form-item>
        <el-form-item label="城市">
          <el-select v-model="searchForm.city" placeholder="全部" clearable>
            <el-option label="北京" value="北京" />
            <el-option label="上海" value="上海" />
            <el-option label="广州" value="广州" />
            <el-option label="深圳" value="深圳" />
            <el-option label="杭州" value="杭州" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="待审核" :value="0" />
            <el-option label="招聘中" :value="1" />
            <el-option label="已关闭" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="职位名称" min-width="150" />
        <el-table-column prop="companyName" label="公司" width="150" />
        <el-table-column label="薪资" width="120">
          <template #default="{ row }">
            {{ row.salaryMin }}-{{ row.salaryMax }}K
          </template>
        </el-table-column>
        <el-table-column prop="city" label="城市" width="80" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusName(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="viewCount" label="浏览" width="80" />
        <el-table-column prop="applyCount" label="投递" width="80" />
        <el-table-column prop="publishTime" label="发布时间" width="180" />
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button 
              v-if="row.status === 1" 
              type="danger" 
              link 
              @click="handleOffline(row)"
            >
              下架
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
    
    <el-dialog v-model="dialogVisible" title="职位详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="职位名称" :span="2">{{ currentJob.title }}</el-descriptions-item>
        <el-descriptions-item label="公司">{{ currentJob.companyName }}</el-descriptions-item>
        <el-descriptions-item label="薪资">{{ currentJob.salaryMin }}-{{ currentJob.salaryMax }}K</el-descriptions-item>
        <el-descriptions-item label="城市">{{ currentJob.city }}</el-descriptions-item>
        <el-descriptions-item label="经验">{{ currentJob.experienceMin }}-{{ currentJob.experienceMax }}年</el-descriptions-item>
        <el-descriptions-item label="学历">{{ currentJob.education }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ getStatusName(currentJob.status) }}</el-descriptions-item>
        <el-descriptions-item label="职位描述" :span="2">
          <div style="white-space: pre-wrap;">{{ currentJob.description }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="任职要求" :span="2">
          <div style="white-space: pre-wrap;">{{ currentJob.requirements }}</div>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'

const loading = ref(false)
const dialogVisible = ref(false)
const tableData = ref([])
const currentJob = ref({})

const searchForm = reactive({
  keyword: '',
  city: '',
  status: null
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

onMounted(() => {
  loadData()
})

const loadData = async () => {
  loading.value = true
  
  try {
    const res = await request({
      url: '/admin/job/list',
      params: {
        ...searchForm,
        page: pagination.page,
        size: pagination.size
      }
    })
    
    tableData.value = res.data?.records || []
    pagination.total = res.data?.total || 0
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.city = ''
  searchForm.status = null
  handleSearch()
}

const handleSizeChange = () => {
  loadData()
}

const handlePageChange = () => {
  loadData()
}

const handleView = (row) => {
  currentJob.value = row
  dialogVisible.value = true
}

const handleOffline = async (row) => {
  await ElMessageBox.confirm('确定要下架该职位吗？', '提示', {
    type: 'warning'
  })
  
  try {
    await request({
      url: `/admin/job/${row.id}/offline`,
      method: 'post'
    })
    
    ElMessage.success('下架成功')
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const getStatusName = (status) => {
  const map = { 0: '待审核', 1: '招聘中', 2: '已关闭', 3: '已下架' }
  return map[status] || '未知'
}

const getStatusType = (status) => {
  const map = { 0: 'warning', 1: 'success', 2: 'info', 3: 'danger' }
  return map[status] || ''
}
</script>
