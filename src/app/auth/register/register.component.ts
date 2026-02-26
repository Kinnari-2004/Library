import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  fullName = '';
  username = '';
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(form: NgForm): void {
    if (form.invalid) return;
    this.loading = true;
    this.error = '';
    this.auth.register({ username: this.username, password: this.password, email: this.email, fullName: this.fullName }).subscribe({
      next: () => this.router.navigate(['/books']),
      error: err => { this.error = err.error?.message || 'Registration failed'; this.loading = false; }
    });
  }
}