const app = getApp()
const { request, isLoggedIn, getToken } = require('../../../utils/request')

Page({
  data: {
    id: null,
    resume: {
      title: '',
      name: '',
      phone: '',
      email: '',
      gender: 1,
      education: '',
      experienceYears: 0,
      skills: '',
      introduction: ''
    },
    
    genderOptions: ['男', '女'],
    genderIndex: 0,
    
    educationOptions: ['高中', '大专', '本科', '硕士', '博士'],
    educationIndex: 2
  },
  
  onLoad(options) {
    if (!isLoggedIn()) {
      wx.navigateTo({ url: '/pages/user/login/login' })
      return
    }
    
    if (options.id) {
      this.setData({ id: options.id })
      this.loadResume(options.id)
    } else {
      const userInfo = app.globalData.userInfo
      if (userInfo) {
        this.setData({
          'resume.phone': userInfo.phone || ''
        })
      }
    }
  },
  
  async loadResume(id) {
    try {
      const res = await request({
        url: `/resume/${id}`
      })
      
      const resume = res.data
      
      this.setData({
        resume,
        genderIndex: resume.gender === 2 ? 1 : 0,
        educationIndex: this.data.educationOptions.indexOf(resume.education)
      })
    } catch (error) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },
  
  onInputChange(e) {
    const { field } = e.currentTarget.dataset
    const value = e.detail.value
    this.setData({
      [`resume.${field}`]: value
    })
  },
  
  onGenderChange(e) {
    const index = e.detail.value
    this.setData({
      genderIndex: index,
      'resume.gender': index == 0 ? 1 : 2
    })
  },
  
  onEducationChange(e) {
    const index = e.detail.value
    this.setData({
      educationIndex: index,
      'resume.education': this.data.educationOptions[index]
    })
  },
  
  async onSubmit() {
    const { resume, id } = this.data
    
    if (!resume.name) {
      wx.showToast({ title: '请输入姓名', icon: 'none' })
      return
    }
    
    if (!resume.phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    
    try {
      const url = id ? `/resume/${id}` : '/resume/create'
      const method = id ? 'PUT' : 'POST'
      
      await request({
        url,
        method,
        data: resume
      })
      
      wx.showToast({ title: '保存成功', icon: 'success' })
      
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    } catch (error) {
      wx.showToast({ title: error.message || '保存失败', icon: 'none' })
    }
  }
})
