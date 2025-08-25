import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { marked } from 'marked';

@Component({
  selector: 'app-my-appointments',
  templateUrl: './my-appointments.component.html',
  styleUrls: ['./my-appointments.component.css']
})
export class MyAppointmentsComponent implements OnInit {
  isLoading = false;
  error: string | null = null;
  patient: { patientId: string } | null = null;
  appointments: AppointmentWithDoctor[] = [];
  isCancelling: Record<string, boolean> = {};
  rowErrors: Record<string, string | null> = {};
  showNotePopup = false;
  notePopupContent: string = '';
  notePopupContentHtml: string = '';


  constructor(private router: Router, private http: HttpClient) { }

  ngOnInit(): void {
    this.loadData();
  }
  

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  openNotePopup(note: string | null) {
    const result = marked(note || '');
    if (typeof result === 'string') {
      this.notePopupContentHtml = result;
    } else if (result instanceof Promise) {
      result.then(html => this.notePopupContentHtml = html);
    }
    this.showNotePopup = true;
  }

  closeNotePopup() {
    this.showNotePopup = false;
    this.notePopupContent = '';
  }

  // Load whole flow: patient -> appointments -> doctors
  private loadData(): void {
    this.isLoading = true;
    this.error = null;
    this.loadPatientData()
      .pipe(
        switchMap((patient) => {
          this.patient = patient;
          return this.fetchAppointmentsForPatient(patient.patientId);
        }),
        switchMap((appts) => {
          if (!appts || appts.length === 0) {
            return of([] as AppointmentWithDoctor[]);
          }
          const requests = appts.map(appt =>
            this.fetchDoctorDetails(appt.doctorId).pipe(
              map(doc => ({
                appointment: appt,
                doctorName: formatDoctorName(doc),
                specialization: doc?.specialization || 'N/A'
              }) as AppointmentWithDoctor),
              catchError(() => of({
                appointment: appt,
                doctorName: 'Unknown Doctor',
                specialization: 'N/A'
              } as AppointmentWithDoctor))
            )
          );
          return forkJoin(requests);
        })
      )
      .subscribe({
        next: (rows) => {
          this.appointments = rows;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Failed to load appointments:', err);
          this.error = 'Failed to load your appointments. Please try again.';
          this.isLoading = false;
        }
      });
  }

  // Fetch patient based on stored session user_id
  private loadPatientData() {
    const userId = sessionStorage.getItem('user_id');
    if (!userId) {
      return of(null).pipe(
        switchMap(() => {
          throw new Error('Missing session. Please login again.');
        })
      );
    }
    return this.http.get<PatientDto>(`${environment.apiBaseUrl}/api/Patients/by-user/${userId}`).pipe(
      map((res) => ({ patientId: res.patientId }))
    );
  }

  private fetchAppointmentsForPatient(patientId: string) {
    return this.http.get<AppointmentDto[]>(`${environment.apiBaseUrl}/api/Appointments/patient/${patientId}`);
  }

  private fetchDoctorDetails(doctorId: string) {
    return this.http.get<DoctorDto>(`${environment.apiBaseUrl}/api/Doctor/${doctorId}`);
  }

  onCancel(row: AppointmentWithDoctor): void {
    const id = row.appointment.appointmentId;
    if (!id) return;
    // Prevent cancel if already Cancelled or Completed
    if (row.appointment.status === 'Cancelled' || row.appointment.status === 'Completed') return;
    this.rowErrors[id] = null;
    this.isCancelling[id] = true;
    this.http.patch(`${environment.apiBaseUrl}/api/Appointments/${id}/cancel`, {})
      .subscribe({
        next: () => {
          row.appointment.status = 'Cancelled';
          this.isCancelling[id] = false;
        },
        error: (err) => {
          console.error('Cancel failed', err);
          this.rowErrors[id] = 'Failed to cancel. Please try again.';
          this.isCancelling[id] = false;
        }
      });
  }
}

// DTOs
interface PatientDto {
  patientId: string;
}

interface AppointmentDto {
  appointmentId: string;
  doctorId: string;
  patientId: string;
  appointmentDate: string;
  consultationType: string;
  location: string;
  startTime: string;
  endTime: string;
  status: string;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface DoctorDto {
  title?: string;
  firstName: string;
  lastName: string;
  specialization?: string;
}

interface AppointmentWithDoctor {
  appointment: AppointmentDto;
  doctorName: string;
  specialization: string;
}

function formatDoctorName(doc?: DoctorDto | null): string {
  if (!doc) return 'Unknown Doctor';
  const prefix = doc.title && doc.title.trim().length > 0 ? doc.title : 'Dr.';
  return `${prefix} ${doc.firstName} ${doc.lastName}`.trim();
}

