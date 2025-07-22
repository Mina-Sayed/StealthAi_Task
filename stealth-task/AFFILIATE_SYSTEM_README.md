# NestJS Affiliate System

A comprehensive affiliate/referral system built with NestJS, TypeORM, and PostgreSQL. This system allows users to refer other users and earn points based on the referral type.

## Features

- ✅ **Unique Referral Codes**: Each user gets a unique 8-character referral code
- ✅ **Point System**: 10 points for direct referrals, 5 points for indirect referrals
- ✅ **Referral Tracking**: Complete tracking of who invited whom
- ✅ **Duplicate Prevention**: Prevents the same user from being referred multiple times by the same referrer
- ✅ **Self-Referral Prevention**: Users cannot refer themselves
- ✅ **Transaction Safety**: Database transactions ensure data consistency
- ✅ **Comprehensive Statistics**: Detailed referral stats and history
- ✅ **Validation**: Input validation with class-validator
- ✅ **Production Ready**: Clean, modular, and scalable code

## Business Logic

### Referral Types

1. **Direct Referral (10 points)**: When a user signs up for the first time using someone's referral code
2. **Indirect Referral (5 points)**: When a user who was already referred by someone else uses another referral code

### Key Rules

- Each user has a unique 8-character referral code
- Users cannot refer themselves
- The same user cannot be referred multiple times by the same referrer
- Points are awarded immediately upon successful referral processing
- All referral operations are wrapped in database transactions

## Installation

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your PostgreSQL database configuration:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=password
   DB_NAME=affiliate_system
   NODE_ENV=development
   PORT=3000
   ```

3. **Set up PostgreSQL database**:
   ```sql
   CREATE DATABASE affiliate_system;
   ```

4. **Start the application**:
   ```bash
   pnpm start:dev
   ```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  password VARCHAR(255),
  referral_code VARCHAR(20) UNIQUE NOT NULL,
  points INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Referrals Table
```sql
CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  referrer_id UUID NOT NULL REFERENCES users(id),
  referred_id UUID NOT NULL REFERENCES users(id),
  referral_code VARCHAR(20) NOT NULL,
  status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
  type ENUM('direct', 'indirect') DEFAULT 'direct',
  points_awarded INTEGER DEFAULT 0,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(referrer_id, referred_id)
);
```

## API Endpoints

### User Management

#### Create User (with optional referral)
```http
POST /users
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "password123",
  "referralCode": "ABC12345"  // Optional
}
```

#### Get User
```http
GET /users/{userId}
```

#### Get All Users
```http
GET /users?limit=50&offset=0
```

### Referral Operations

#### Validate Referral Code
```http
GET /users/referral/{referralCode}/validate
```

#### Get Referrer Information
```http
GET /users/referral/{referralCode}/info
```

#### Get Referral Statistics
```http
GET /users/{userId}/referral-stats
```

#### Get Referral History
```http
GET /users/{userId}/referral-history?limit=50&offset=0
```

## Usage Examples

### Example 1: Basic User Registration
```typescript
const createUserDto: CreateUserDto = {
  email: 'alice@example.com',
  name: 'Alice Johnson',
  password: 'password123',
};

const user = await userService.createUser(createUserDto);
console.log('Referral Code:', user.referralCode);
```

### Example 2: User Registration with Referral
```typescript
const createUserDto: CreateUserDto = {
  email: 'bob@example.com',
  name: 'Bob Smith',
  password: 'password123',
  referralCode: 'ABC12345', // Alice's referral code
};

const user = await userService.createUser(createUserDto);
// Alice gets 10 points for this direct referral
```

### Example 3: Validate Referral Code
```typescript
const isValid = await referralService.validateReferralCode('ABC12345');
if (isValid) {
  const referrerInfo = await referralService.getReferrerInfo('ABC12345');
  console.log('Referrer:', referrerInfo.referrer.name);
}
```

### Example 4: Get Referral Statistics
```typescript
const stats = await referralService.getReferralStats(userId);
console.log('Total Points:', stats.user.totalPoints);
console.log('Total Referrals:', stats.referralStats.totalReferrals);
console.log('Direct Referrals:', stats.referralStats.directReferrals);
```

## Code Structure

```
src/
├── entities/           # TypeORM entities
│   ├── user.entity.ts
│   ├── referral.entity.ts
│   └── index.ts
├── dto/               # Data Transfer Objects
│   ├── create-user.dto.ts
│   ├── process-referral.dto.ts
│   └── index.ts
├── services/          # Business logic
│   ├── user.service.ts
│   ├── referral.service.ts
│   └── index.ts
├── modules/           # NestJS modules
│   ├── user.module.ts
│   └── user.controller.ts
├── config/            # Configuration
│   └── database.config.ts
└── examples/          # Usage examples and tests
    ├── affiliate-system.example.ts
    └── affiliate-system.spec.ts
```

## Key Components

### Entities

- **User**: Stores user information, referral codes, and points
- **Referral**: Tracks referral relationships and point awards

### Services

- **UserService**: Handles user creation and management
- **ReferralService**: Implements all referral business logic

### Features

- **Automatic Referral Code Generation**: 8-character alphanumeric codes
- **Point Calculation**: Dynamic point calculation based on referral type
- **Transaction Safety**: All operations use database transactions
- **Comprehensive Validation**: Input validation and business rule enforcement

## Testing

Run the test suite:
```bash
pnpm test
```

Run integration tests:
```bash
pnpm test:e2e
```

## Production Considerations

1. **Password Hashing**: The example doesn't hash passwords - use bcrypt in production
2. **Environment Variables**: Use proper secret management
3. **Database Migrations**: Use TypeORM migrations instead of synchronize
4. **Rate Limiting**: Implement rate limiting for referral endpoints
5. **Monitoring**: Add logging and monitoring for referral activities
6. **Caching**: Consider caching frequently accessed referral data

## Error Handling

The system includes comprehensive error handling:

- **NotFoundException**: Invalid referral codes or user IDs
- **ConflictException**: Duplicate referrals or existing users
- **BadRequestException**: Self-referrals or invalid data
- **ValidationPipe**: Automatic DTO validation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## License

This project is licensed under the MIT License.
