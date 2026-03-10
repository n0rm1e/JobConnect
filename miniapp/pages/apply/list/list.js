const app = getApp()
const { request, isLoggedIn } = require('../../utils/request')

Page({
  data: {
    applies: [],
    loading: true,
    statusMap: {
      0: '已投递',
      1: '已查看',
      2: '待沟通',
      3: '面试中',
      4: '已拒绝',
      5: '已录用',
      6: '已过期'
    }
  },
  
  onLoad() {
    if (!isLoggedIn()) {
      wx.navigateTo({ url: '/pages/user/login/login' })
      return
    }
    this.loadApplies()
  },
  
  onShow() {
    if (isLoggedIn()) {
      this.loadApplies()
    }
  },
  
  onPullDownRefresh() {
    this.loadApplies().then(() => {
      wx.stopPullDownRefresh()
    })
  },
  
  async loadApplies() {
    this.setData({ loading: true })
    
    try {
      const res = await request({
        url: '/apply/my'
      })
      
      const applies = res.data || res || []
      
      this.setData({
        applies: applies,
        loading: false
      })
    } catch (error) {
      console.error('加载投递记录失败', error)
      this.setData({ 
        applies: [],
        loading: false 
      })
    }
  },
  
  onJobTap(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/job/detail/detail?id=${id}`
    })
  },
  
  getStatusClass(status) {
    const classMap = {
      0: 'status-pending',
      1: 'status-viewed',
      2: 'status-chat',
      3: 'status-interview',
      4: 'status-rejected',
      5: 'status-hired',
      6: 'status-expired'
    }
    return classMap[status] || 'status-pending'
  }
})
