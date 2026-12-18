# Security feature test guide

Run MySQL, then the Spring Boot API, then Angular.

## 1. Create an account and receive a JWT

Use Postman:

- Method: `POST`
- URL: `http://localhost:8080/api/auth/register`
- Header: `Content-Type: application/json`
- Body (raw JSON):

```json
{
  "username": "student1",
  "password": "StrongPass123"
}
```

The response contains `token` and `username`. The Angular app performs this flow through its login/register screen automatically.

## 2. Verify that the API is protected

Send `GET http://localhost:8080/api/transactions` without an Authorization header. The request must be rejected (401 or 403, depending on Spring Security's entry-point response).

Repeat with this header:

`Authorization: Bearer <paste-token-here>`

The request should return the transaction list.

## 3. Verify SQL-injection-safe handling

With a valid JWT, send a normal transaction request to `POST http://localhost:8080/api/transactions`:

```json
{
  "title": "' OR '1'='1",
  "amount": 1.00,
  "type": "EXPENSE",
  "category": "Security test",
  "date": "2026-12-18"
}
```

The string in `title` must be handled as ordinary text. It must not change the SQL query or return other users' records. Delete this test transaction afterward if desired.

## 4. What protects the application

- Spring Data JPA repository methods bind values as parameters; application code does not concatenate request strings into SQL statements.
- `@Valid` and Bean Validation reject missing/invalid transaction fields.
- Spring Security requires a valid signed, unexpired JWT for transaction endpoints.
- Passwords are stored using BCrypt, never as plain text.

This is a learning implementation, not a production security audit. Use HTTPS, a strong random `APP_JWT_SECRET`, rate limiting, secure deployment settings, and per-user transaction ownership before exposing it publicly.
