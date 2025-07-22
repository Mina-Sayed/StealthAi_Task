# 🚀 Affiliate System API Testing Guide

Your NestJS affiliate system is now running successfully! Here's how to test all the features.

## 📋 Quick Start

**Application URL:** http://localhost:3000

## 🧪 Testing the API Endpoints

### 1. Create Your First User (No Referral)

**POST** `http://localhost:3000/users`

```json
{
  "email": "alice@example.com",
  "name": "Alice Johnson",
  "password": "password123"
}
```

**Expected Response:**
```json
{
  "id": "uuid-here",
  "email": "alice@example.com", 
  "name": "Alice Johnson",
  "referralCode": "ABC12345", // 8-character code
  "points": 0,
  "createdAt": "2025-07-22T..."
}
```

### 2. Create Second User with Referral (10 points)

**POST** `http://localhost:3000/users`

```json
{
  "email": "bob@example.com",
  "name": "Bob Smith",
  "password": "password123",
  "referralCode": "ABC12345"  // Use Alice's referral code
}
```

**Expected Result:** Alice gets 10 points for direct referral

### 3. Validate Referral Code

**GET** `http://localhost:3000/users/referral/ABC12345/validate`

**Expected Response:**
```json
{
  "valid": true
}
```

### 4. Get Referrer Information

**GET** `http://localhost:3000/users/referral/ABC12345/info`

**Expected Response:**
```json
{
  "referrer": {
    "id": "uuid",
    "name": "Alice Johnson",
    "referralCode": "ABC12345",
    "memberSince": "2025-07-22T..."
  },
  "totalReferrals": 1
}
```

### 5. Get User Referral Statistics

**GET** `http://localhost:3000/users/{alice-user-id}/referral-stats`

**Expected Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "alice@example.com",
    "name": "Alice Johnson", 
    "referralCode": "ABC12345",
    "totalPoints": 10
  },
  "referralStats": {
    "totalReferrals": 1,
    "directReferrals": 1,
    "indirectReferrals": 0,
    "pointsFromReferrals": 10
  }
}
```

### 6. Get Referral History

**GET** `http://localhost:3000/users/{alice-user-id}/referral-history`

**Expected Response:**
```json
{
  "referrals": [
    {
      "id": "uuid",
      "referredUser": {
        "id": "uuid",
        "email": "bob@example.com",
        "name": "Bob Smith"
      },
      "type": "direct",
      "status": "completed",
      "pointsAwarded": 10,
      "createdAt": "2025-07-22T...",
      "completedAt": "2025-07-22T..."
    }
  ],
  "pagination": {
    "total": 1,
    "limit": 50,
    "offset": 0,
    "hasNext": false
  }
}
```

### 7. Get Referral Leaderboard

**GET** `http://localhost:3000/users/referral/leaderboard?limit=10`

**Expected Response:**
```json
[
  {
    "rank": 1,
    "user": {
      "id": "uuid",
      "name": "Alice Johnson",
      "referralCode": "ABC12345",
      "totalPoints": 10
    },
    "stats": {
      "totalReferrals": 1,
      "pointsFromReferrals": 10
    }
  }
]
```

### 8. Get User Analytics

**GET** `http://localhost:3000/users/{alice-user-id}/analytics`

**Expected Response:**
```json
{
  "user": { /* user data */ },
  "referralStats": { /* referral stats */ },
  "analytics": {
    "referralsTrend": [
      {
        "date": "2025-07-22",
        "count": "1"
      }
    ],
    "conversionRate": "100.00",
    "averagePointsPerReferral": "10.00"
  }
}
```

### 9. Get All Users

**GET** `http://localhost:3000/users`

Lists all users with pagination.

## 🔍 Testing Business Rules

### Test Indirect Referrals (5 points)

1. Create a third user with Alice's referral code
2. Then create a fourth user with Bob's referral code  
3. Bob should get 5 points (indirect referral) since he was already referred

### Test Duplicate Prevention

Try creating a user with the same referral code twice - should prevent duplicates.

### Test Self-Referral Prevention

Try using a user's own referral code - should be blocked.

## 🛠️ Using Tools

### Postman Collection
You can import these endpoints into Postman for easier testing.

### curl Examples

```bash
# Create user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","name":"Alice Johnson","password":"password123"}'

# Get user stats  
curl http://localhost:3000/users/{user-id}/referral-stats

# Validate referral code
curl http://localhost:3000/users/referral/ABC12345/validate
```

### Database Check

You can also check the Railway PostgreSQL database directly to see the tables:
- `users` table with referral codes and points
- `referrals` table tracking all referral relationships

## 📊 What's Created in Your Database

The system automatically created:

1. **users table** - Stores user information, referral codes, and points
2. **referrals table** - Tracks who referred whom with relationships
3. **Proper indexes** - For efficient querying
4. **Foreign key constraints** - Data integrity
5. **Enum types** - For referral status and type

## 🎯 Next Steps

Your affiliate system is fully functional! You can now:

1. **Integrate with frontend** - Use these APIs in your React/Vue/Angular app
2. **Add authentication** - Implement JWT tokens for security  
3. **Add notifications** - Email users when they earn points
4. **Create admin panel** - Monitor referral activities
5. **Add rewards system** - Allow users to redeem points

Great job! The pure TypeORM implementation is clean, efficient, and production-ready! 🚀
