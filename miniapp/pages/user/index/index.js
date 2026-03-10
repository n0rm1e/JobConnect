const app = getApp()
const { request, isLoggedIn, getToken } = require('../../../utils/request')

Page({
  data: {
    userInfo: null,
    isLogin: false,
    
    menuList: [
      { icon: '📄', title: '我的简历', url: '/pages/resume/list/list' },
      { icon: '📮', title: '投递记录', url: '/pages/apply/list/list' },
      { icon: '❤️', title: '我的收藏', url: '/pages/favorite/list/list' },
      { icon: '👁️', title: '浏览记录', url: '/pages/history/list/list' },
      { icon: '⚙️', title: '设置', url: '/pages/user/setting/setting' }
    ]
  },
  
  onLoad() {
    this.checkLogin()
  },
  
  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 2
      })
    }
    this.checkLogin()
  },
  
  checkLogin() {
    const isLogin = isLoggedIn()
    let userInfo = app.globalData.userInfo
    if (!userInfo) {
      userInfo = wx.getStorageSync('userInfo')
      if (userInfo) {
        app.globalData.userInfo = userInfo
      }
    }
    
    this.setData({
      isLogin,
      userInfo
    })
  },
  
  onLogin() {
    wx.navigateTo({
      url: '/pages/user/login/login'
    })
  },
  
  onMenuTap(e) {
    const { url } = e.currentTarget.dataset
    
    if (!this.data.isLogin) {
      wx.navigateTo({
        url: '/pages/user/login/login'
      })
      return
    }
    
    wx.navigateTo({ url })
  },
  
  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.logout()
        }
      }
    })
  },
  
  onEditProfile() {
    wx.navigateTo({
      url: '/pages/user/profile/profile'
    })
  }
})
