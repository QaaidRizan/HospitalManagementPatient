import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { environment } from '../../../environments/environment';
import { Doctor } from '../dashboard/dashboard.component';
import { DoctorAvalableUltilityComponent, AppointmentBookingData } from '../doctor-avalable-ultility/doctor-avalable-ultility.component';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-doctor-profile',
  templateUrl: './doctor-profile.component.html',
  styleUrls: ['./doctor-profile.component.css']
})
export class DoctorProfileComponent implements OnInit {
  doctorId: string | null = null;
  doctor: Doctor | null = null;
  isLoading = true;
  error: string | null = null;
  activeTab = 0;
  reviews: any[] = []; // Replace with proper review interface if available
  environment = environment;

  // Header data (same logic as dashboard)
  userId: string | null = null;
  username: string = '';
  profileImageUrl: string = 'assets/images/default-avatar.png';

  constructor(
    public route: ActivatedRoute,
    public router: Router,
    public http: HttpClient,
    private dialog: MatDialog,
    private notifications: NotificationService
  ) { }

  ngOnInit(): void {
    // load patient info for header
    this.userId = sessionStorage.getItem('user_id');
    if (this.userId) {
      this.loadPatientData();
    }

    this.route.queryParams.subscribe(params => {
      this.doctorId = params['doctorId'];
      if (this.doctorId) {
        this.loadDoctorDetails();
      } else {
        this.error = 'Doctor ID not provided';
        this.isLoading = false;
      }
    });
  }

  private loadPatientData(): void {
    if (!this.userId) return;

    const url = `${environment.apiBaseUrl}/api/Patients/by-user/${this.userId}`;
    this.http.get<any>(url).subscribe({
      next: (patient) => {
        if (patient) {
          this.username = `${patient.firstName || ''} ${patient.lastName || ''}`.trim();
          if (patient.profilePicturePath) {
            const path = patient.profilePicturePath.startsWith('/') ? patient.profilePicturePath.substring(1) : patient.profilePicturePath;
            this.profileImageUrl = `${environment.apiBaseUrl}/${path}`;
            const testImg = new Image();
            testImg.onerror = () => { this.profileImageUrl = 'assets/images/default-avatar.png'; };
            testImg.src = this.profileImageUrl;
          } else {
            this.profileImageUrl = 'assets/images/default-avatar.png';
          }
        }
      },
      error: () => {
        this.profileImageUrl = 'assets/images/default-avatar.png';
      }
    });
  }

  loadDoctorDetails(): void {
    this.isLoading = true;
    this.http.get<Doctor>(`${environment.apiBaseUrl}/api/Doctor/${this.doctorId}`)
      .subscribe({
        next: (data) => {
          this.doctor = data;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error loading doctor details:', err);
          this.error = 'Failed to load doctor details';
          this.isLoading = false;
        }
      });
  }

  bookAppointment(): void {
    if (!this.doctor) return;

    const dialogData: AppointmentBookingData = {
      doctorId: this.doctor.doctorId,
      doctorName: `${this.doctor.title || 'Dr.'} ${this.doctor.firstName} ${this.doctor.lastName}`,
      specialization: this.doctor.specialization || 'General Medicine'
    };

    const dialogRef = this.dialog.open(DoctorAvalableUltilityComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: dialogData,
      disableClose: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Appointment booking confirmed:', result);
        
        // Show success message and navigate to dashboard
        this.notifications.success(`Appointment booked successfully with ${result.doctorName}!`);
        
        // Navigate to dashboard with booking details
        this.router.navigate(['/dashboard'], { 
          queryParams: { 
            bookingSuccess: 'true',
            doctorName: result.doctorName,
            appointmentDate: new Date(result.appointmentDate).toDateString(),
            appointmentTime: result.startTime,
            consultationType: result.consultationType,
            appointmentId: result.appointmentId
          } 
        });
      }
    });
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/images/default-avatar.webp';
  }
}
