# Budget Manager

A beginner-friendly full-stack Budget Manager built with Spring Boot, Angular 14, and MySQL.

## Features

- Dashboard cards for total income, total expenses, and current balance.
- Add, view, edit, and delete income/expense transactions.
- Transaction fields: title, amount, type, category, and date.
- Transactions are returned in date-descending order.
- Summary totals are recalculated from the database after every change.
- Basic backend validation, HTTP status responses, loading/error messages, and responsive styling.

## Technology versions

- Java 17
- Spring Boot 3.5.9 (lecture does not pin a Spring Boot release; this is the selected Java 17-compatible stable version)
- Maven
- MySQL 8.x
- Angular 14.2.12
- Angular CLI 14.2.12
- Node.js 16.20.x and npm (the Angular lecture's classroom environment)

## 1. Create the MySQL database

1. Start MySQL Server.
2. Open MySQL Workbench or a MySQL terminal.
3. Import/run `database/schema.sql`.

For a terminal, from the project root run:

```bash
mysql -u root -p < database/schema.sql
```

The script creates `budget_manager`, creates the `transactions` table, and inserts five sample transactions.

## 2. Set the MySQL password

Open:

`backend/src/main/resources/application.properties`

Change:

```properties
spring.datasource.password=YOUR_PASSWORD
```

to the password configured for your local MySQL `root` user. Keep the database name and URL as provided unless your MySQL server uses a different port.

## 3. Run the Spring Boot backend

Make sure Java 17 and Maven are installed. In a terminal:

```bash
cd budget-manager/backend
mvn spring-boot:run
```

The API starts at `http://localhost:8080`.

### Authentication (JWT)

The first screen lets a user create an account or sign in. Passwords are stored as BCrypt hashes; the backend returns a signed JWT that Angular stores locally and sends as `Authorization: Bearer <token>` for transaction API requests. Tokens expire after 24 hours. The transaction API requires authentication. For a production deployment, set a long random `APP_JWT_SECRET` environment variable and use HTTPS.

Authentication endpoints (public):

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account (username min 3 chars, password min 8 chars) |
| POST | `/api/auth/login` | Verify credentials and return a JWT |

Useful transaction endpoints (JWT required):

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/transactions` | List transactions, newest date first |
| GET | `/api/transactions/summary` | Get income, expenses, and balance |
| GET | `/api/transactions/{id}` | Get one transaction |
| POST | `/api/transactions` | Add a transaction |
| PUT | `/api/transactions/{id}` | Edit a transaction |
| DELETE | `/api/transactions/{id}` | Delete a transaction |

Example JSON for POST/PUT:

```json
{
  "title": "Monthly salary",
  "amount": 15000.00,
  "type": "INCOME",
  "category": "Salary",
  "date": "2026-12-01"
}
```

## 4. Run the Angular frontend

Use Node.js 16.20.x for the Angular 14 course setup. Install dependencies and start the dev server:

```bash
cd budget-manager/frontend
npm install
npm start
```

Open `http://localhost:4200` if it does not open automatically.

## 5. Run order

1. MySQL Server.
2. Spring Boot backend on port `8080`.
3. Angular frontend on port `4200`.

The backend allows the Angular development origin `http://localhost:4200` through its centralized CORS security configuration. Transaction endpoints require a valid JWT.

## SQL Injection protection

- Database access uses Spring Data JPA repositories (`findAll`, `findById`, `save`, `delete`) rather than concatenating user input into SQL strings.
- Repository method parameters are bound by the framework; request bodies are validated and path IDs are typed as `Long`.
- Do not add SQL by concatenating request values. If a custom query is ever required, use named/indexed parameters (for example `:username`) rather than string concatenation.
- Test safely with a title/category containing text such as `' OR '1'='1`; it should be stored as ordinary text, not interpreted as SQL. The transaction API still requires a JWT.

## Security notes

JWT authenticates access to the API; it does not encrypt traffic. Use HTTPS in deployment. This learning project keeps the budget transactions in one shared list for all authenticated accounts; per-user transaction ownership would require a separate data-model change. The default JWT secret is for local development only and must be overridden using `APP_JWT_SECRET` before deployment.

## Lecture conventions used

- **Lecture 1:** Java 17, Spring-managed components, constructor dependency injection, a root package containing the main application class, and the layered `Controller → Service → Repository` architecture. The service is represented by an interface and implementation; the repository extends `JpaRepository`.
- **Lecture 2:** JPA entity mapping with `@Entity`, `@Table`, `@Id`, `@GeneratedValue(strategy = GenerationType.IDENTITY)`, `@Column`, and an enum persisted with `EnumType.STRING`. Updates and deletes operate on the existing entity found by ID.
- **Lecture 3:** Angular 14 module-based structure using `AppModule`, `AppRoutingModule`, `FormsModule`, and `HttpClientModule`; API requests live in an injectable Angular service and return `Observable` values consumed with `subscribe`. Templates use `*ngIf`, `*ngFor`, and `[(ngModel)]`. CORS is configured for the Angular dev server.
- The lectures do not prescribe a specific Spring Boot release or a Budget Manager DTO contract. Therefore the project uses a Java 17-compatible Spring Boot release and simple entity-based request bodies, avoiding extra DTO layers and heavy libraries.

## Notes

- `backend/src/main/resources/application.properties` uses `spring.jpa.hibernate.ddl-auto=update` as in the lecture's learning setup.
- The SQL file is safe to import into a fresh database. If you import it repeatedly, it will insert another copy of the sample rows.
- `node_modules` and Maven build output are not included in the ZIP; install/build tools download dependencies on the first run.

## Existing database upgrade

If you already created `budget_manager` before adding JWT, you do not need to rerun the full `database/schema.sql` (that script also inserts sample transactions). With `spring.jpa.hibernate.ddl-auto=update`, Hibernate creates the new `app_users` table on backend startup. Alternatively, run `database/migrations/V2__create_app_users.sql` once in MySQL Workbench.

## Security test checklist

See [`SECURITY_TESTING.md`](SECURITY_TESTING.md) for Postman steps to register/login, verify JWT enforcement, and safely test SQL-injection-like input.
