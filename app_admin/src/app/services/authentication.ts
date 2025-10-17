import { Inject, Injectable } from '@angular/core';
import { BROWSER_STORAGE } from '../storage';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';
import { TripDataService } from '../services/trip-data';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  // Variable to handle Authentication Responses (holds latest token response)
  authResp: AuthResponse = new AuthResponse();

  // Setup our storage and service access
  constructor(
    @Inject(BROWSER_STORAGE) private storage: Storage,
    private tripDataService: TripDataService
  ) {}
  // Get our token from Storage; always return a string
  public getToken(): string {
    const out = this.storage.getItem('travlr-token');
    return out ? out : '';
  }

  // Save our token to Storage
  public saveToken(token: string): void {
    this.storage.setItem('travlr-token', token);
  }

  // Logout: remove token from Storage
  public logout(): void {
    this.storage.removeItem('travlr-token');
  }

    // Check if user has a valid (unexpired) token
  public isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      // exp is seconds since epoch; Date.now() is ms
      return payload.exp > (Date.now() / 1000);
    } catch {
      return false;
    }
  }

  // Retrieve the current user (call this AFTER confirming isLoggedIn() is true)
  public getCurrentUser(): User {
    const token = this.getToken();
    const payload = JSON.parse(atob(token.split('.')[1]));
    const { email, name } = payload;
    return { email, name } as User;
  }

  // Login using TripDataService; save token on success
  public login(user: User, passwd: string): void {
    this.tripDataService.login(user, passwd).subscribe({
      next: (value: AuthResponse) => {
        if (value?.token) {
          // console.log(value);
          this.authResp = value;
          this.saveToken(this.authResp.token);
        }
      },
      error: (err: any) => {
        console.log('Error:', err);
      }
    });
  }

  // Register using TripDataService; save token on success
  public register(user: User, passwd: string): void {
    this.tripDataService.register(user, passwd).subscribe({
      next: (value: AuthResponse) => {
        if (value?.token) {
          // console.log(value);
          this.authResp = value;
          this.saveToken(this.authResp.token);
        }
      },
      error: (err: any) => {
        console.log('Error:', err);
      }
    });
  }
}
