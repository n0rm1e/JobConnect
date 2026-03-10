const app = getApp()
const { request, isLoggedIn, getToken } = require('../../../utils/request')

Page({
  data: {
    job: null,
    loading: true,
    isFavorite: false
  },
  
  onLoad(options) {
    if (options.id) {
      this.loadJobDetail(options.id)
    }
  },
  
  async loadJobDetail(id) {
    this.setData({ loading: true })
    
    try {
      const res = await request({
        url: `/job/${id}`
      })
      
      const job = res.data || res
      
      this.setData({
        job: job,
        loading: false
      })
      
      wx.setNavigationBarTitle({
        title: job?.title || '职位详情'
      })
      
      if (isLoggedIn()) {
        this.checkFavorite(id)
        this.addHistory(id)
      }
    } catch (error) {
      console.error('加载职位详情失败', error)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },
  
  async checkFavorite(jobId) {
    try {
      const res = await request({
        url: `/favorite/check/1/${jobId}`
      })
      this.setData({ isFavorite: res.data || false })
    } catch (error) {
      console.error('检查收藏状态失败', error)
    }
  },
  
  async addHistory(jobId) {
    try {
      await request({
        url: `/history/1/${jobId}`,
        method: 'POST'
      })
    } catch (error) {
      console.error('添加浏览记录失败', error)
    }
  },
  
  onChat() {
    if (!isLoggedIn()) {
      wx.navigateTo({
        url: '/pages/user/login/login'
      })
      return
    }
    
    const { job } = this.data
    
    wx.navigateTo({
      url: `/pages/chat/detail/detail?jobId=${job.id}&hrId=${job.hrId}`
    })
  },
  
  onApply() {
    if (!isLoggedIn()) {
      wx.navigateTo({
        url: '/pages/user/login/login'
      })
      return
    }
    
    wx.showActionSheet({
      itemList: ['选择简历投递'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.selectResume()
        }
      }
    })
  },
  
  async selectResume() {
    try {
      const res = await request({
        url: '/resume/my'
      })
      
      const resumes = res.data || []
      
      if (resumes.length === 0) {
        wx.showModal({
          title: '提示',
          content: '您还没有创建简历，是否立即创建？',
          success: (modalRes) => {
            if (modalRes.confirm) {
              wx.navigateTo({
                url: '/pages/resume/edit/edit'
              })
            }
          }
        })
        return
      }
      
      const resumeNames = resumes.map(r => r.title || r.name)
      
      wx.showActionSheet({
        itemList: resumeNames,
        success: async (actionRes) => {
          const selectedResume = resumes[actionRes.tapIndex]
          await this.submitApply(selectedResume.id)
        }
      })
    } catch (error) {
      console.error('获取简历失败', error)
    }
  },
  
  async submitApply(resumeId) {
    const { job } = this.data
    
    try {
      await request({
        url: `/apply/job/${job.id}/resume/${resumeId}`,
        method: 'POST'
      })
      
      wx.showToast({ title: '投递成功', icon: 'success' })
    } catch (error) {
      console.error('投递失败', error)
      wx.showToast({ title: error.message || '投递失败', icon: 'none' })
    }
  },
  
  async onToggleFavorite() {
    if (!isLoggedIn()) {
      wx.navigateTo({
        url: '/pages/user/login/login'
      })
      return
    }
    
    const { job, isFavorite } = this.data
    
    try {
      if (isFavorite) {
        await request({
          url: `/favorite/1/${job.id}`,
          method: 'DELETE'
        })
        wx.showToast({ title: '已取消收藏', icon: 'success' })
      } else {
        await request({
          url: `/favorite/1/${job.id}`,
          method: 'POST'
        })
        wx.showToast({ title: '已收藏', icon: 'success' })
      }
      
      this.setData({ isFavorite: !isFavorite })
    } catch (error) {
      wx.showToast({ title: error.message || '操作失败', icon: 'none' })
    }
  },
  
  onShare() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
  },
  
  onShareAppMessage() {
    const { job } = this.data
    return {
      title: `${job.title} - ${job.company?.name}`,
      path: `/pages/job/detail/detail?id=${job.id}`
    }
  }
})
