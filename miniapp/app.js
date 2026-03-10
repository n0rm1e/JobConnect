App({
  globalData: {
    userInfo: null,
    token: '',
    baseUrl: 'http://localhost:8080/api'
  },
  
  onLaunch() {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    
    if (token) {
      this.globalData.token = token
      this.globalData.userInfo = userInfo
    }
    
    this.checkLogin()
  },
  
  checkLogin() {
    const token = this.globalData.token
    if (!token) {
      return false
    }
    
    wx.request({
      url: `${this.globalData.baseUrl}/user/info`,
      header: {
        'Authorization': `Bearer ${token}`
      },
      success: (res) => {
        if (res.data.code !== 0) {
          this.logout()
        }
      },
      fail: () => {
        this.logout()
      }
    })
    
    return true
  },
  
  login() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            wx.request({
              url: `${this.globalData.baseUrl}/auth/wechatLogin`,
              method: 'POST',
              data: { code: res.code },
              success: (response) => {
                if (response.data.code === 0) {
                  const data = response.data.data
                  this.globalData.token = data.token
                  this.globalData.userInfo = data.userInfo
                  wx.setStorageSync('token', data.token)
                  wx.setStorageSync('userInfo', data.userInfo)
                  resolve(data)
                } else {
                  reject(response.data.message)
                }
              },
              fail: (err) => {
                reject(err)
              }
            })
          } else {
            reject(res.errMsg)
          }
        },
        fail: (err) => {
          reject(err)
        }
      })
    })
  },
  
  logout() {
    this.globalData.token = ''
    this.globalData.userInfo = null
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
    wx.reLaunch({
      url: '/pages/user/login/login'
    })
  },
  
  requireAuth(callback) {
    if (this.globalData.token) {
      callback()
    } else {
      wx.navigateTo({
        url: '/pages/user/login/login'
      })
    }
  }
})
