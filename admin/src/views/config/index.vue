<template>
  <div class="config-page">
    <el-card>
      <template #header>
        <span>系统配置</span>
      </template>
      
      <el-form :model="configForm" label-width="120px" style="max-width: 600px;">
        <el-form-item label="网站名称">
          <el-input v-model="configForm.siteName" />
        </el-form-item>
        
        <el-form-item label="网站Logo">
          <el-upload
            action="/api/upload"
            :show-file-list="false"
            :on-success="handleLogoUpload"
          >
            <el-image 
              v-if="configForm.siteLogo" 
              :src="configForm.siteLogo" 
              style="width: 100px; height: 100px;"
            />
            <el-button v-else type="primary">上传Logo</el-button>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="网站描述">
          <el-input v-model="configForm.siteDescription" type="textarea" :rows="3" />
        </el-form-item>
        
        <el-form-item label="验证码有效期">
          <el-input-number v-model="configForm.verifyCodeExpire" :min="60" :max="600" />
          <span style="margin-left: 10px;">秒</span>
        </el-form-item>
        
        <el-form-item label="最大简历数量">
          <el-input-number v-model="configForm.maxResumeCount" :min="1" :max="10" />
        </el-form-item>
        
        <el-form-item label="最大职位数量">
          <el-input-number v-model="configForm.maxJobCount" :min="10" :max="100" />
        </el-form-item>
        
        <el-form-item label="每日投递上限">
          <el-input-number v-model="configForm.maxApplyCount" :min="10" :max="500" />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存配置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card style="margin-top: 20px;">
      <template #header>
        <span>敏感词管理</span>
      </template>
      
      <div style="margin-bottom: 20px;">
        <el-input
          v-model="newSensitiveWord"
          placeholder="输入敏感词"
          style="width: 200px; margin-right: 10px;"
        />
        <el-button type="primary" @click="addSensitiveWord">添加</el-button>
      </div>
      
      <el-table :data="sensitiveWords" stripe>
        <el-table-column prop="word" label="敏感词" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="level" label="级别" width="80">
          <template #default="{ row }">
            <el-tag :type="row.level === 3 ? 'danger' : row.level === 2 ? 'warning' : ''">
              {{ row.level === 3 ? '高' : row.level === 2 ? '中' : '低' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="danger" link @click="removeSensitiveWord(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

const configForm = reactive({
  siteName: 'JobConnect招聘平台',
  siteLogo: '',
  siteDescription: '一个类似BOSS直聘的招聘平台',
  verifyCodeExpire: 300,
  maxResumeCount: 5,
  maxJobCount: 50,
  maxApplyCount: 100
})

const sensitiveWords = ref([
  { id: 1, word: '兼职', category: '广告', level: 2 },
  { id: 2, word: '代聊', category: '违规', level: 3 },
  { id: 3, word: '刷单', category: '违规', level: 3 }
])

const newSensitiveWord = ref('')

onMounted(() => {
  loadConfig()
})

const loadConfig = async () => {
  try {
    const res = await request({
      url: '/admin/config/list'
    })
    
    if (res.data) {
      res.data.forEach(item => {
        if (configForm.hasOwnProperty(item.configKey)) {
          configForm[item.configKey] = item.configValue
        }
      })
    }
  } catch (error) {
    console.error(error)
  }
}

const handleSave = async () => {
  try {
    await request({
      url: '/admin/config/save',
      method: 'post',
      data: configForm
    })
    
    ElMessage.success('保存成功')
  } catch (error) {
    console.error(error)
  }
}

const handleLogoUpload = (response) => {
  if (response.code === 0) {
    configForm.siteLogo = response.data
    ElMessage.success('上传成功')
  }
}

const addSensitiveWord = async () => {
  if (!newSensitiveWord.value) {
    ElMessage.warning('请输入敏感词')
    return
  }
  
  try {
    await request({
      url: '/admin/sensitive-word/add',
      method: 'post',
      data: {
        word: newSensitiveWord.value,
        category: '其他',
        level: 1
      }
    })
    
    sensitiveWords.value.push({
      id: Date.now(),
      word: newSensitiveWord.value,
      category: '其他',
      level: 1
    })
    
    newSensitiveWord.value = ''
    ElMessage.success('添加成功')
  } catch (error) {
    console.error(error)
  }
}

const removeSensitiveWord = async (row) => {
  try {
    await request({
      url: `/admin/sensitive-word/${row.id}`,
      method: 'delete'
    })
    
    sensitiveWords.value = sensitiveWords.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  } catch (error) {
    console.error(error)
  }
}
</script>
