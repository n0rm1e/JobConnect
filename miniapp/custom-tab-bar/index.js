Component({
  data: {
    selected: 0,
    color: "#999999",
    selectedColor: "#00B38A",
    list: [
      {
        pagePath: "/pages/index/index",
        text: "首页",
        icon: "🏠"
      },
      {
        pagePath: "/pages/chat/list/list",
        text: "消息",
        icon: "💬"
      },
      {
        pagePath: "/pages/user/index/index",
        text: "我的",
        icon: "👤"
      }
    ]
  },
  
  methods: {
    switchTab(e) {
      const data = e.currentTarget.dataset
      const url = data.path
      
      wx.switchTab({
        url
      })
      
      this.setData({
        selected: data.index
      })
    }
  }
})
