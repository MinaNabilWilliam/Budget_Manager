package com.example.budgetmanager.service;

import com.example.budgetmanager.model.BudgetSummary;
import com.example.budgetmanager.model.Transaction;

import java.util.List;

public interface TransactionService {
    List<Transaction> getAllTransactions();
    Transaction getTransactionById(Long id);
    Transaction createTransaction(Transaction transaction);
    Transaction updateTransaction(Long id, Transaction transaction);
    void deleteTransaction(Long id);
    BudgetSummary getSummary();
}
