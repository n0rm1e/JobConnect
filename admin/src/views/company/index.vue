<template>
  <div class="company-page">
    <el-card>
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="公司名称">
          <el-input v-model="searchForm.name" placeholder="请输入公司名称" clearable />
        </el-form-item>
        <el-form-item label="行业">
          <el-select v-model="searchForm.industry" placeholder="全部" clearable>
            <el-option label="互联网" value="互联网" />
            <el-option label="金融" value="金融" />
            <el-option label="教育" value="教育" />
            <el-option label="医疗" value="医疗" />
          </el-select>
        </el-form-item>
        <el-form-item label="认证状态">
          <el-select v-model="searchForm.verifyStatus" placeholder="全部" clearable>
            <el-option label="未认证" :value="0" />
            <el-option label="审核中" :value="1" />
            <el-option label="已认证" :value="2" />
            <el-option label="认证失败" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="公司名称" min-width="150" />
        <el-table-column prop="industry" label="行业" width="100" />
        <el-table-column prop="scale" label="规模" width="100" />
        <el-table-column prop="city" label="城市" width="80" />
        <el-table-column prop="verifyStatus" label="认证状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getVerifyStatusType(row.verifyStatus)">
              {{ getVerifyStatusName(row.verifyStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="jobCount" label="职位数" width="80" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button 
              v-if="row.verifyStatus === 1" 
              type="success" 
              link 
              @click="handleVerify(row)"
            >
              审核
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
    
    <el-dialog v-model="dialogVisible" title="企业详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="公司名称" :span="2">{{ currentCompany.name }}</el-descriptions-item>
        <el-descriptions-item label="简称">{{ currentCompany.shortName }}</el-descriptions-item>
        <el-descriptions-item label="行业">{{ currentCompany.industry }}</el-descriptions-item>
        <el-descriptions-item label="规模">{{ currentCompany.scale }}</el-descriptions-item>
        <el-descriptions-item label="融资阶段">{{ currentCompany.stage }}</el-descriptions-item>
        <el-descriptions-item label="城市">{{ currentCompany.city }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ currentCompany.address }}</el-descriptions-item>
        <el-descriptions-item label="官网">{{ currentCompany.website }}</el-descriptions-item>
        <el-descriptions-item label="认证状态">{{ getVerifyStatusName(currentCompany.verifyStatus) }}</el-descriptions-item>
        <el-descriptions-item label="法人代表">{{ currentCompany.legalPerson }}</el-descriptions-item>
        <el-descriptions-item label="信用代码">{{ currentCompany.creditCode }}</el-descriptions-item>
        <el-descriptions-item label="公司简介" :span="2">{{ currentCompany.introduction }}</el-descriptions-item>
      </el-descriptions>
      
      <div v-if="currentCompany.businessLicense" style="margin-top: 20px;">
        <div style="margin-bottom: 10px;">营业执照：</div>
        <el-image 
          :src="currentCompany.businessLicense" 
          :preview-src-list="[currentCompany.businessLicense]"
          style="max-width: 300px;"
        />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

const loading = ref(false)
const dialogVisible = ref(false)
const tableData = ref([])
const currentCompany = ref({})

const searchForm = reactive({
  name: '',
  industry: '',
  verifyStatus: null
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
      url: '/admin/company/list',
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
  searchForm.name = ''
  searchForm.industry = ''
  searchForm.verifyStatus = null
  handleSearch()
}

const handleSizeChange = () => {
  loadData()
}

const handlePageChange = () => {
  loadData()
}

const handleView = (row) => {
  currentCompany.value = row
  dialogVisible.value = true
}

const handleVerify = (row) => {
  
}

const getVerifyStatusName = (status) => {
  const map = { 0: '未认证', 1: '审核中', 2: '已认证', 3: '认证失败' }
  return map[status] || '未知'
}

const getVerifyStatusType = (status) => {
  const map = { 0: 'info', 1: 'warning', 2: 'success', 3: 'danger' }
  return map[status] || ''
}
</script>
