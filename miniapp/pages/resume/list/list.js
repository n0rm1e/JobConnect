const app = getApp()
const { request } = require('../../../utils/request')

Page({
  data: {
    resumes: [],
    loading: true
  },
  
  onLoad() {
    this.loadResumes()
  },
  
  onShow() {
    this.loadResumes()
  },
  
  async loadResumes() {
    if (!app.globalData.token) {
      wx.navigateTo({
        url: '/pages/user/login/login'
      })
      return
    }
    
    this.setData({ loading: true })
    
    try {
      const res = await request({
        url: '/resume/my',
        header: {
          'Authorization': `Bearer ${app.globalData.token}`
        }
      })
      
      this.setData({
        resumes: res.data || [],
        loading: false
      })
    } catch (error) {
      console.error('加载简历失败', error)
      this.setData({ loading: false })
    }
  },
  
  onCreateResume() {
    wx.navigateTo({
      url: '/pages/resume/edit/edit'
    })
  },
  
  onEditResume(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/resume/edit/edit?id=${id}`
    })
  },
  
  onPreviewResume(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/resume/preview/preview?id=${id}`
    })
  },
  
  async onDeleteResume(e) {
    const { id } = e.currentTarget.dataset
    
    wx.showModal({
      title: '提示',
      content: '确定要删除这份简历吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await request({
              url: `/resume/${id}`,
              method: 'DELETE',
              header: {
                'Authorization': `Bearer ${app.globalData.token}`
              }
            })
            
            wx.showToast({ title: '删除成功', icon: 'success' })
            this.loadResumes()
          } catch (error) {
            wx.showToast({ title: '删除失败', icon: 'none' })
          }
        }
      }
    })
  },
  
  async onSetDefault(e) {
    const { id } = e.currentTarget.dataset
    
    try {
      await request({
        url: `/resume/${id}/default`,
        method: 'PUT',
        header: {
          'Authorization': `Bearer ${app.globalData.token}`
        }
      })
      
      wx.showToast({ title: '设置成功', icon: 'success' })
      this.loadResumes()
    } catch (error) {
      wx.showToast({ title: '设置失败', icon: 'none' })
    }
  }
})
