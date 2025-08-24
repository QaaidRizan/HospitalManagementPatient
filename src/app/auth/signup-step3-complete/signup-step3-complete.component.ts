import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AuthDataService } from '../../services/auth-data.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-signup-step3-complete',
  templateUrl: './signup-step3-complete.component.html',
  styleUrls: ['./signup-step3-complete.component.css']
})
export class SignupStep3CompleteComponent implements OnInit {
  isSubmitting = false;
  email: string | null = null;

  form = this.fb.group({
    dateOfBirth: ['', [Validators.required]],
    phoneNumber: ['', [Validators.required]],
    emergencyContact: ['', [Validators.required]],
    gender: ['', [Validators.required]],
    nationalID: ['', [Validators.required]],
    address: ['', [Validators.required]],
    bloodGroup: ['', [Validators.required]]
  });

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private authData: AuthDataService,
    private notifications: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.email = this.authData.getEmail();
    if (!this.email) {
      this.router.navigateByUrl('/signup');
    }
  }

  submit(): void {
    if (!this.email) { return; }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isSubmitting = true;
    const payload = {
      email: this.email,
      dateOfBirth: new Date(this.form.get('dateOfBirth')?.value as string).toISOString(),
      phoneNumber: Number(this.form.get('phoneNumber')?.value),
      emergencyContact: Number(this.form.get('emergencyContact')?.value),
      gender: this.form.get('gender')?.value as string,
      nationalID: this.form.get('nationalID')?.value as string,
      address: this.form.get('address')?.value as string,
      bloodGroup: this.form.get('bloodGroup')?.value as string
    };
    this.auth.signupComplete(payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.notifications.success('Profile completed. You can now log in.');
        this.router.navigateByUrl('/login');
      },
      error: (err) => {
        this.isSubmitting = false;
        this.notifications.error('Could not complete profile');
      }
    });
  }
}


