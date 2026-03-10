const app = getApp()
const { request, isLoggedIn } = require('../../../utils/request')

Page({
  data: {
    userInfo: null,
    isLogin: false
  },
  
  onLoad() {
    this.checkLogin()
  },
  
  onShow() {
    this.checkLogin()
  },
  
  checkLogin() {
    const isLogin = isLoggedIn()
    let userInfo = app.globalData.userInfo
    if (!userInfo) {
      userInfo = wx.getStorageSync('userInfo')
    }
    
    this.setData({ isLogin, userInfo })
  },
  
  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.globalData.token = ''
          app.globalData.userInfo = null
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          
          wx.showToast({ title: '已退出登录', icon: 'success' })
          
          setTimeout(() => {
            wx.switchTab({
              url: '/pages/index/index'
            })
          }, 1500)
        }
      }
    })
  },
  
  onClearCache() {
    wx.showModal({
      title: '提示',
      content: '确定要清除缓存吗？',
      success: (res) => {
        if (res.confirm) {
          wx.clearStorage({
            success: () => {
              const token = app.globalData.token
              const userInfo = app.globalData.userInfo
              if (token) {
                wx.setStorageSync('token', token)
                wx.setStorageSync('userInfo', userInfo)
              }
              wx.showToast({ title: '清除成功', icon: 'success' })
            }
          })
        }
      }
    })
  },
  
  onAbout() {
    wx.showModal({
      title: '关于JobConnect',
      content: 'JobConnect是一款类似BOSS直聘的招聘平台小程序，帮助求职者和招聘者高效沟通。\n\n版本：1.0.0',
      showCancel: false
    })
  },
  
  onFeedback() {
    wx.navigateTo({
      url: '/pages/user/feedback/feedback'
    })
  }
})
