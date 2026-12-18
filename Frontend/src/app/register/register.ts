import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth, RegisterRequest } from '../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  name = '';
  email = '';
  password = '';
  message = '';
  isLoading = false;

  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  onRegister(): void {
    const details: RegisterRequest = {
      name: this.name.trim(),
      email: this.email.trim(),
      password: this.password
    };

    if (!details.name || !details.email || details.password.length < 8) {
      this.message = 'Enter your name, a valid email, and a password of at least 8 characters.';
      return;
    }

    this.isLoading = true;
    this.message = '';

    this.auth.register(details).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/login'], {
          queryParams: { registered: 'true' }
        });
      },
      error: (error) => {
        this.isLoading = false;
        this.message = error.status === 409
          ? 'This email is already registered.'
          : error.status === 0
            ? 'Unable to reach the backend. Check that it is running.'
            : 'Unable to register. Please check your details and try again.';
      }
    });
  }
}
