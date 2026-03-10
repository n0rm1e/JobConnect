# JobConnect 招聘平台

一个类似 BOSS 直聘的招聘平台小程序，实现求职者与招聘者的在线沟通、简历管理、职位投递等核心功能。

## 技术栈

### 后端
- Spring Boot 3.2
- Spring Security
- MyBatis-Plus
- MySQL 8.0
- Redis
- WebSocket
- JWT

### 前端
- 微信小程序原生框架
- 自定义 TabBar

## 功能模块

- **用户模块**: 手机验证码登录/注册、JWT认证、用户信息管理
- **职位模块**: 职位列表、详情、搜索、收藏、浏览记录
- **简历模块**: 简历创建/编辑/删除、多简历管理
- **投递模块**: 职位投递、状态管理、投递记录
- **即时通讯**: WebSocket实时通信、会话管理、消息持久化
- **企业模块**: 企业信息管理、认证审核

## 项目结构

```
jobconnect/
├── backend/                # 后端项目
│   ├── src/main/java/
│   │   └── com/jobconnect/
│   │       ├── config/     # 配置类
│   │       ├── controller/ # 控制器
│   │       ├── service/    # 服务层
│   │       ├── repository/ # 数据访问层
│   │       ├── entity/     # 实体类
│   │       ├── dto/        # 数据传输对象
│   │       ├── common/     # 公共类
│   │       └── util/       # 工具类
│   └── src/main/resources/
│       └── application.yml # 配置文件
├── miniapp/                # 小程序项目
│   ├── pages/              # 页面
│   ├── utils/              # 工具函数
│   ├── custom-tab-bar/     # 自定义TabBar
│   └── app.js              # 小程序入口
└── sql/                    # 数据库脚本
    ├── job_connect.sql     # 数据库结构
    └── test_data.sql       # 测试数据
```

## 快速开始

### 环境要求
- JDK 17+
- MySQL 8.0+
- Redis
- Maven 3.6+
- 微信开发者工具

### 后端启动

1. 创建数据库并导入SQL
```bash
mysql -u root -p < sql/job_connect.sql
mysql -u root -p job_connect < sql/test_data.sql
```

2. 修改配置文件
```yaml
# backend/src/main/resources/application.yml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/job_connect
    username: root
    password: your_password
```

3. 启动后端
```bash
cd backend
mvn spring-boot:run
```

### 小程序启动

1. 打开微信开发者工具
2. 导入 `miniapp` 目录
3. 修改 `app.js` 中的 `baseUrl` 为后端地址
4. 点击编译运行

## API 文档

启动后端后访问: http://localhost:8080/api/swagger-ui.html

## License

MIT
