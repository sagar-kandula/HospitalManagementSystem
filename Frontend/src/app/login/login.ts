
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Auth, LoginRequest } from '../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login implements OnInit {
  email = '';
  password = '';
  message = '';
  messageType: 'success' | 'error' = 'error';
  isLoading = false;

  constructor(
    private auth: Auth,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.has('registered')) {
      this.message = 'Registration successful. Please log in.';
      this.messageType = 'success';
    }
  }

  onLogin(): void {
    if (!this.email || !this.password) {
      this.message = 'Please enter your email and password.';
      this.messageType = 'error';
      return;
    }

    const credentials: LoginRequest = {
      email: this.email,
      password: this.password
    };

    this.isLoading = true;
    this.message = '';
    this.messageType = 'error';

    this.auth.login(credentials).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading = false;

        this.message =
          error.status === 401
            ? 'Invalid email or password.'
            : 'Unable to log in. Check that the backend is running.';
      }
    });
  }
}
