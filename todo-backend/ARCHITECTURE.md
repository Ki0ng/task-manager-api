# MTask Backend Architecture Documentation

## 📁 Feature-Based Structure

Backend đã được refactor theo cấu trúc **Feature-based Architecture** để dễ bảo trì, mở rộng và testing.

### 🏗️ Directory Structure

```
src/
├── app.js                       # Main application setup
├── server.js                    # Server startup
├── config/                      # Configuration files
│   └── prisma.js                # Database connection
├── middleware/                  # Express middleware
│   ├── error.middleware.js      # Global error handling
│   └── jwt.middleware.js        # JWT authentication
├── utils/                       # Utility functions
│   └── response.js              # Standard API responses
├── validators/                  # Input validation
│   ├── auth.validator.js        # Authentication validation
│   └── task.validator.js        # Task validation
├── features/                    # Feature modules
│   ├── auth/                    # Authentication feature
│   │   ├── auth.controller.js
│   │   ├── auth.routes.js
│   │   └── auth.service.js
│   ├── tasks/                   # Tasks feature
│   │   ├── tasks.controller.js
│   │   ├── tasks.routes.js
│   │   └── tasks.service.js
│   ├── taskGroups/              # Task Groups feature
│   │   ├── taskGroups.controller.js
│   │   ├── taskGroups.routes.js
│   │   └── taskGroups.service.js
│   ├── reminders/               # Reminders feature
│   │   ├── reminders.controller.js
│   │   ├── reminders.routes.js
│   │   └── reminders.service.js
│   └── shared/                  # Shared services
│       ├── user.service.js
│       └── google.service.js
└── routes/                      # Route aggregation
    └── index.js                 # Main router
```

## 🔧 Feature Module Pattern

Mỗi feature module tuân theo cấu trúc:

### 1. **Controller** (`*.controller.js`)
- Xử lý HTTP requests
- Validation input
- Gọi services
- Return responses

### 2. **Routes** (`*.routes.js`)
- Định nghĩa API endpoints
- Swagger documentation
- Middleware application

### 3. **Service** (`*.service.js`)
- Business logic
- Database operations
- Error handling

## 📊 Features Overview

### 🔐 **Authentication Feature**
- **Endpoints:** `/auth/*`
- **Functions:** Login, Register, Google OAuth, Token Refresh
- **Files:** `features/auth/`

### 📝 **Tasks Feature**
- **Endpoints:** `/tasks/*`
- **Functions:** CRUD, Filtering, Sorting, History
- **Files:** `features/tasks/`

### 📁 **Task Groups Feature**
- **Endpoints:** `/task-groups/*`
- **Functions:** CRUD cho task groups
- **Files:** `features/taskGroups/`

### ⏰ **Reminders Feature**
- **Endpoints:** `/reminders/*`
- **Functions:** CRUD, Pending reminders, Mark sent
- **Files:** `features/reminders/`

## 🛡️ Shared Services

### 👤 **User Service**
- Quản lý user data
- Google OAuth & Local auth
- `features/shared/user.service.js`

### 🔍 **Google Service**
- Google OAuth integration
- `features/shared/google.service.js`

## 🔄 Benefits of Feature-Based Architecture

1. **Separation of Concerns:** Mỗi feature độc lập
2. **Easy Maintenance:** Chỉ cần sửa feature bị lỗi
3. **Team Collaboration:** Mỗi team có thể làm 1 feature
4. **Testing:** Dễ test từng feature riêng biệt
5. **Scalability:** Dễ thêm feature mới
6. **Code Reusability:** Shared services giữa features

## 🚀 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Đăng ký
- `POST /api/v1/auth/login` - Đăng nhập
- `POST /api/v1/auth/refresh` - Refresh token
- `GET /api/v1/auth/google/url` - Google OAuth URL
- `GET /api/v1/auth/google/callback` - Google OAuth callback
- `POST /api/v1/auth/google` - Manual Google login
- `GET /api/v1/auth/profile` - User profile

### Tasks
- `GET /api/v1/tasks` - Lấy danh sách (có filter)
- `POST /api/v1/tasks` - Tạo task mới
- `PUT /api/v1/tasks/:id` - Cập nhật task
- `DELETE /api/v1/tasks/:id` - Xóa task
- `GET /api/v1/tasks/:id/history` - Lịch sử thay đổi

### Task Groups
- `GET /api/v1/task-groups` - Lấy danh sách groups
- `POST /api/v1/task-groups` - Tạo group mới
- `PUT /api/v1/task-groups/:id` - Cập nhật group
- `DELETE /api/v1/task-groups/:id` - Xóa group

### Reminders
- `GET /api/v1/reminders/pending` - Lấy pending reminders
- `POST /api/v1/reminders` - Tạo reminder
- `GET /api/v1/tasks/:taskId/reminders` - Lấy reminders của task
- `PUT /api/v1/reminders/:id/sent` - Đánh dấu đã gửi
- `DELETE /api/v1/reminders/:id` - Xóa reminder

## 📝 Development Guidelines

1. **Thêm Feature Mới:**
   - Tạo thư mục trong `features/`
   - Tuân theo pattern: controller, routes, service
   - Update `routes/index.js`

2. **Validation:**
   - Sử dụng validators trong `validators/`
   - Return validation errors rõ ràng

3. **Error Handling:**
   - Sử dụng `ResponseUtil` cho consistent responses
   - Log errors cho debugging

4. **Database:**
   - Sử dụng Prisma client qua `config/prisma.js`
   - Include/exclude data tùy theo nhu cầu

## 🎯 Next Steps

Backend đã hoàn thiện với feature-based architecture:
- ✅ Tất cả features được tổ chức riêng biệt
- ✅ Error handling và validation chuẩn hóa
- ✅ API documentation với Swagger
- ✅ Database operations với Prisma
- ✅ Authentication & authorization

Sẵn sàng cho frontend integration!
