package com.example.budgetmanager.service;

import com.example.budgetmanager.model.BudgetSummary;
import com.example.budgetmanager.model.Transaction;
import com.example.budgetmanager.model.TransactionType;
import com.example.budgetmanager.repository.TransactionRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionServiceImpl(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Override
    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll(Sort.by(Sort.Direction.DESC, "date").and(Sort.by(Sort.Direction.DESC, "id")));
    }

    @Override
    public Transaction getTransactionById(Long id) {
        return findTransaction(id);
    }

    @Override
    public Transaction createTransaction(Transaction transaction) {
        transaction.setId(null);

        if (transaction.getType() == TransactionType.EXPENSE) {
            BigDecimal currentBalance = getSummary().getCurrentBalance();

            if (transaction.getAmount().compareTo(currentBalance) > 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Insufficient Balance! You cannot spend more than your available balance."
                );
            }
        }

        return transactionRepository.save(transaction);
    }

    @Override
    public Transaction updateTransaction(Long id, Transaction transaction) {
        Transaction existingTransaction = findTransaction(id);
        existingTransaction.setTitle(transaction.getTitle());
        existingTransaction.setAmount(transaction.getAmount());
        existingTransaction.setType(transaction.getType());
        existingTransaction.setCategory(transaction.getCategory());
        existingTransaction.setDate(transaction.getDate());
        return transactionRepository.save(existingTransaction);
    }

    @Override
    public void deleteTransaction(Long id) {
        Transaction transaction = findTransaction(id);
        transactionRepository.delete(transaction);
    }

    @Override
    public BudgetSummary getSummary() {
        List<Transaction> transactions = transactionRepository.findAll();
        BigDecimal income = transactions.stream()
                .filter(item -> item.getType() == TransactionType.INCOME)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal expenses = transactions.stream()
                .filter(item -> item.getType() == TransactionType.EXPENSE)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new BudgetSummary(income, expenses, income.subtract(expenses));
    }

    private Transaction findTransaction(Long id) {
        return transactionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction not found"));
    }
}
