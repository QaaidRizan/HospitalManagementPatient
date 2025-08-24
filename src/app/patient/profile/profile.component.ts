import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../services/notification.service';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

interface Patient {
  id: string; // patientId
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  nationalID: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  bloodGroup: string;
  emergencyContact: string;
  profilePicturePath: string;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  userId: string | null = null;
  patientId: string | null = null;
  isLoading = false;
  isSubmitting = false;
  profileImageUrl: string = 'assets/images/default-avatar.png';
  selectedFile: File | null = null;
  username: string = '';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private notifications: NotificationService
  ) {
    this.profileForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: [''], // Make it optional but keep it to maintain data structure
      phoneNumber: ['', Validators.required],
      nationalID: ['', Validators.required],
      gender: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      address: ['', Validators.required],
      bloodGroup: ['', Validators.required],
      emergencyContact: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.userId = sessionStorage.getItem('user_id');
    if (this.userId) {
      this.loadPatientData();
    }
  }

  loadPatientData(): void {
    if (!this.userId) return;

    this.isLoading = true;
    const url = `${environment.apiBaseUrl}/api/Patients/by-user/${this.userId}`;
    
    this.http.get<Patient>(url).subscribe({
      next: (data) => {
        console.log('API response:', data); // Add this to see full response

        // set patientId from whatever key the API returns (patientId or id)
        this.patientId = (data as any).patientId || (data as any).id || null;
        console.log('Set patientId to:', this.patientId); // Verify patientId is set

        // Set username for header
        this.username = `${data.firstName || ''} ${data.lastName || ''}`.trim();

        // Extra debug: print patientId and full patient object
        console.log('Patient ID (debug):', this.patientId);
        console.log('Patient object (debug):', JSON.stringify(data));

        this.populateForm(data);
        
        // Set profile image if available
        if ((data as any).profilePicturePath) {
          const path = (data as any).profilePicturePath;
          const cleanPath = path.startsWith('/') ? path.substring(1) : path;
          this.profileImageUrl = `${environment.apiBaseUrl}/${cleanPath}`;
        }
        
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading patient data:', err);
        this.notifications.error('Failed to load profile data');
        this.isLoading = false;
      }
    });
  }

  populateForm(patient: Patient): void {
    console.log('Original patient data:', patient);
    
    // Format the date correctly
    let dateOfBirth = '';
    try {
      if (patient.dateOfBirth) {
        // Handle both date strings and date objects
        dateOfBirth = typeof patient.dateOfBirth === 'string' 
          ? patient.dateOfBirth.split('T')[0] 
          : new Date(patient.dateOfBirth).toISOString().split('T')[0];
      }
    } catch (e) {
      console.error('Error formatting date:', e);
    }

    this.profileForm.patchValue({
      firstName: patient.firstName,
      lastName: patient.lastName,
      email: patient.email,
      phoneNumber: patient.phoneNumber,
      nationalID: patient.nationalID,
      gender: patient.gender,
      dateOfBirth: dateOfBirth,
      address: patient.address,
      bloodGroup: patient.bloodGroup,
      emergencyContact: patient.emergencyContact
    });

    // In populateForm method, try this simpler approach:
    if (patient.dateOfBirth) {
      const date = new Date(patient.dateOfBirth);
      if (!isNaN(date.getTime())) {
        this.profileForm.get('dateOfBirth')?.setValue(date);
      }
    }

    console.log('Form after population:', this.profileForm.value);
    console.log('Form validation status:', this.profileForm.valid);
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      // Create a preview
      const reader = new FileReader();
      reader.onload = () => {
        this.profileImageUrl = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  handleImageError(): void {
    this.profileImageUrl = 'assets/images/default-avatar.webp';
  }

  submit(): void {
    console.log('Submit clicked');
    console.log('Form valid:', this.profileForm.valid);
    console.log('Form values:', this.profileForm.value);
    console.log('PatientId:', this.patientId);

    Object.keys(this.profileForm.controls).forEach(key => {
      const control = this.profileForm.get(key);
      console.log(`Field: ${key}, Valid: ${control?.valid}, Errors:`, control?.errors);
    });

    if (this.profileForm.invalid || !this.patientId) {
      console.log('Stopping submission: Form invalid or missing patientId');
      this.profileForm.markAllAsTouched();
      return;
    }

    console.log('Proceeding with submission');
    this.isSubmitting = true;

    const formData = new FormData();

    // Append fields using DTO property names expected by backend.
    // Convert Date -> ISO and ensure all values are strings.
    const getVal = (k: string) => this.profileForm.get(k)?.value;
    const appendIf = (name: string, val: any) => {
      if (val === null || val === undefined) return;
      if (val instanceof Date) formData.append(name, val.toISOString());
      else formData.append(name, String(val));
    };

    appendIf('FirstName', getVal('firstName'));
    appendIf('LastName', getVal('lastName'));
    appendIf('Email', getVal('email')); // optional
    appendIf('PhoneNumber', getVal('phoneNumber'));
    appendIf('NationalID', getVal('nationalID'));
    appendIf('Gender', getVal('gender'));
    // backend expects DateTime? send ISO string
    appendIf('DateOfBirth', getVal('dateOfBirth'));
    appendIf('Address', getVal('address'));
    appendIf('BloodGroup', getVal('bloodGroup'));
    appendIf('EmergencyContact', getVal('emergencyContact'));
    // include IsActive only if you want to update it
    // formData.append('IsActive', String(true));

    // file must match DTO property name (e.g. ProfilePicture)
    if (this.selectedFile) {
      formData.append('ProfilePicture', this.selectedFile);
    }

    const url = `${environment.apiBaseUrl}/api/Patients/${this.patientId}`;

    // Do not set Content-Type header — browser will set multipart boundary
    this.http.put<any>(url, formData).subscribe({
      next: () => {
        this.notifications.success('Profile updated successfully');
        this.isSubmitting = false;
      },
      error: (err) => {
        console.error('Error updating profile:', err);
        console.error('Server error body:', err.error); // inspect model state / validation messages
        this.notifications.error('Failed to update profile');
        this.isSubmitting = false;
      }
    });
  }
}

