# Stealth AI Affiliate System with JWT Authentication

A complete affiliate system built with NestJS, TypeORM, and JWT authentication.

## Features

### Core Affiliate System
- ✅ Unique referral codes for each user
- ✅ 10 points for first-time referrals
- ✅ 5 points for subsequent referrals  
- ✅ Duplicate referral prevention
- ✅ Comprehensive referral tracking
- ✅ Referral analytics and leaderboard

### Security Features
- ✅ JWT Authentication & Authorization
- ✅ Password encryption with bcrypt (12 salt rounds)
- ✅ Password strength validation
- ✅ Protected routes with JWT guards
- ✅ User authentication middleware

### Database
- ✅ TypeORM with PostgreSQL (Railway hosting)
- ✅ Automatic schema synchronization
- ✅ Entity relationships and constraints
- ✅ Transaction handling for data integrity

## API Endpoints

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "Ahmed Ali",
  "email": "ahmed@example.com",
  "password": "StrongPassword123!",
  "referralCode": "ABC123" // optional
}
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "ahmed@example.com",
    "points": 0,
    "referralCode": "DEF456"
  }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "ahmed@example.com",
  "password": "StrongPassword123!"
}
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "ahmed@example.com",
    "points": 15,
    "referralCode": "DEF456"
  }
}
```

#### Get Profile (Protected)
```http
GET /auth/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### User Management Endpoints

#### Create User (Legacy endpoint)
```http
POST /users
Content-Type: application/json

{
  "name": "Sara Mohamed",
  "email": "sara@example.com",
  "referralCode": "DEF456"
}
```

#### Get User
```http
GET /users/:id
```

#### Get User Referral Stats (Protected)
```http
GET /users/:id/referral-stats
Authorization: Bearer {jwt_token}
```

#### Get User Referral History (Protected)
```http
GET /users/:id/referral-history?limit=10&offset=0
Authorization: Bearer {jwt_token}
```

#### Change Password (Protected)
```http
PUT /users/:id/change-password
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewStrongPassword456!"
}
```

### Referral System Endpoints

#### Validate Referral Code
```http
GET /users/referral/ABC123/validate
```

#### Get Referrer Info
```http
GET /users/referral/ABC123/info
```

#### Get Referral Leaderboard
```http
GET /users/referral/leaderboard?limit=10
```

## Setup Instructions

### 1. Install Dependencies
```bash
cd stealth-task
pnpm install
```

### 2. Environment Configuration
Create `.env` file:
```env
# Database Configuration (Railway PostgreSQL)
DB_HOST=shortline.proxy.rlwy.net
DB_PORT=59582
DB_USERNAME=postgres
DB_PASSWORD=GWRelDLKZgxXKMAWDaacNezHroOCUIfb
DB_NAME=railway

# Application Configuration
NODE_ENV=development
PORT=3000
JWT_SECRET=stealth_ai_affiliate_system_jwt_secret_key_2024
```

### 3. Run Application
```bash
# Development mode
pnpm run start:dev

# Production mode
pnpm run start:prod
```

## Authentication Flow

### 1. User Registration
- User registers with email, password, and optional referral code
- Password is encrypted using bcrypt with 12 salt rounds
- If referral code provided, referral relationship is created
- JWT token is issued immediately upon registration

### 2. User Login
- User provides email and password
- System validates credentials
- JWT token issued with 24-hour expiration

### 3. Protected Routes
- JWT token must be provided in Authorization header
- Format: `Authorization: Bearer {token}`
- Token is validated on each protected request

## Business Logic

### Referral Point System
- **First referral by a user**: 10 points to referrer
- **Additional referrals by same user**: 5 points to referrer
- **Duplicate prevention**: Same user cannot be referred multiple times
- **Self-referral prevention**: Users cannot refer themselves

### Password Security
- Minimum 8 characters required
- Must contain uppercase, lowercase, numbers, and special characters
- Encrypted using bcrypt with 12 salt rounds
- Password strength validation with suggestions

## Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `email` (Unique)
- `name` 
- `password` (Encrypted)
- `referralCode` (Unique, Auto-generated)
- `points` (Default: 0)
- `isActive` (Default: true)
- `createdAt`, `updatedAt`

### Referrals Table
- `id` (UUID, Primary Key)
- `referrerId` (Foreign Key to Users)
- `referredId` (Foreign Key to Users)
- `status` (pending, completed, cancelled)
- `type` (direct, indirect)
- `pointsAwarded`
- `createdAt`, `updatedAt`

## Testing Examples

### Complete User Journey

#### For PowerShell (Windows):
```powershell
# 1. Register first user (without referral)
curl -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{`"name`":`"Ahmed Ali`",`"email`":`"ahmed@example.com`",`"password`":`"StrongPass123!`"}"

# 2. Register second user with referral (use the referralCode from step 1 response)
curl -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d "{`"name`":`"Sara Mohamed`",`"email`":`"sara@example.com`",`"password`":`"StrongPass456!`",`"referralCode`":`"[Ahmed_referral_code]`"}"

# 3. Login
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{`"email`":`"ahmed@example.com`",`"password`":`"StrongPass123!`"}"

# 4. Get profile (use token from login)
curl -X GET http://localhost:3000/auth/profile -H "Authorization: Bearer [jwt_token]"

# 5. Check referral stats
curl -X GET http://localhost:3000/users/[user_id]/referral-stats -H "Authorization: Bearer [jwt_token]"
```

#### For Bash/Linux/Mac:
```bash
# 1. Register first user
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ahmed Ali","email":"ahmed@example.com","password":"StrongPass123!"}'

# 2. Register second user with referral
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Sara Mohamed","email":"sara@example.com","password":"StrongPass456!","referralCode":"[Ahmed_referral_code]"}'

# 3. Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ahmed@example.com","password":"StrongPass123!"}'

# 4. Get profile (use token from login)
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer [jwt_token]"

# 5. Check referral stats
curl -X GET http://localhost:3000/users/[user_id]/referral-stats \
  -H "Authorization: Bearer [jwt_token]"
```

## Security Features

- **JWT Tokens**: 24-hour expiration, configurable secret
- **Password Encryption**: bcrypt with 12 salt rounds
- **Route Protection**: JWT guards on sensitive endpoints
- **Input Validation**: Comprehensive DTO validation
- **Error Handling**: Secure error messages without sensitive data exposure

## Technology Stack

- **Framework**: NestJS 11.x
- **Database**: PostgreSQL (Railway hosting)
- **ORM**: TypeORM 0.3.25
- **Authentication**: JWT with Passport.js
- **Password Hashing**: bcrypt 6.0.0
- **Validation**: class-validator & class-transformer
- **Language**: TypeScript 5.8.3

## Production Considerations

1. **Environment Variables**: Store JWT_SECRET securely
2. **Database**: Use connection pooling for better performance  
3. **Rate Limiting**: Add request rate limiting middleware
4. **CORS**: Configure CORS for frontend integration
5. **Logging**: Implement comprehensive logging strategy
6. **Monitoring**: Add health checks and metrics endpoints

The system is now ready for production use with comprehensive security and affiliate management features!
