const app = getApp()
const { request, isLoggedIn } = require('../../utils/request')

Page({
  data: {
    histories: [],
    loading: true
  },
  
  onLoad() {
    if (!isLoggedIn()) {
      wx.navigateTo({ url: '/pages/user/login/login' })
      return
    }
    this.loadHistories()
  },
  
  onShow() {
    if (isLoggedIn()) {
      this.loadHistories()
    }
  },
  
  onPullDownRefresh() {
    this.loadHistories().then(() => {
      wx.stopPullDownRefresh()
    })
  },
  
  async loadHistories() {
    this.setData({ loading: true })
    
    try {
      const res = await request({
        url: '/history/my'
      })
      
      const histories = res.data || res || []
      
      this.setData({
        histories: histories,
        loading: false
      })
    } catch (error) {
      console.error('加载浏览记录失败', error)
      this.setData({ 
        histories: [],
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
  
  async onClearHistory() {
    wx.showModal({
      title: '提示',
      content: '确定要清空浏览记录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await request({
              url: '/history/clear',
              method: 'DELETE'
            })
            
            wx.showToast({ title: '已清空', icon: 'success' })
            this.setData({ histories: [] })
          } catch (error) {
            wx.showToast({ title: error.message || '操作失败', icon: 'none' })
          }
        }
      }
    })
  }
})
