# English Learning Platform - Grade 6 🎓

[![Node.js](https://img.shields.io/badge/Node.js-18.x-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748.svg)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-blue.svg)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📋 Tổng quan dự án

Website học Tiếng Anh trực tuyến dựa trên sách giáo khoa Tiếng Anh lớp 6 (English 6 - Global Success). Hệ thống hỗ trợ:

### ✨ Tính năng chính

- 📚 **Cấu trúc theo SGK**: Grade → Book → Unit → Lesson (71+ API endpoints)
- ❓ **Đa dạng bài tập**: MCQ, Fill Blank, True/False, Listening
- 🔐 **Phân quyền nâng cao**: Role-Based Access Control với Claims
- 📊 **Theo dõi tiến độ**: Lesson progress, Question history, Overall stats
- 🏆 **Gamification**: Achievements, XP, Levels, Streak count
- 🎧 **Listening Content**: Audio files với transcript text
- 🧠 **SRS System**: Spaced Repetition System (SM-2 algorithm)
- 📖 **API Documentation**: Swagger UI + Markdown + Postman Collection

## 🛠️ Công nghệ sử dụng

| Category           | Technology            | Version |
| ------------------ | --------------------- | ------- |
| **Runtime**        | Node.js               | 18.x+   |
| **Language**       | TypeScript            | 5.9.x   |
| **Framework**      | Express.js            | 5.x     |
| **Database**       | PostgreSQL            | 14.x+   |
| **ORM**            | Prisma                | 6.19.x  |
| **Authentication** | JWT + bcrypt          | -       |
| **Validation**     | Zod                   | 3.24.x  |
| **API Docs**       | Swagger (OpenAPI 3.0) | -       |

## 📁 Cấu trúc dự án

```
English6/
├── prisma/
│   ├── schema.prisma              # Database schema (11 models)
│   ├── prisma.config.ts           # Prisma configuration
│   ├── seed.ts                    # Sample data generator
│   └── migrations/                # Database migrations
├── src/
│   ├── config/
│   │   ├── database.ts            # Prisma client singleton
│   │   ├── swagger.ts             # Swagger configuration
│   │   └── swagger.annotations.ts # API documentation
│   ├── controllers/               # HTTP request handlers (9 files)
│   ├── services/                  # Business logic (9 files)
│   ├── repositories/              # Data access layer (9 files)
│   ├── routes/                    # API routes (9 files)
│   ├── middleware/                # Auth & validation
│   ├── validators/                # Zod schemas
│   ├── utils/                     # Error handling
│   ├── types/                     # TypeScript types
│   ├── app.ts                     # Express app setup
│   ├── server.ts                  # Server entry point
│   └── index.ts                   # Main export
├── docs/
│   ├── API_REFERENCE_FOR_FRONTEND.md  # Complete API documentation
│   ├── FRONTEND_QUICKSTART.md          # Quick start guide
│   ├── POSTMAN_COLLECTION.json         # Postman import file
│   ├── ARCHITECTURE.md                 # System architecture
│   └── PROJECT_OVERVIEW.md             # Project summary
├── .env                           # Environment variables
├── package.json                   # Dependencies
└── tsconfig.json                  # TypeScript config
```

## 🚀 Hướng dẫn cài đặt

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Cấu hình Database

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Cập nhật thông tin database trong `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/english6"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="24h"
PORT=3000
NODE_ENV=development
```

### 3. Setup Database

```bash
# Create database
createdb english6

# Or using psql
psql -U postgres -c "CREATE DATABASE english6;"
```

### 4. Run Migrations & Generate Prisma Client

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed sample data
npm run seed
```

### 5. Start Development Server

```bash
# Development mode (with hot reload)
npm run dev

# Production build
npm run build
npm start
```

Server will run at: **http://localhost:3000**

## 📖 API Documentation

### Option 1: Swagger UI (Interactive)

Open your browser: **http://localhost:3000/api-docs**

### Option 2: Complete API Reference (Markdown)

See: [docs/API_REFERENCE_FOR_FRONTEND.md](./docs/API_REFERENCE_FOR_FRONTEND.md)

- 71 endpoints with request/response examples
- Authentication flow
- Error handling
- Data structures

### Option 3: Postman Collection

Import: [docs/POSTMAN_COLLECTION.json](./docs/POSTMAN_COLLECTION.json)

- Pre-configured requests
- Environment variables
- Auto token management

### Option 4: Quick Start for FE

See: [docs/FRONTEND_QUICKSTART.md](./docs/FRONTEND_QUICKSTART.md)

## 🧪 Test Accounts (After Seeding)

```bash
# Student Account
Email: student1@example.com
Password: student123

# Teacher Account
Email: teacher@example.com
Password: teacher123

# Admin Account
Email: admin@example.com
Password: admin123
```

## 📊 API Endpoints Overview

| Module             | Endpoints | Authentication | Description               |
| ------------------ | --------- | -------------- | ------------------------- |
| **Authentication** | 5         | Public/Private | Register, login, profile  |
| **Courses**        | 15        | Public/Admin   | Grades, books, units CRUD |
| **Lessons**        | 5         | Public/Admin   | Lesson management         |
| **Questions**      | 5         | Public/Admin   | Question CRUD & answers   |
| **Progress**       | 5         | Private        | User progress tracking    |
| **Achievements**   | 8         | Public/Admin   | Achievement system        |
| **SRS**            | 8         | Private        | Spaced repetition         |
| **Roles**          | 14        | Admin only     | RBAC management           |
| **Listening**      | 6         | Public/Admin   | Audio content             |
| **Total**          | **71**    | -              | -                         |

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React)                   │
└─────────────────────┬───────────────────────────────┘
                      │ HTTP/REST
┌─────────────────────▼───────────────────────────────┐
│              Express.js API Layer                    │
│  ┌──────────┐  ┌──────────┐  ┌────────────────┐   │
│  │  Routes  │→ │Controllers│→ │   Middleware   │   │
│  └──────────┘  └─────┬────┘  └────────────────┘   │
└────────────────────┬─┘────────────────────────────┘
                     │
┌────────────────────▼─────────────────────────────┐
│             Service Layer (Business Logic)        │
│  ┌──────────────┐  ┌──────────────┐            │
│  │   Services   │→ │  Validators  │            │
│  └──────┬───────┘  └──────────────┘            │
└─────────┼──────────────────────────────────────┘
          │
┌─────────▼──────────────────────────────────────┐
│       Repository Layer (Data Access)            │
│  ┌──────────────┐                              │
│  │ Repositories │→ Prisma ORM                  │
│  └──────┬───────┘                              │
└─────────┼──────────────────────────────────────┘
          │
┌─────────▼──────────────────────────────────────┐
│            PostgreSQL Database                  │
│  11 Models | Relations | Indexes               │
└────────────────────────────────────────────────┘
```

## 📦 Database Schema

### Core Models (11 total)

#### 1. Authentication & Authorization

- **User**: User accounts with gamification (XP, level, streak)
- **Role**: User roles (STUDENT, TEACHER, ADMIN)
- **Claim**: Permissions (DO_LESSON, MANAGE_CONTENT, etc.)
- **UserRole**: User-Role relationships (many-to-many)
- **RoleClaim**: Role-Claim relationships (many-to-many)

#### 2. Course Structure

- **Grade**: Grade levels (6, 7, 8...)
- **Book**: Textbooks per grade
- **Unit**: Units within books
- **Lesson**: Individual lessons (6 types)

#### 3. Content & Progress

- **Question**: Exercises (5 question types)
- **ListeningContent**: Audio files with transcripts
- **UserProgress**: Lesson completion tracking
- **UserQuestionProgress**: Question attempts & scores

#### 4. Gamification & Learning

- **Achievement**: Available achievements
- **UserAchievement**: User achievements earned
- **UserSrsItem**: Spaced repetition items (SM-2 algorithm)

## 🔒 Authentication & Authorization

### JWT Authentication

- Token-based authentication
- 24-hour expiration (configurable)
- Include in header: `Authorization: Bearer {token}`

### Role-Based Access Control (RBAC)

```
STUDENT → DO_LESSON, DO_LISTENING, VIEW_PROGRESS
TEACHER → STUDENT permissions + MANAGE_CONTENT
ADMIN   → ALL permissions + MANAGE_USERS
```

### Middleware

- `authenticate` - Validates JWT token
- `requireClaim(claim)` - Checks user permissions

## 🎮 Features

### 1. Course Management

- Hierarchical structure: Grade → Book → Unit → Lesson
- 6 lesson types: reading, listening, speaking, writing, grammar, vocabulary
- CRUD operations for all entities

### 2. Question System

- 5 question types: mcq, fill_blank, true_false, listening_mcq, listening_fill
- Flexible JSON content structure
- Automatic answer validation
- Score tracking

### 3. Progress Tracking

- Per-lesson completion percentage
- Question attempt history
- Overall statistics
- XP and level system

### 4. Gamification

- **XP System**: Earn points for completing lessons
- **Levels**: Automatic level-up based on XP
- **Achievements**: Unlock badges and rewards
- **Streak Counter**: Track daily study habits

### 5. Spaced Repetition System (SRS)

- SM-2 algorithm implementation
- Vocabulary and grammar review
- Optimal review scheduling
- Statistics tracking

### 6. Listening Content

- Audio file management
- Transcript text for each audio
- Linked to specific lessons

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start dev server with hot reload

# Build
npm run build            # Compile TypeScript to JavaScript
npm start                # Run production build

# Database
npx prisma generate      # Generate Prisma Client
npx prisma migrate dev   # Run migrations
npx prisma studio        # Open Prisma Studio GUI
npm run seed             # Seed database with sample data

# Utilities
npm run clean            # Clean build directory
```

### Project Structure Best Practices

**Repository Layer** → Data access only, no business logic  
**Service Layer** → Business logic, validation, authorization  
**Controller Layer** → HTTP handling, request/response formatting  
**Middleware** → Cross-cutting concerns (auth, validation, errors)

## 📝 Code Examples

### Making API Requests

#### JavaScript/TypeScript

```javascript
// Login
const loginResponse = await fetch("http://localhost:3000/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: "student1@example.com",
    password: "student123",
  }),
});
const { token, user } = await loginResponse.json();

// Authenticated request
const lessonsResponse = await fetch("http://localhost:3000/api/lessons", {
  headers: { Authorization: `Bearer ${token}` },
});
const lessons = await lessonsResponse.json();
```

#### cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student1@example.com","password":"student123"}'

# Get lessons (with auth)
curl http://localhost:3000/api/lessons \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🐛 Debugging

### View Database

```bash
npx prisma studio
# Opens at http://localhost:5555
```

### Check API Health

```bash
curl http://localhost:3000/health
```

### View Logs

Server logs all requests in development mode. Check console output.

## 📚 Documentation Files

| File                                                                  | Description                              |
| --------------------------------------------------------------------- | ---------------------------------------- |
| [API_REFERENCE_FOR_FRONTEND.md](./docs/API_REFERENCE_FOR_FRONTEND.md) | Complete API documentation with examples |
| [FRONTEND_QUICKSTART.md](./docs/FRONTEND_QUICKSTART.md)               | Quick start guide for FE integration     |
| [POSTMAN_COLLECTION.json](./docs/POSTMAN_COLLECTION.json)             | Postman collection for testing           |
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md)                             | System architecture details              |
| [PROJECT_OVERVIEW.md](./docs/PROJECT_OVERVIEW.md)                     | High-level project overview              |
| [ERD_DIAGRAM.md](./docs/ERD_DIAGRAM.md)                               | Database schema diagram                  |
| [ERROR_HANDLING.md](./docs/ERROR_HANDLING.md)                         | Error handling patterns                  |

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### Code Standards

- Follow TypeScript best practices
- Use ESLint and Prettier (coming soon)
- Write meaningful commit messages
- Add tests for new features (coming soon)

## 🔮 Roadmap

- [ ] Pagination for list endpoints
- [ ] File upload for audio and images
- [ ] Real-time notifications (WebSocket)
- [ ] Email verification
- [ ] Password reset flow
- [ ] Admin dashboard
- [ ] Analytics and reporting
- [ ] Mobile app API optimization
- [ ] GraphQL support
- [ ] Microservices architecture

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **Backend Developer**: [Your Name]
- **Database Design**: [Your Name]
- **API Documentation**: [Your Name]

## 📞 Support

- **Documentation**: See [docs/](./docs/) folder
- **Issues**: Open an issue on GitHub
- **Email**: support@englishlearning.com

## 🙏 Acknowledgments

- Prisma team for excellent ORM
- Express.js community
- Vietnamese Ministry of Education for textbook content
- All contributors and users

---

**Made with ❤️ for Vietnamese students learning English**

**Last Updated**: January 11, 2026

### API Documentation

```
GET /api
```

### Planned Endpoints

#### Authentication

- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/logout` - Đăng xuất

#### Users

- `GET /api/users/profile` - Xem profile
- `PUT /api/users/profile` - Cập nhật profile

#### Grades & Books

- `GET /api/grades` - Danh sách khối lớp
- `GET /api/grades/:id/books` - Sách theo khối
- `GET /api/books/:id` - Chi tiết sách

#### Units & Lessons

- `GET /api/books/:id/units` - Units trong sách
- `GET /api/units/:id/lessons` - Lessons trong unit
- `GET /api/lessons/:id` - Chi tiết lesson

#### Questions

- `GET /api/lessons/:id/questions` - Câu hỏi trong lesson
- `POST /api/questions/:id/submit` - Nộp bài

#### Progress

- `GET /api/progress/lessons` - Tiến độ bài học
- `GET /api/progress/questions` - Tiến độ câu hỏi

## 🔧 Scripts

```bash
# Development
npm run dev                    # Chạy dev server với hot reload

# Build
npm run build                  # Build TypeScript → JavaScript
npm start                      # Chạy production server

# Database
npm run prisma:generate        # Generate Prisma Client
npm run prisma:migrate         # Tạo migration
npm run prisma:studio          # Mở Prisma Studio (GUI)
npm run prisma:seed            # Seed dữ liệu mẫu
npm run db:push                # Push schema lên DB (không tạo migration)
npm run db:reset               # Reset database
```

## 📝 Ví dụ JSON cho Questions

### Listening MCQ

```json
{
  "audio": "audio/unit1/listen1.mp3",
  "question": "What subject does Nam like?",
  "options": ["Maths", "English", "Science"],
  "correct": "English"
}
```

### Listening Fill Blank

```json
{
  "audio": "audio/unit1/listen2.mp3",
  "sentence": "I study ____ on Mondays.",
  "blanks": ["English"]
}
```

### Regular MCQ

```json
{
  "question": "What is the capital of Vietnam?",
  "options": ["Hanoi", "Ho Chi Minh City", "Da Nang"],
  "correct": "Hanoi"
}
```

### Fill Blank

```json
{
  "sentence": "The ____ is shining brightly.",
  "blanks": ["sun"]
}
```

## 🎓 Dữ liệu mẫu sau khi seed

- **3 Roles**: STUDENT, TEACHER, ADMIN
- **4 Claims**: DO_LESSON, DO_LISTENING, VIEW_PROGRESS, MANAGE_CONTENT
- **1 Grade**: Grade 6
- **1 Book**: English 6 – Global Success
- **1 Unit**: My New School
- **2 Lessons**: Listening, Reading
- **1 Listening Content**
- **3 Questions**: 2 Listening, 1 Reading

## 🔐 Environment Variables

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/english6_db?schema=public"

# JWT
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000
NODE_ENV="development"
```

## 📚 Tài liệu tham khảo

- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Documentation](https://expressjs.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## 🤝 Đóng góp

Dự án đang trong giai đoạn phát triển. Mọi đóng góp đều được hoan nghênh!

## 📄 License

MIT License
