# TODO Backend API

Hệ thống quản lý công việc cá nhân với Node.js, Express và Prisma.

## Cấu trúc dự án

```
todo-backend/
├── src/
│   ├── config/
│   │   └── prisma.js          # Cấu hình Prisma
│   ├── middleware/
│   │   └── auth.middleware.js # Middleware xác thực
│   ├── services/
│   │   ├── user.service.js    # Service xử lý User
│   │   ├── task.service.js    # Service xử lý Task
│   │   ├── taskGroup.service.js # Service xử lý TaskGroup
│   │   ├── reminder.service.js  # Service xử lý Reminder
│   │   └── google.service.js   # Service xử lý Google OAuth
│   ├── routes/
│   │   └── todo.routes.js     # Routes API
│   ├── app.js                 # Express app
│   └── server.js              # Server startup
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── package.json
├── .env.example              # Environment variables template
└── README.md
```

## Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Cấu hình environment variables:
```bash
cp .env.example .env
```
Chỉnh sửa `.env` file với thông tin của bạn:
```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/todo_db?schema=public"

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here
```

3. Cấu hình Google OAuth:
- Truy cập [Google Cloud Console](https://console.cloud.google.com/)
- Tạo project mới hoặc chọn project có sẵn
- Enable Google+ API
- Tạo OAuth 2.0 Client ID
- Thêm redirect URI: `http://localhost:3000/auth/google/callback`

4. Setup database:
```bash
# Option 1: Dùng Docker
docker-compose up -d

# Option 2: PostgreSQL local
# Tạo database todo_db
npx prisma migrate dev
npx prisma generate
```

5. Khởi động server:
```bash
npm run dev
```

## Google OAuth Flow

### 1. Lấy URL xác thực
```bash
GET http://localhost:5000/api/v1/auth/google/url
```

Response:
```json
{
  "url": "https://accounts.google.com/oauth/authorize?..."
}
```

### 2. User xác thực
- User truy cập URL trả về
- Đăng nhập với tài khoản Google
- Google redirect về callback URL với authorization code

### 3. Xử lý callback
```bash
GET http://localhost:5000/api/v1/auth/google/callback?code=...
```

Response:
```json
{
  "message": "Đăng nhập thành công",
  "user": {
    "id": "google_user_id",
    "email": "user@gmail.com",
    "name": "User Name",
    "avatar": "https://lh3.googleusercontent.com/...",
    "createdAt": "2026-04-06T16:55:00.000Z"
  }
}
```

### 4. Manual testing (cho development)
```bash
POST http://localhost:5000/api/v1/auth/google
Content-Type: application/json

{
  "id": "test_id",
  "email": "test@gmail.com",
  "name": "Test User",
  "avatar": "https://example.com/avatar.jpg"
}
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/google` - Đăng nhập/đăng ký với Google
- `GET /api/v1/user/profile` - Lấy thông tin user

### Task Groups
- `POST /api/v1/task-groups` - Tạo nhóm task mới
- `GET /api/v1/task-groups` - Lấy tất cả nhóm task
- `PUT /api/v1/task-groups/:id` - Cập nhật nhóm task
- `DELETE /api/v1/task-groups/:id` - Xóa nhóm task

### Tasks
- `POST /api/v1/tasks` - Tạo task mới
- `GET /api/v1/tasks` - Lấy danh sách tasks (có bộ lọc)
- `PUT /api/v1/tasks/:id` - Cập nhật task
- `DELETE /api/v1/tasks/:id` - Xóa task
- `GET /api/v1/tasks/:id/history` - Lấy lịch sử thay đổi

### Reminders
- `POST /api/v1/reminders` - Tạo reminder mới
- `GET /api/v1/tasks/:taskId/reminders` - Lấy reminders của task
- `DELETE /api/v1/reminders/:id` - Xóa reminder
- `GET /api/v1/reminders/pending` - Lấy reminders cần gửi
- `PUT /api/v1/reminders/:id/sent` - Đánh dấu reminder đã gửi

## Headers

Để xác thực, thêm header:
```
X-User-ID: user_id_here
```

## Ví dụ usage

### Tạo task mới
```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "X-User-ID: your-user-id" \
  -d '{
    "title": "Học Node.js",
    "description": "Hoàn thành khóa học Node.js cơ bản",
    "priority": "high",
    "deadline": "2024-12-31T23:59:59Z",
    "groupId": "group-id-here"
  }'
```

### Lấy danh sách tasks
```bash
curl -X GET "http://localhost:5000/api/v1/tasks?status=todo&priority=high" \
  -H "X-User-ID: your-user-id"
```

## Database Schema

### User
- id (String, Primary)
- email (String, Unique)
- name (String, Optional)
- avatar (String, Optional)
- createdAt (DateTime)

### TaskGroup
- id (String, Primary)
- name (String)
- userId (String, Foreign Key)
- createdAt (DateTime)

### Task
- id (String, Primary)
- title (String)
- description (String, Optional)
- status (Enum: todo, doing, done)
- priority (Enum: low, medium, high)
- deadline (DateTime, Optional)
- groupId (String, Foreign Key, Optional)
- userId (String, Foreign Key)
- createdAt (DateTime)
- updatedAt (DateTime)

### TaskHistory
- id (String, Primary)
- taskId (String, Foreign Key)
- action (String)
- oldValue (String, Optional)
- newValue (String, Optional)
- changedAt (DateTime)

### Reminder
- id (String, Primary)
- taskId (String, Foreign Key)
- remindAt (DateTime)
- type (Enum: h1, d1)
- isSent (Boolean)

## Tính năng

- ✅ Xác thực user với Google OAuth
- ✅ Quản lý tasks với CRUD operations
- ✅ Phân loại tasks theo nhóm
- ✅ Lọc và tìm kiếm tasks
- ✅ Độ ưu tiên (low, medium, high)
- ✅ Lịch sử thay đổi tasks
- ✅ Reminder tự động
- ✅ Sắp xếp theo deadline và priority