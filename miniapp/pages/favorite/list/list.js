const app = getApp()
const { request, isLoggedIn } = require('../../utils/request')

Page({
  data: {
    favorites: [],
    loading: true
  },
  
  onLoad: function() {
    if (!isLoggedIn()) {
      wx.navigateTo({ url: '/pages/user/login/login' })
      return
    }
    this.loadFavorites()
  },
  
  onShow: function() {
    if (isLoggedIn()) {
      this.loadFavorites()
    }
  },
  
  onPullDownRefresh: function() {
    var that = this
    this.loadFavorites().then(function() {
      wx.stopPullDownRefresh()
    })
  },
  
  loadFavorites: function() {
    var that = this
    that.setData({ loading: true })
    
    return request({
      url: '/favorite/my'
    }).then(function(res) {
      console.log('收藏列表响应:', res)
      var favorites = res.data || res || []
      that.setData({
        favorites: favorites,
        loading: false
      })
    }).catch(function(error) {
      console.error('加载收藏失败', error)
      that.setData({ 
        favorites: [],
        loading: false 
      })
    })
  },
  
  onJobTap: function(e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/job/detail/detail?id=' + id
    })
  },
  
  onRemoveFavorite: function(e) {
    var that = this
    var id = e.currentTarget.dataset.id
    
    request({
      url: '/favorite/id/' + id,
      method: 'DELETE'
    }).then(function() {
      wx.showToast({ title: '已取消收藏', icon: 'success' })
      that.loadFavorites()
    }).catch(function(error) {
      wx.showToast({ title: error.message || '操作失败', icon: 'none' })
    })
  }
})
