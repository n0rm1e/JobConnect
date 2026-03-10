const app = getApp()
const { request } = require('../../../utils/request')

Page({
  data: {
    phone: '',
    code: '',
    countdown: 0,
    loading: false
  },
  
  onPhoneInput(e) {
    this.setData({ phone: e.detail.value })
  },
  
  onCodeInput(e) {
    this.setData({ code: e.detail.value })
  },
  
  async sendCode() {
    const { phone, countdown } = this.data
    
    if (countdown > 0) return
    
    if (!phone || phone.length !== 11) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    
    try {
      await request({
        url: '/auth/sendCode',
        method: 'POST',
        data: { phone }
      })
      
      wx.showToast({ title: '验证码已发送', icon: 'success' })
      
      this.setData({ countdown: 60 })
      
      const timer = setInterval(() => {
        const newCountdown = this.data.countdown - 1
        if (newCountdown <= 0) {
          clearInterval(timer)
          this.setData({ countdown: 0 })
        } else {
          this.setData({ countdown: newCountdown })
        }
      }, 1000)
    } catch (error) {
      wx.showToast({ title: error.message || '发送失败', icon: 'none' })
    }
  },
  
  async onLogin() {
    const { phone, code, loading } = this.data
    
    if (loading) return
    
    if (!phone || phone.length !== 11) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    
    if (!code || code.length < 4) {
      wx.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }
    
    this.setData({ loading: true })
    
    try {
      const res = await request({
        url: '/auth/login',
        method: 'POST',
        data: { phone, code }
      })
      
      console.log('登录响应:', res)
      
      const loginData = res.data || res
      
      app.globalData.token = loginData.token
      app.globalData.userInfo = loginData.userInfo
      
      wx.setStorageSync('token', loginData.token)
      wx.setStorageSync('userInfo', loginData.userInfo)
      
      wx.showToast({ title: '登录成功', icon: 'success' })
      
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
    } catch (error) {
      console.error('登录失败:', error)
      wx.showToast({ title: error.message || '登录失败', icon: 'none' })
      this.setData({ loading: false })
    }
  },
  
  async onWechatLogin() {
    this.setData({ loading: true })
    
    try {
      await app.login()
      
      wx.showToast({ title: '登录成功', icon: 'success' })
      
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
    } catch (error) {
      wx.showToast({ title: error.message || '登录失败', icon: 'none' })
      this.setData({ loading: false })
    }
  }
})
