const app = getApp()
const { request } = require('../../../utils/request')

Page({
  data: {
    jobs: [],
    loading: true,
    page: 1,
    size: 10,
    total: 0,
    hasMore: true,
    
    keyword: '',
    city: '',
    salaryMin: '',
    salaryMax: '',
    
    cities: ['全部', '北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京', '西安'],
    cityIndex: 0,
    
    salaries: ['全部', '0-5K', '5-10K', '10-20K', '20-50K', '50K以上'],
    salaryIndex: 0
  },
  
  onLoad(options) {
    if (options.keyword) {
      this.setData({ keyword: decodeURIComponent(options.keyword) })
    }
    if (options.city) {
      const cityIndex = this.data.cities.indexOf(options.city)
      if (cityIndex > -1) {
        this.setData({ cityIndex, city: options.city })
      }
    }
    if (options.category) {
      this.setData({ keyword: options.category })
    }
    this.loadJobs()
  },
  
  onPullDownRefresh() {
    this.setData({ page: 1, jobs: [], hasMore: true })
    this.loadJobs().then(() => {
      wx.stopPullDownRefresh()
    })
  },
  
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadJobs()
    }
  },
  
  async loadJobs() {
    if (!this.data.hasMore) return
    
    this.setData({ loading: true })
    
    const { page, size, keyword, city, salaryMin, salaryMax } = this.data
    
    const params = {
      page,
      size
    }
    
    if (keyword) params.keyword = keyword
    if (city) params.city = city
    if (salaryMin) params.salaryMin = salaryMin
    if (salaryMax) params.salaryMax = salaryMax
    
    try {
      const res = await request({
        url: '/job/list',
        data: params
      })
      
      const records = res.data?.records || []
      const total = res.data?.total || 0
      
      this.setData({
        jobs: [...this.data.jobs, ...records],
        total,
        page: page + 1,
        hasMore: this.data.jobs.length + records.length < total,
        loading: false
      })
    } catch (error) {
      console.error('加载职位失败', error)
      this.setData({ loading: false })
    }
  },
  
  onSearchInput(e) {
    this.setData({ keyword: e.detail.value })
  },
  
  onSearch() {
    this.setData({ page: 1, jobs: [], hasMore: true })
    this.loadJobs()
  },
  
  onCityChange(e) {
    const index = e.detail.value
    const city = index == 0 ? '' : this.data.cities[index]
    this.setData({ cityIndex: index, city })
    this.onSearch()
  },
  
  onSalaryChange(e) {
    const index = e.detail.value
    let salaryMin = ''
    let salaryMax = ''
    
    if (index > 0) {
      const salary = this.data.salaries[index]
      if (salary.includes('-')) {
        const [min, max] = salary.replace('K', '').split('-')
        salaryMin = parseInt(min)
        salaryMax = parseInt(max)
      } else if (salary.includes('以上')) {
        salaryMin = 50
      }
    }
    
    this.setData({ salaryIndex: index, salaryMin, salaryMax })
    this.onSearch()
  },
  
  onJobTap(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/job/detail/detail?id=${id}`
    })
  }
})
