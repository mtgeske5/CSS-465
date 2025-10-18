import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthenticationService } from '../services/authentication';
import { User } from '../models/user';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  public formError: string = '';
  submitted = false;

  credentials = {
    name: '',
    email: '',
    password: ''
  };

  constructor(
    private router: Router,
    private authenticationService: AuthenticationService
  ) {}

  ngOnInit(): void {}

  public onLoginSubmit(): void {
    this.formError = '';
    const { name, email, password } = this.credentials;

    if (!name || !email || !password) {
      this.formError = 'All fields are required, please try again';
      // stay on the login page
      return;
    }

    this.doLogin();
  }

  private doLogin(): void {
    const newUser: User = {
      name: this.credentials.name,
      email: this.credentials.email
    };

    // Trigger login (saves token inside AuthenticationService on success)
    this.authenticationService.login(newUser, this.credentials.password).subscribe({
    next: () => this.router.navigate(['']),  
    error: (err) => {
      this.formError =
        err?.error?.message || 'Login failed. Please check your credentials.';
    }
  });

  

    // Immediate check
    if (this.authenticationService.isLoggedIn()) {
      this.router.navigate(['']);
    } else {
      // Wait briefly to allow async HTTP to complete, then re-check
      setTimeout(() => {
        if (this.authenticationService.isLoggedIn()) {
          this.router.navigate(['']);
        }
      }, 3000);
    }
  }
}
