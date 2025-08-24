import { NgModule } from '@angular/core';

import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { SignupStep1Component } from './auth/signup-step1/signup-step1.component';
import { SignupStep2OtpComponent } from './auth/signup-step2-otp/signup-step2-otp.component';
import { SignupStep3CompleteComponent } from './auth/signup-step3-complete/signup-step3-complete.component';
import { ForgotPasswordStep1Component } from './auth/forgot-password-step1/forgot-password-step1.component';
import { ForgotPasswordStep2OtpComponent } from './auth/forgot-password-step2-otp/forgot-password-step2-otp.component';
import { ForgotPasswordStep3CompleteComponent } from './auth/forgot-password-step3-complete/forgot-password-step3-complete.component';
import { DashboardComponent } from './patient/dashboard/dashboard.component';
import { ProfileComponent } from './patient/profile/profile.component';
import { AppointmentsComponent } from './patient/appointments/appointments.component';
import { MyAppointmentsComponent } from './patient/my-appointments/my-appointments.component';
import { MedicalRecordsComponent } from './patient/medical-records/medical-records.component';
import { PrescriptionsComponent } from './patient/prescriptions/prescriptions.component';
import { DoctorProfileComponent } from './patient/doctor-profile/doctor-profile.component';
import { RequireEmailGuard } from './guards/require-email.guard';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupStep1Component },
  { path: 'signup/verify-otp', component: SignupStep2OtpComponent, canActivate: [RequireEmailGuard], data: { requiresEmailRedirectTo: '/signup' } },
  { path: 'signup/complete', component: SignupStep3CompleteComponent, canActivate: [RequireEmailGuard], data: { requiresEmailRedirectTo: '/signup' } },

  { path: 'forgot-password', component: ForgotPasswordStep1Component },
  { path: 'forgot-password/verify-otp', component: ForgotPasswordStep2OtpComponent, canActivate: [RequireEmailGuard], data: { requiresEmailRedirectTo: '/forgot-password' } },
  { path: 'forgot-password/complete', component: ForgotPasswordStep3CompleteComponent, canActivate: [RequireEmailGuard], data: { requiresEmailRedirectTo: '/forgot-password' } },
  
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'appointments', component: AppointmentsComponent, canActivate: [AuthGuard] },
  { path: 'my-appointments', component: MyAppointmentsComponent, canActivate: [AuthGuard] },
  { path: 'medical-records', component: MedicalRecordsComponent, canActivate: [AuthGuard] },
  { path: 'prescriptions', component: PrescriptionsComponent, canActivate: [AuthGuard] },
  { path: 'doctor-profile', component: DoctorProfileComponent, canActivate: [AuthGuard] }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
