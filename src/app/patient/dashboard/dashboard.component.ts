import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Doctor {
  doctorId: string;
  userId: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  specialization: string;
  licenseNumber: number;
  department: string;
  title: string;
  description?: string;
  profilePicturePath?: string;
  createdAt: string;
  updatedAt: string;

  // New API shape
  qualifications?: { specializationName: string }[];

  // UI fields used by template (optional so mapping can fill them)
  image?: string;
  name?: string;
  isOnline?: boolean;
  location?: string;
  rating?: number;
  experience?: number;
  consultationFee?: number;
  availableSlots?: string[];
  availabilities: any[]; // Not optional
}

interface Patient {
  // match the API response keys exactly
  patientId: string;
  userId: string;
  firstName: string;
  lastName: string;
  username?: string;
  email?: string;
  phoneNumber?: string;
  nationalID?: string;
  gender?: string;
  dateOfBirth?: string;
  address?: string;
  bloodGroup?: string;
  emergencyContact?: string;
  profilePicturePath?: string; // relative path like "Upload/xxx.png"
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  showProfileDropdown = false;
  searchForm: FormGroup;
  doctors: Doctor[] = [];
  filteredDoctors: Doctor[] = [];
  specializations: string[] = [];
  departments: string[] = [];
  public environment = environment; // expose to template
  userId: string | null = null;
  patient: Patient | null = null;
  isLoadingPatient = false;
  patientError: string | null = null;
  loading: boolean = false;

  // ensure default image exists in src/assets/images/default-avatar.png
  profileImageUrl: string = 'assets/images/default-avatar.webp';
  username: string = '';

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.searchForm = this.fb.group({
      specialization: [''],
      department: [''],
      searchTerm: ['']
    });
  }
  

  ngOnInit(): void {
    this.userId = sessionStorage.getItem('user_id');
    console.log('User ID in dashboard:', this.userId);
    
    if (this.userId) {
      this.loadPatientData();
    }
    
    this.loadDoctors();
    this.setupSearchForm();

     this.searchForm.valueChanges.subscribe(() => {
    this.filterDoctors();
  });
    
  }

  availableDoctors: Doctor[] = [];
 unavailableDoctors: Doctor[] = [];

  loadPatientData(): void {
    if (!this.userId) return;

    this.isLoadingPatient = true;
    this.patientError = null;

    const url = `${environment.apiBaseUrl}/api/Patients/by-user/${this.userId}`;
    
    this.http.get<Patient>(url).subscribe({
      next: (data) => {
        this.patient = data;
        console.log('Patient data loaded:', this.patient);

        // username
        if (this.patient) {
          this.username = `${this.patient.firstName || ''} ${this.patient.lastName || ''}`.trim();

          // profile image — construct full URL safely
          if (this.patient.profilePicturePath) {
            const path = this.patient.profilePicturePath.startsWith('/') ? this.patient.profilePicturePath.substring(1) : this.patient.profilePicturePath;
            this.profileImageUrl = `${environment.apiBaseUrl}/${path}`;
            console.log('Using full API image path:', this.profileImageUrl);

            // quick test if browser can fetch it (logs only)
            const testImg = new Image();
            testImg.onload = () => console.log('Profile image loaded OK');
            testImg.onerror = () => {
              console.warn('Profile image failed to load, falling back to default');
              this.profileImageUrl = 'assets/images/default-avatar.png';
            };
            testImg.src = this.profileImageUrl;
          } else {
            this.profileImageUrl = 'assets/images/default-avatar.png';
          }
        }
        
        this.isLoadingPatient = false;
      },
      error: (err) => {
        console.error('Error loading patient data:', err);
        this.patientError = 'Failed to load patient data';
        this.isLoadingPatient = false;
      }
    });
  }

  private async processDoctors(data: Doctor[]) {
    this.doctors = await Promise.all(data.map(async d => {
      const img = d.profilePicturePath ? `${environment.apiBaseUrl}/${d.profilePicturePath.replace(/^\/+/,'')}` : 'assets/images/default-avatar.png';
      const fullName = `${d.title ? d.title + ' ' : ''}${d.firstName || ''} ${d.lastName || ''}`.trim();

      // Fetch availabilities for each doctor
      let availabilities: any[] = [];
      try {
        const result = await this.http.get<any[]>(`${environment.apiBaseUrl}/api/DoctorAvailabilities/Doctor/${d.doctorId}`).toPromise();
        availabilities = Array.isArray(result) ? result : [];
      } catch (err) {
        availabilities = [];
      }

      availabilities = availabilities || [];

      return {
        ...d,
        image: img,
        name: fullName,
        isOnline: false,
        location: d.department || '',
        rating: (d as any).rating || 0,
        experience: (d as any).experience || 0,
        consultationFee: (d as any).consultationFee || 0,
        availableSlots: (d as any).availableSlots || [],
        availabilities // <-- attach fetched availabilities
      } as Doctor;
    }));

    this.filteredDoctors = [...this.doctors];
    this.extractFilters();
    this.splitDoctorsByAvailability();
  }

  async loadDoctors(): Promise<void> {
    this.loading = true;
    this.http.get<Doctor[]>(`${environment.apiBaseUrl}/api/Doctor`).subscribe({
      next: (data) => {
        this.processDoctors(data);
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load doctors:', err);
        this.loading = false;
      }
    });
  }

  extractFilters(): void {
    this.specializations = [...new Set(this.doctors.map(d => d.specialization).filter(Boolean) as string[])];
    this.departments = [...new Set(this.doctors.map(d => d.department).filter(Boolean) as string[])];
  }

  setupSearchForm(): void {
    this.searchForm.valueChanges.subscribe(() => {
      this.filterDoctors();
    });
  }

  filterDoctors(): void {
    const { specialization, department, searchTerm } = this.searchForm.value;
    
    this.filteredDoctors = this.doctors.filter(doctor => {
      const matchesSpecialization = !specialization || doctor.specialization === specialization;
      const matchesDepartment = !department || doctor.department === department;
      const fullName = `${doctor.firstName || ''} ${doctor.lastName || ''}`.trim().toLowerCase();
      const q = (searchTerm || '').toLowerCase();
      const matchesSearch = !q ||
        fullName.includes(q) ||
        (doctor.specialization || '').toLowerCase().includes(q) ||
        (doctor.username || '').toLowerCase().includes(q);

      return matchesSpecialization && matchesDepartment && matchesSearch;
    });

    this.splitDoctorsByAvailability();
  }

  clearFilters(): void {
    this.searchForm.patchValue({
      specialization: '',
      department: '',
      searchTerm: ''
    });
  }

  toggleProfileDropdown(): void {
    this.showProfileDropdown = !this.showProfileDropdown;
  }

  onProfileAction(action: string): void {
    this.showProfileDropdown = false;
    
    switch (action) {
      case 'edit-profile':
        this.router.navigate(['/profile']);
        break;
      case 'appointments':
        this.router.navigate(['/appointments']);
        break;
      case 'my-appointments':
        this.router.navigate(['/my-appointments']);
        break;
      case 'medical-records':
        this.router.navigate(['/medical-records']);
        break;
      case 'prescriptions':
        this.router.navigate(['/prescriptions']);
        break;
      case 'logout':
        sessionStorage.removeItem('auth_token');
        sessionStorage.removeItem('user_id');
        this.router.navigate(['/login']);
        break;
    }
  }



  bookAppointment(doctor: Doctor): void {
    this.router.navigate(['/book-appointment'], { 
      queryParams: { doctorId: doctor.doctorId } 
    });
  }

  viewDoctorProfile(doctor: Doctor): void {
    this.router.navigate(['/doctor-profile'], { 
      queryParams: { doctorId: doctor.doctorId } 
    });
  }

  handleImageError() {
    this.profileImageUrl = 'assets/images/default-avatar.png';
  }

  handleDoctorImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/images/default-avatar.png';
  }

  splitDoctorsByAvailability(): void {
    const todayString = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
    this.availableDoctors = this.filteredDoctors.filter(doc =>
      (doc.availabilities ?? []).some((av: any) => av.availableDate.split('T')[0] === todayString)
    );
    this.unavailableDoctors = this.filteredDoctors.filter(doc =>
      !(doc.availabilities ?? []).some((av: any) => av.availableDate.split('T')[0] === todayString)
    );
  }

  trackByDoctorId(index: number, doctor: Doctor) {
    return doctor.doctorId;
  }

}


