
Add this to your `.gitlab-ci.yml` for integration testing:

```yaml
stages:
  - test

integration_tests:
  stage: test
  script:
    - curl -X POST "$BASE_URL/auth/register" -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"Test1234!"}'
    - curl -X POST "$BASE_URL/auth/login" -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"Test1234!"}'
    - curl -X POST "$BASE_URL/onboarding/profile" -H "Authorization: Bearer $AUTH_TOKEN" -H "Content-Type: application/json" -d '{"firstname":"John","lastname":"Doe","country":"USA","phone_number":"+1234567890"}'
    - curl -X GET "$BASE_URL/user" -H "Authorization: Bearer $AUTH_TOKEN"
```

Set `$BASE_URL` and `$AUTH_TOKEN` as environment variables in GitLab CI/CD settings.
