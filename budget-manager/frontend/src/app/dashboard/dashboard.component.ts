import { Component, OnInit } from '@angular/core';
import { BudgetSummary, Transaction, TransactionType } from '../models/transaction.model';
import { TransactionService } from '../services/transaction.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  transactions: Transaction[] = [];
  summary: BudgetSummary = {
    totalIncome: 0,
    totalExpenses: 0,
    currentBalance: 0
  };

  formTransaction: Transaction = this.createEmptyTransaction();
  editingId: number | null = null;
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  readonly categories = ['Salary', 'Food', 'Bills', 'Transport', 'Other'];

  constructor(private transactionService: TransactionService) { }

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.transactionService.getTransactions().subscribe({
      next: (transactions: Transaction[]) => {
        this.transactions = transactions;
        this.loadSummary();
      },
      error: error => {
        console.error('Failed to load transactions:', error);
        this.errorMessage = 'تعذر تحميل المعاملات. تأكد أن Backend يعمل.';
        this.loading = false;
      }
    });
  }

  loadSummary(): void {
    this.transactionService.getSummary().subscribe({
      next: summary => {
        this.summary = summary;
        this.loading = false;
      },
      error: error => {
        console.error('Failed to load summary:', error);
        this.errorMessage = 'تعذر تحميل ملخص الميزانية.';
        this.loading = false;
      }
    });
  }

  submitForm(): void {
    if (!this.formTransaction.title.trim() ||
        !this.formTransaction.category ||
        !this.formTransaction.date ||
        !this.formTransaction.amount ||
        this.formTransaction.amount <= 0) {
      this.errorMessage = 'من فضلك أدخل بيانات صحيحة، والمبلغ لازم يكون أكبر من صفر.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = this.editingId === null
      ? this.transactionService.addTransaction(this.formTransaction)
      : this.transactionService.updateTransaction(this.editingId, this.formTransaction);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId === null
          ? 'تمت إضافة المعاملة بنجاح.'
          : 'تم تعديل المعاملة بنجاح.';
        this.resetForm();
        this.saving = false;
        this.loadDashboard();
      },
      error: error => {
        console.error('Failed to save transaction:', error);
        this.errorMessage = 'حصل خطأ أثناء حفظ المعاملة. راجع البيانات وحاول مرة أخرى.';
        this.saving = false;
      }
    });
  }

  editTransaction(transaction: Transaction): void {
    this.editingId = transaction.id === undefined ? null : transaction.id;
    this.formTransaction = {
      title: transaction.title,
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      date: transaction.date
    };
    this.successMessage = '';
    this.errorMessage = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteTransaction(transaction: Transaction): void {
    if (transaction.id === undefined || !window.confirm('هل أنت متأكد من حذف المعاملة؟')) {
      return;
    }

    this.transactionService.deleteTransaction(transaction.id).subscribe({
      next: () => {
        this.successMessage = 'تم حذف المعاملة بنجاح.';
        if (this.editingId === transaction.id) {
          this.resetForm();
        }
        this.loadDashboard();
      },
      error: error => {
        console.error('Failed to delete transaction:', error);
        this.errorMessage = 'تعذر حذف المعاملة. حاول مرة أخرى.';
      }
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  isIncome(type: TransactionType): boolean {
    return type === 'INCOME';
  }

  private resetForm(): void {
    this.formTransaction = this.createEmptyTransaction();
    this.editingId = null;
  }

  private getLocalDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private createEmptyTransaction(): Transaction {
    return {
      title: '',
      amount: 0,
      type: 'EXPENSE',
      category: 'Other',
      date: this.getLocalDate()
    };
  }
}
