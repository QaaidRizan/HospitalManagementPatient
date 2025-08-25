import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialogModule } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { AvailableDoctorComponent } from './patient/available-doctor/available-doctor.component';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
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
import { DoctorAvalableUltilityComponent } from './patient/doctor-avalable-ultility/doctor-avalable-ultility.component';
import { PublicHeaderComponent } from './public/header/header.component';
import { PublicFooterComponent } from './public/footer/footer.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    AvailableDoctorComponent,
    SignupStep1Component,
    SignupStep2OtpComponent,
    SignupStep3CompleteComponent,
    ForgotPasswordStep1Component,
    ForgotPasswordStep2OtpComponent,
    ForgotPasswordStep3CompleteComponent,
    DashboardComponent,
    ProfileComponent,
    AppointmentsComponent,
    MyAppointmentsComponent,
    MedicalRecordsComponent,
    PrescriptionsComponent,
    DoctorProfileComponent,
    DoctorAvalableUltilityComponent,
    PublicHeaderComponent,
    PublicFooterComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatSnackBarModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatDatepickerModule,
    MatNativeDateModule,  // Required for datepicker to work
    MatTabsModule,
    MatDialogModule,
    MatChipsModule,
    AppRoutingModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
