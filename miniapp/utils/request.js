const app = getApp()

function request(options) {
  return new Promise((resolve, reject) => {
    let token = app.globalData.token
    if (!token) {
      token = wx.getStorageSync('token') || ''
      if (token) {
        app.globalData.token = token
      }
    }
    
    const url = app.globalData.baseUrl + options.url
    console.log('发送请求:', options.method || 'GET', url)
    console.log('请求参数:', options.data)
    console.log('Token:', token ? '有' : '无')
    
    wx.request({
      url: url,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.header
      },
      success: (res) => {
        console.log('请求响应:', url, res.statusCode, JSON.stringify(res.data))
        if (res.data.code === 0) {
          resolve(res.data)
        } else {
          console.error('请求失败:', res.data.message)
          reject(new Error(res.data.message || '请求失败'))
        }
      },
      fail: (err) => {
        console.error('网络错误:', url, err.errMsg)
        reject(new Error(err.errMsg || '网络错误'))
      }
    })
  })
}

function getToken() {
  let token = app.globalData.token
  if (!token) {
    token = wx.getStorageSync('token') || ''
    if (token) {
      app.globalData.token = token
    }
  }
  return token
}

function isLoggedIn() {
  return !!getToken()
}

module.exports = {
  request,
  getToken,
  isLoggedIn
}
