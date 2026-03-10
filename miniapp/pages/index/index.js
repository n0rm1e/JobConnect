const app = getApp()
const { request, isLoggedIn, getToken } = require('../../utils/request')

Page({
  data: {
    bannerList: [],
    hotJobs: [],
    recommendJobs: [],
    searchValue: '',
    loading: true,
    isLogin: false
  },
  
  onLoad() {
    this.loadData()
  },
  
  onShow() {
    const isLogin = isLoggedIn()
    this.setData({ isLogin })
    
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      })
    }
  },
  
  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh()
    })
  },
  
  async loadData() {
    this.setData({ loading: true })
    
    try {
      const recommendRes = await request({
        url: '/job/recommend',
        data: { page: 1, size: 10 }
      })
      
      const records = recommendRes.data?.records || recommendRes.data || []
      
      this.setData({
        recommendJobs: records,
        loading: false
      })
    } catch (error) {
      console.error('加载数据失败', error)
      this.setData({ 
        recommendJobs: [],
        loading: false 
      })
    }
  },
  
  onSearchInput(e) {
    this.setData({ searchValue: e.detail.value })
  },
  
  onSearch() {
    const { searchValue } = this.data
    if (!searchValue.trim()) {
      wx.showToast({ title: '请输入搜索关键词', icon: 'none' })
      return
    }
    
    wx.navigateTo({
      url: `/pages/job/list/list?keyword=${encodeURIComponent(searchValue)}`
    })
  },
  
  onJobTap(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/job/detail/detail?id=${id}`
    })
  },
  
  onCategoryTap(e) {
    const { category } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/job/list/list?category=${category}`
    })
  }
})
