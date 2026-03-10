<template>
  <div class="job-verify-page">
    <el-card>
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
        <el-table-column prop="createTime" label="提交时间" width="180" />
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button type="success" link @click="handleApprove(row)">通过</el-button>
            <el-button type="danger" link @click="handleReject(row)">拒绝</el-button>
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
    
    <el-dialog v-model="dialogVisible" title="职位审核" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="职位名称" :span="2">{{ currentJob.title }}</el-descriptions-item>
        <el-descriptions-item label="公司">{{ currentJob.companyName }}</el-descriptions-item>
        <el-descriptions-item label="薪资">{{ currentJob.salaryMin }}-{{ currentJob.salaryMax }}K</el-descriptions-item>
        <el-descriptions-item label="城市">{{ currentJob.city }}</el-descriptions-item>
        <el-descriptions-item label="经验">{{ currentJob.experienceMin }}-{{ currentJob.experienceMax }}年</el-descriptions-item>
        <el-descriptions-item label="学历">{{ currentJob.education }}</el-descriptions-item>
        <el-descriptions-item label="职位类型">{{ currentJob.jobType === 0 ? '全职' : currentJob.jobType === 1 ? '兼职' : '实习' }}</el-descriptions-item>
        <el-descriptions-item label="职位描述" :span="2">
          <div style="white-space: pre-wrap;">{{ currentJob.description }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="任职要求" :span="2">
          <div style="white-space: pre-wrap;">{{ currentJob.requirements }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="福利待遇" :span="2">
          <div style="white-space: pre-wrap;">{{ currentJob.benefits }}</div>
        </el-descriptions-item>
      </el-descriptions>
      
      <div style="margin-top: 20px;">
        <el-input
          v-model="verifyRemark"
          type="textarea"
          :rows="3"
          placeholder="请输入审核备注（拒绝时必填）"
        />
      </div>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="danger" @click="handleReject(currentJob)">拒绝</el-button>
        <el-button type="success" @click="handleApprove(currentJob)">通过</el-button>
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
const currentJob = ref({})
const verifyRemark = ref('')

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
      url: '/admin/job/verify/list',
      params: {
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

const handleSizeChange = () => {
  loadData()
}

const handlePageChange = () => {
  loadData()
}

const handleView = (row) => {
  currentJob.value = row
  verifyRemark.value = ''
  dialogVisible.value = true
}

const handleApprove = async (row) => {
  await ElMessageBox.confirm('确定通过该职位吗？', '提示', {
    type: 'success'
  })
  
  try {
    await request({
      url: `/admin/job/${row.id}/verify`,
      method: 'post',
      data: {
        status: 1,
        remark: verifyRemark.value
      }
    })
    
    ElMessage.success('审核通过')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}

const handleReject = async (row) => {
  if (!verifyRemark.value) {
    ElMessage.warning('请输入拒绝原因')
    return
  }
  
  await ElMessageBox.confirm('确定拒绝该职位吗？', '提示', {
    type: 'warning'
  })
  
  try {
    await request({
      url: `/admin/job/${row.id}/verify`,
      method: 'post',
      data: {
        status: 2,
        remark: verifyRemark.value
      }
    })
    
    ElMessage.success('已拒绝')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error(error)
  }
}
</script>
