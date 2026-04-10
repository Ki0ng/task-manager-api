# Hướng dẫn setup PostgreSQL cho MTask

## Bước 1: Cài đặt PostgreSQL
1. Download PostgreSQL từ: https://www.postgresql.org/download/windows/
2. Cài đặt với password: `123456`
3. Port mặc định: `5432`

## Bước 2: Tạo Database
### Cách 1: Dùng pgAdmin 4
1. Mở pgAdmin 4
2. Connect với username: `postgres`, password: `123456`
3. Right-click `Databases` → `Create` → `Database...`
4. Name: `todo_mtask`
5. Click `Save`

### Cách 2: Dùng Command Line
```bash
# Mở Command Prompt và chạy:
psql -U postgres -h localhost

# Trong psql, chạy:
CREATE DATABASE todo_mtask;
\q
```

## Bước 3: Cấu hình Environment Variables
1. Tạo file `.env` trong thư mục `todo-backend`
2. Copy nội dung từ `.env.template`:
```
DATABASE_URL="postgresql://postgres:123456@localhost:5432/todo_mtask?schema=public"
PORT=5000
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

## Bước 4: Chạy Prisma Migrations
```bash
cd todo-backend
npx prisma migrate dev --name init
```

## Bước 5: Khởi động Server
```bash
npm run dev
```

Server sẽ chạy trên port 5000: http://localhost:5000

## Bước 6: Test API
- Swagger Documentation: http://localhost:5000/api-docs
- Test endpoint: http://localhost:5000/api/v1/test

## Lỗi thường gặp:
1. **Connection refused**: Kiểm tra PostgreSQL đã chạy chưa
2. **Authentication failed**: Kiểm tra password trong connection string
3. **Database doesn't exist**: Chạy lại bước tạo database

## Alternative: Dùng Docker (nếu có Docker)
```bash
docker-compose up -d
```
Sau đó dùng connection string trong file docker-compose.yml
