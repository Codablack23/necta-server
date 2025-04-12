
Import the following endpoints into Postman:

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/email-verification`
- `POST /auth/otp-verification/:otp`
- `GET /user`
- `PATCH /user/:id`
- `POST /onboarding/profile`
- `POST /onboarding/pin`
- `POST /onboarding/security`
- `POST /onboarding/profile-picture`
- `POST /onboarding/skills`
- `POST /onboarding/engineering-type`
- `POST /onboarding/kyc`

Use environment variables like `{{base_url}}`, `{{auth_token}}`, and `{{user_id}}` for convenience.

Example Header:
```json
{
  "Authorization": "Bearer {{auth_token}}"
}
```
