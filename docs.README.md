
# API Documentation

This project provides a RESTful API for user authentication, profile management, and onboarding workflows.

## Base URL
```
http://localhost:3000
```

## Authentication

### Register
```
POST /auth/register
```
**Body:**
```json
{
  "email": "user@example.com",
  "password": "StrongPassword123!"
}
```

### Login
```
POST /auth/login
```
**Body:**
```json
{
  "email": "user@example.com",
  "password": "StrongPassword123!"
}
```

### Auth Status
```
GET /auth
Headers: Authorization: Bearer <JWT>
```

### Forgot Password
```
POST /auth/forgot-password
```
**Body:** same as Register

### Reset Password
```
POST /auth/reset-password
```
**Body:** same as Register

### Email Verification
```
POST /auth/email-verification
```
**Body:** same as Register

### OTP Verification
```
POST /auth/otp-verification/:otp
```
**Param:** `otp`


## User

### Get User Profile
```
GET /user
Headers: Authorization: Bearer <JWT>
```

### Update User
```
PATCH /user/:id
```
**Body:**
```json
{
  "firstname": "John",
  "lastname": "Doe",
  "country": "USA",
  "phone_number": "+1234567890"
}
```


## Onboarding (Step-by-Step)

### Add Profile
```
POST /onboarding/profile
Headers: Authorization: Bearer <JWT>
```
**Body:**
```json
{
  "firstname": "John",
  "lastname": "Doe",
  "country": "USA",
  "phone_number": "+1234567890"
}
```

### Add Pin
```
POST /onboarding/pin
Headers: Authorization: Bearer <JWT>
```
**Body:**
```json
{
  "pin": "1234"
}
```

### Add Security Question
```
POST /onboarding/security
Headers: Authorization: Bearer <JWT>
```
**Body:**
```json
{
  "security_question": "Your favorite color?",
  "security_question_answer": "Blue"
}
```

### Add Profile Picture
```
POST /onboarding/profile-picture
Headers: Authorization: Bearer <JWT>
```
**Body:**
```json
{
  "profile_picture": "https://example.com/pic.jpg"
}
```

### Add Skills (for Workers)
```
POST /onboarding/skills
Headers: Authorization: Bearer <JWT>
```
**Body:**
```json
{
  "skills": ["Welding", "Carpentry"]
}
```

### Add Engineering Type (for Contractors)
```
POST /onboarding/engineering-type
Headers: Authorization: Bearer <JWT>
```
**Body:**
```json
{
  "engineering_type": "Civil"
}
```

### Complete KYC
```
POST /onboarding/kyc
Headers: Authorization: Bearer <JWT>
```
**Body:**
```json
{
  "id_type": "National ID",
  "id_number": "ABC123456"
}
```
