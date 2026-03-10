<template>
  <div class="company-verify-page">
    <el-card>
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="公司名称" min-width="150" />
        <el-table-column prop="legalPerson" label="法人代表" width="100" />
        <el-table-column prop="creditCode" label="信用代码" width="180" />
        <el-table-column prop="industry" label="行业" width="100" />
        <el-table-column prop="createTime" label="申请时间" width="180" />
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
    
    <el-dialog v-model="dialogVisible" title="企业认证详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="公司名称" :span="2">{{ currentCompany.name }}</el-descriptions-item>
        <el-descriptions-item label="法人代表">{{ currentCompany.legalPerson }}</el-descriptions-item>
        <el-descriptions-item label="信用代码">{{ currentCompany.creditCode }}</el-descriptions-item>
        <el-descriptions-item label="行业">{{ currentCompany.industry }}</el-descriptions-item>
        <el-descriptions-item label="规模">{{ currentCompany.scale }}</el-descriptions-item>
        <el-descriptions-item label="城市">{{ currentCompany.city }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ currentCompany.address }}</el-descriptions-item>
        <el-descriptions-item label="公司简介" :span="2">{{ currentCompany.introduction }}</el-descriptions-item>
      </el-descriptions>
      
      <div v-if="currentCompany.businessLicense" style="margin-top: 20px;">
        <div style="margin-bottom: 10px; font-weight: bold;">营业执照：</div>
        <el-image 
          :src="currentCompany.businessLicense" 
          :preview-src-list="[currentCompany.businessLicense]"
          style="max-width: 100%;"
        />
      </div>
      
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
        <el-button type="danger" @click="handleReject(currentCompany)">拒绝</el-button>
        <el-button type="success" @click="handleApprove(currentCompany)">通过</el-button>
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
const currentCompany = ref({})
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
      url: '/admin/company/verify/list',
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
  currentCompany.value = row
  verifyRemark.value = ''
  dialogVisible.value = true
}

const handleApprove = async (row) => {
  await ElMessageBox.confirm('确定通过该企业的认证申请吗？', '提示', {
    type: 'success'
  })
  
  try {
    await request({
      url: `/admin/company/${row.id}/verify`,
      method: 'post',
      data: {
        status: 2,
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
  
  await ElMessageBox.confirm('确定拒绝该企业的认证申请吗？', '提示', {
    type: 'warning'
  })
  
  try {
    await request({
      url: `/admin/company/${row.id}/verify`,
      method: 'post',
      data: {
        status: 3,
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
