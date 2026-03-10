<template>
  <div class="report-page">
    <el-card>
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="待处理" :value="0" />
            <el-option label="处理中" :value="1" />
            <el-option label="已处理" :value="2" />
            <el-option label="已驳回" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="targetType" label="举报类型" width="100">
          <template #default="{ row }">
            {{ getTargetTypeName(row.targetType) }}
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="举报原因" min-width="150" />
        <el-table-column prop="reporterName" label="举报人" width="100" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusName(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="举报时间" width="180" />
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button 
              v-if="row.status === 0" 
              type="success" 
              link 
              @click="handleProcess(row)"
            >
              处理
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
    
    <el-dialog v-model="dialogVisible" title="举报详情" width="600px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="举报类型">{{ getTargetTypeName(currentReport.targetType) }}</el-descriptions-item>
        <el-descriptions-item label="举报原因">{{ currentReport.reason }}</el-descriptions-item>
        <el-descriptions-item label="详细描述">{{ currentReport.description }}</el-descriptions-item>
        <el-descriptions-item label="举报人">{{ currentReport.reporterName }}</el-descriptions-item>
        <el-descriptions-item label="举报时间">{{ currentReport.createTime }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">{{ getStatusName(currentReport.status) }}</el-descriptions-item>
        <el-descriptions-item v-if="currentReport.handleResult" label="处理结果">
          {{ currentReport.handleResult }}
        </el-descriptions-item>
      </el-descriptions>
      
      <div v-if="currentReport.images" style="margin-top: 20px;">
        <div style="margin-bottom: 10px;">图片证据：</div>
        <el-image 
          v-for="(img, index) in JSON.parse(currentReport.images)" 
          :key="index"
          :src="img" 
          :preview-src-list="JSON.parse(currentReport.images)"
          style="width: 100px; height: 100px; margin-right: 10px;"
          fit="cover"
        />
      </div>
      
      <div v-if="currentReport.status === 0" style="margin-top: 20px;">
        <el-input
          v-model="handleResult"
          type="textarea"
          :rows="3"
          placeholder="请输入处理结果"
        />
      </div>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button v-if="currentReport.status === 0" type="danger" @click="handleReject(currentReport)">驳回</el-button>
        <el-button v-if="currentReport.status === 0" type="success" @click="handleResolve(currentReport)">处理完成</el-button>
      </template>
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
const currentReport = ref({})
const handleResult = ref('')

const searchForm = reactive({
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
      url: '/admin/report/list',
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
  currentReport.value = row
  handleResult.value = ''
  dialogVisible.value = true
}

const handleProcess = (row) => {
  handleView(row)
}

const handleReject = async (row) => {
  if (!handleResult.value) {
    ElMessage.warning('请输入驳回原因')
    return
  }
  
  await ElMessageBox.confirm('确定驳回该举报吗？', '提示', {
    type: 'warning'
  })
  
  try {
    await request({
      url: `/admin/report/${row.id}/handle`,
      method: 'post',
      data: {
        status: 3,
        result: handleResult.value
      }
    })
    
    ElMessage.success('已驳回')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const handleResolve = async (row) => {
  if (!handleResult.value) {
    ElMessage.warning('请输入处理结果')
    return
  }
  
  await ElMessageBox.confirm('确定处理完成吗？', '提示', {
    type: 'success'
  })
  
  try {
    await request({
      url: `/admin/report/${row.id}/handle`,
      method: 'post',
      data: {
        status: 2,
        result: handleResult.value
      }
    })
    
    ElMessage.success('处理完成')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const getTargetTypeName = (type) => {
  const map = { 1: '职位', 2: '用户', 3: '公司', 4: '简历' }
  return map[type] || '未知'
}

const getStatusName = (status) => {
  const map = { 0: '待处理', 1: '处理中', 2: '已处理', 3: '已驳回' }
  return map[status] || '未知'
}

const getStatusType = (status) => {
  const map = { 0: 'danger', 1: 'warning', 2: 'success', 3: 'info' }
  return map[status] || ''
}
</script>
