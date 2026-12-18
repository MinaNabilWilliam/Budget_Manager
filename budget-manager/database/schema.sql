CREATE DATABASE IF NOT EXISTS budget_manager;
USE budget_manager;

CREATE TABLE IF NOT EXISTS app_users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    username VARCHAR(80) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS transactions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    type VARCHAR(20) NOT NULL,
    category VARCHAR(100) NOT NULL,
    transaction_date DATE NOT NULL,
    PRIMARY KEY (id)
);

INSERT INTO transactions (title, amount, type, category, transaction_date) VALUES
('Monthly salary', 15000.00, 'INCOME', 'Salary', '2026-12-01'),
('Freelance website', 3500.00, 'INCOME', 'Other', '2026-12-04'),
('Groceries', 1250.50, 'EXPENSE', 'Food', '2026-12-08'),
('Electricity bill', 650.00, 'EXPENSE', 'Bills', '2026-12-10'),
('Transportation', 300.00, 'EXPENSE', 'Transport', '2026-12-12');
