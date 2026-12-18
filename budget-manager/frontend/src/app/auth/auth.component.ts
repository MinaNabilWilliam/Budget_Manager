import { Component } from '@angular/core';
import { AuthService } from '../services/auth.service';

@Component({ selector: 'app-auth', templateUrl: './auth.component.html' })
export class AuthComponent {
  username = ''; password = ''; isRegister = false; busy = false; error = '';
  constructor(private auth: AuthService) {}
  submit(): void {
    this.error = '';
    if (this.username.trim().length < 3 || this.password.length < 8) { this.error = 'Username must be at least 3 characters and password at least 8 characters.'; return; }
    this.busy = true;
    const request = this.isRegister ? this.auth.register(this.username.trim(), this.password) : this.auth.login(this.username.trim(), this.password);
    request.subscribe({ next: () => { this.busy = false; }, error: e => { this.busy = false; this.error = e.status === 409 ? 'Username already exists.' : (this.isRegister ? 'Could not create account. Check your details.' : 'Login failed. Check username and password.'); } });
  }
}
