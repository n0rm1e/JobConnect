const app = getApp()
const { request, isLoggedIn, getToken } = require('../../../utils/request')

Page({
  data: {
    conversationId: null,
    jobId: null,
    hrId: null,
    
    conversation: null,
    messages: [],
    inputMessage: '',
    loading: true,
    
    userInfo: null,
    otherUser: null,
    
    wsConnected: false,
    socketTask: null
  },
  
  onLoad(options) {
    if (!isLoggedIn()) {
      wx.navigateTo({ url: '/pages/user/login/login' })
      return
    }
    
    let userInfo = app.globalData.userInfo
    if (!userInfo) {
      userInfo = wx.getStorageSync('userInfo')
    }
    this.setData({ userInfo })
    
    if (options.conversationId) {
      this.setData({ conversationId: options.conversationId })
      this.loadConversation()
    } else if (options.jobId && options.hrId) {
      this.setData({ jobId: options.jobId, hrId: options.hrId })
      this.createConversation()
    }
  },
  
  onShow() {
    if (this.data.conversationId) {
      this.loadMessages()
    }
  },
  
  onUnload() {
    this.closeWebSocket()
  },
  
  async loadConversation() {
    try {
      const res = await request({
        url: `/chat/conversations`
      })
      
      const conversations = res.data || res || []
      const conversation = conversations.find(c => c.id == this.data.conversationId)
      
      if (conversation) {
        this.setData({ conversation })
        
        const userInfo = this.data.userInfo
        let otherUser = null
        
        if (conversation.candidateId === userInfo.id) {
          otherUser = conversation.hr
        } else {
          otherUser = conversation.candidate
        }
        
        this.setData({ otherUser })
        
        wx.setNavigationBarTitle({
          title: otherUser?.nickname || '聊天'
        })
        
        this.loadMessages()
        this.connectWebSocket()
        
        await request({
          url: `/chat/read/${this.data.conversationId}`,
          method: 'POST'
        })
      }
    } catch (error) {
      console.error('加载会话失败', error)
    }
  },
  
  async createConversation() {
    try {
      const res = await request({
        url: '/chat/conversation',
        method: 'POST',
        data: {
          jobId: this.data.jobId
        }
      })
      
      const data = res.data || res
      
      let otherUser = null
      const userInfo = this.data.userInfo
      
      if (data.candidateId === userInfo.id) {
        otherUser = data.hr
      } else {
        otherUser = data.candidate
      }
      
      this.setData({
        conversationId: data.id,
        conversation: data,
        otherUser: otherUser
      })
      
      wx.setNavigationBarTitle({
        title: otherUser?.nickname || '聊天'
      })
      
      this.loadMessages()
      this.connectWebSocket()
    } catch (error) {
      console.error('创建会话失败', error)
      wx.showToast({ title: error.message || '创建会话失败', icon: 'none' })
    }
  },
  
  async loadMessages() {
    try {
      const res = await request({
        url: `/chat/messages/${this.data.conversationId}`,
        data: { page: 1, size: 50 }
      })
      
      const messages = (res.data || res || []).reverse()
      
      this.setData({
        messages: messages,
        loading: false
      })
      
      this.scrollToBottom()
    } catch (error) {
      console.error('加载消息失败', error)
      this.setData({ loading: false })
    }
  },
  
  connectWebSocket() {
    const token = getToken()
    if (!token) return
    
    const socketTask = wx.connectSocket({
      url: `ws://localhost:8080/api/ws/chat?token=${token}`,
      success: () => {
        console.log('WebSocket连接成功')
      },
      fail: (err) => {
        console.error('WebSocket连接失败', err)
      }
    })
    
    socketTask.onOpen(() => {
      this.setData({ wsConnected: true })
      console.log('WebSocket已连接')
    })
    
    socketTask.onMessage((res) => {
      try {
        const data = JSON.parse(res.data)
        console.log('收到消息', data)
        
        if (data.type === 'message' || data.code === 0) {
          const msgData = data.data || data
          const messages = [...this.data.messages]
          messages.push({
            senderId: msgData.senderId,
            content: msgData.content,
            type: msgData.messageType || msgData.type,
            sendTime: msgData.sendTime
          })
          
          this.setData({ messages })
          this.scrollToBottom()
        }
      } catch (e) {
        console.error('解析消息失败', e)
      }
    })
    
    socketTask.onClose(() => {
      this.setData({ wsConnected: false })
      console.log('WebSocket已断开')
    })
    
    socketTask.onError((err) => {
      console.error('WebSocket错误', err)
      this.setData({ wsConnected: false })
    })
    
    this.setData({ socketTask })
  },
  
  closeWebSocket() {
    if (this.data.socketTask) {
      this.data.socketTask.close()
    }
  },
  
  onInputChange(e) {
    this.setData({ inputMessage: e.detail.value })
  },
  
  async sendMessage() {
    const { inputMessage, conversationId, conversation, userInfo } = this.data
    
    if (!inputMessage.trim()) {
      return
    }
    
    const content = inputMessage.trim()
    const now = new Date()
    const sendTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    
    const message = {
      conversationId,
      receiverId: conversation.hrId || conversation.candidateId,
      content: content,
      type: 'text'
    }
    
    const tempMessage = {
      senderId: userInfo.id,
      content: content,
      type: 'text',
      sendTime: sendTime
    }
    
    const messages = [...this.data.messages]
    messages.push(tempMessage)
    this.setData({ 
      messages,
      inputMessage: ''
    })
    
    this.scrollToBottom()
    
    try {
      await request({
        url: '/chat/message',
        method: 'POST',
        data: message
      })
      
      console.log('消息发送成功')
    } catch (error) {
      console.error('发送消息失败', error)
      wx.showToast({ title: error.message || '发送失败', icon: 'none' })
    }
  },
  
  scrollToBottom() {
    setTimeout(() => {
      wx.createSelectorQuery()
        .select('.message-list')
        .boundingClientRect((rect) => {
          if (rect) {
            wx.pageScrollTo({
              scrollTop: rect.height + 1000,
              duration: 300
            })
          }
        })
        .exec()
    }, 100)
  },
  
  formatTime(time) {
    if (!time) return ''
    
    if (typeof time === 'string' && time.includes(':') && !time.includes('T')) {
      return time.slice(0, 5)
    }
    
    const date = new Date(time)
    const now = new Date()
    
    if (date.toDateString() === now.toDateString()) {
      return date.toTimeString().slice(0, 5)
    }
    
    return `${date.getMonth() + 1}/${date.getDate()}`
  }
})