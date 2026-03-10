const app = getApp()
const { request, isLoggedIn, getToken } = require('../../../utils/request')

Page({
  data: {
    conversations: [],
    loading: true,
    isLogin: false
  },
  
  onLoad() {
    this.checkLoginAndLoad()
  },
  
  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1
      })
    }
    
    this.checkLoginAndLoad()
  },
  
  onPullDownRefresh() {
    this.loadConversations().then(() => {
      wx.stopPullDownRefresh()
    })
  },
  
  checkLoginAndLoad() {
    const isLogin = isLoggedIn()
    this.setData({ isLogin })
    
    if (isLogin) {
      this.loadConversations()
    } else {
      this.setData({ loading: false, conversations: [] })
    }
  },
  
  async loadConversations() {
    if (!getToken()) {
      this.setData({ loading: false, conversations: [], isLogin: false })
      return
    }
    
    this.setData({ loading: true, isLogin: true })
    
    try {
      const res = await request({
        url: '/chat/conversations'
      })
      
      console.log('会话列表响应:', res)
      
      const conversations = res.data || res || []
      
      this.setData({
        conversations: conversations,
        loading: false
      })
    } catch (error) {
      console.error('加载会话列表失败', error)
      this.setData({ loading: false })
    }
  },
  
  onConversationTap(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/chat/detail/detail?conversationId=${id}`
    })
  },
  
  onLogin() {
    wx.navigateTo({
      url: '/pages/user/login/login'
    })
  }
})
