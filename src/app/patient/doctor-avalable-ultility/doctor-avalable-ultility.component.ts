import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface DoctorAvailability {
  availabilityId: string;
  doctorId: string;
  availableDate: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
}

export interface TimeSlot {
  time: string;
  available: boolean;
  slotId: string;
}

// Matches the API response shape from /api/Appointments/doctor/{doctorId}
export interface DoctorAppointment {
  appointmentId: string;
  doctorId: string;
  patientId: string;
  appointmentDate: string; // ISO date string
  consultationType: string;
  location: string;
  startTime: string; // e.g., "12:30:00"
  endTime: string;   // e.g., "13:00:00"
  status: string;    // e.g., "Scheduled", "Completed", "Cancelled"
  notes?: string;
}

export interface AppointmentBookingData {
  doctorId: string;
  doctorName: string;
  specialization: string;
}

@Component({
  selector: 'app-doctor-avalable-ultility',
  templateUrl: './doctor-avalable-ultility.component.html',
  styleUrls: ['./doctor-avalable-ultility.component.css']
})
export class DoctorAvalableUltilityComponent implements OnInit {
  doctorAppointments: DoctorAppointment[] = [];
  availabilities: DoctorAvailability[] = [];
  selectedDate: Date | null = null;
  availableTimeSlots: TimeSlot[] = [];
  isLoading = false;
  error: string | null = null;
  isLoadingAppointments = false;
  appointmentsError: string | null = null;
  selectedTimeSlot: string | null = null;
  currentMonth: number = new Date().getMonth();
  currentYear: number = new Date().getFullYear();
  consultationType: 'Virtual' | 'Onsite' | null = null;
  confirmError: string | null = null;

  // Add a patient property to store the loaded Patient object
  patient: { patientId: string } | null = null;

  constructor(
    public dialogRef: MatDialogRef<DoctorAvalableUltilityComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AppointmentBookingData,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
  this.loadDoctorAvailabilities();
  this.loadDoctorAppointments();
  this.loadPatientData();
}

  loadDoctorAppointments(): void {
    this.isLoadingAppointments = true;
    this.appointmentsError = null;
    this.http.get<DoctorAppointment[]>(`${environment.apiBaseUrl}/api/Appointments/doctor/${this.data.doctorId}`)
      .subscribe({
        next: (data: DoctorAppointment[]) => {
          this.doctorAppointments = data || [];
          this.isLoadingAppointments = false;
          // If a date is already selected, regenerate slots with appointment data considered
          if (this.selectedDate) {
            this.generateTimeSlots(this.selectedDate);
          }
        },
        error: (err: any) => {
          console.error('Error loading doctor appointments:', err);
          this.appointmentsError = 'Failed to load existing appointments.';
          this.isLoadingAppointments = false;
        }
      });
  }

  loadDoctorAvailabilities(): void {
    this.isLoading = true;
    this.error = null;

    this.http.get<DoctorAvailability[]>(`${environment.apiBaseUrl}/api/DoctorAvailabilities/Doctor/${this.data.doctorId}`)
      .subscribe({
        next: (data) => {
          this.availabilities = data;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error loading doctor availabilities:', err);
          this.error = 'Failed to load doctor availability';
          this.isLoading = false;
        }
      });
  }

  // Add this method to load patient data using userId
  loadPatientData(): void {
    const userId = sessionStorage.getItem('user_id');
    if (!userId) {
      this.confirmError = 'Patient session not found. Please login again.';
      return;
    }
    this.http.get<any>(`${environment.apiBaseUrl}/api/Patients/by-user/${userId}`)
      .subscribe({
        next: (data) => {
          this.patient = data;
        },
        error: (err) => {
          console.error('Error loading patient data:', err);
          this.confirmError = 'Failed to load patient information.';
        }
      });
  }

  generateTimeSlots(date: Date): void {
    const dateString = this.getLocalDateString(date);
    const availability = this.availabilities.find(av =>
      av.availableDate.split('T')[0] === dateString
    );

    if (!availability) {
      this.availableTimeSlots = [];
      return;
    }

    const slots: TimeSlot[] = [];
    const startTime = new Date(`2000-01-01T${availability.startTime}`);
    const endTime = new Date(`2000-01-01T${availability.endTime}`);
    const slotDuration = availability.slotDuration;

    // Build a set of booked times (HH:MM) for the selected date with status Scheduled or Completed
    const bookedStatuses = new Set(['Scheduled', 'Completed']);
    const bookedTimesForDate = new Set(
      (this.doctorAppointments || [])
        .filter(appt => {
          const apptDate = (appt.appointmentDate || '').split('T')[0];
          return apptDate === dateString && bookedStatuses.has((appt.status || '').trim());
        })
        .map(appt => (appt.startTime || '').substring(0,5))
    );

    let currentTime = new Date(startTime);
    const now = new Date();
    const isToday = dateString === this.getLocalDateString(now);

    while (currentTime < endTime) {
      const timeString = currentTime.toTimeString().substring(0, 5);
      // Check if this slot is booked for the selected date
      const isBooked = bookedTimesForDate.has(timeString);

      // Check if this slot is in the past (for today only)
      let isPast = false;
      if (isToday) {
        const slotDateTime = new Date(
          now.getFullYear(), now.getMonth(), now.getDate(),
          currentTime.getHours(), currentTime.getMinutes()
        );
        isPast = slotDateTime < now;
      }

      slots.push({
        time: timeString,
        available: !isBooked && !isPast,
        slotId: `${availability.availabilityId}-${timeString}`
      });
      currentTime.setMinutes(currentTime.getMinutes() + slotDuration);
    }
    this.availableTimeSlots = slots;
  }


  selectTimeSlot(slotId: string): void {
    this.selectedTimeSlot = slotId;
  }

  confirmBooking(): void {
    this.confirmError = null;

    // Validate consultation type selection
    if (!this.consultationType) {
      this.confirmError = 'Please select a consultation type.';
      return;
    }
    
    // Validate date and time selection
    if (!this.selectedDate || !this.selectedTimeSlot) {
      this.confirmError = 'Please select a date and time slot.';
      return;
    }

    const selectedSlot = this.availableTimeSlots.find(slot => slot.slotId === this.selectedTimeSlot);
    if (!selectedSlot) {
      this.confirmError = 'Invalid time slot selected.';
      return;
    }

    // Use patient.patientId instead of user_id
    if (!this.patient || !this.patient.patientId) {
      this.confirmError = 'Patient information not loaded. Please login again.';
      return;
    }
    const patientId = this.patient.patientId;

    // Prepare appointment data
    const location = this.consultationType === 'Onsite' ? 'Clinic/Hospital' : 'Online';
    const appointmentDate = this.getLocalDateString(this.selectedDate); // This is a string

    // Find the availability for the selected date to get slot duration
    const availability = this.availabilities.find(av => 
      av.availableDate.split('T')[0] === appointmentDate // <-- Remove .toISOString()
    );

    if (!availability) {
      this.confirmError = 'Selected date is no longer available.';
      return;
    }

    const payload = {
      doctorId: this.data.doctorId,
      patientId,
      appointmentDate, // <-- Use the local date string directly
      consultationType: this.consultationType,
      location,
      startTime: selectedSlot.time,
      endTime: this.getEndTime(selectedSlot.time, availability.slotDuration)
    };

    // Show loading state and make API call
    this.isLoading = true;
    this.http.post(`${environment.apiBaseUrl}/api/Appointments`, payload).subscribe({
      next: (res) => {
        this.isLoading = false;
        // Return the complete booking data including the API response
        const bookingResult = {
          ...payload,
          appointmentId: res,
          doctorName: this.data.doctorName,
          specialization: this.data.specialization
        };
        this.dialogRef.close(bookingResult);
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Appointment booking error:', err);
        
        // Provide more specific error messages based on the error
        if (err.status === 400) {
          this.confirmError = 'Invalid appointment data. Please try again.';
        } else if (err.status === 409) {
          this.confirmError = 'This time slot is no longer available. Please select another time.';
        } else if (err.status === 500) {
          this.confirmError = 'Server error. Please try again later.';
        } else {
          this.confirmError = 'Failed to book appointment. Please try again.';
        }
      }
    });
  }

  // Helper to calculate end time from start time and slot duration
  getEndTime(start: string, duration: number): string {
    const [h, m] = start.split(':').map(Number);
    const date = new Date(2000, 0, 1, h, m);
    date.setMinutes(date.getMinutes() + duration);
    return date.toTimeString().substring(0,5);
  }

  closeDialog(): void {
    this.dialogRef.close();
  this.consultationType = null;
  this.confirmError = null;
  }

  getMonthName(date: Date): string {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  getDayName(date: Date): string {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }

  getDayNumber(date: Date): number {
    return date.getDate();
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }

  isSelectedDate(date: Date): boolean {
    return this.selectedDate ? date.toDateString() === this.selectedDate.toDateString() : false;
  }

  getCurrentMonthDisplay(): string {
    const date = new Date(this.currentYear, this.currentMonth);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  previousMonth(): void {
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
  }



  nextMonth(): void {
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
  }

  getCalendarDays(): Date[] {
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days: Date[] = [];
    const currentDate = new Date(startDate);
    
    // Generate 42 days (6 weeks) to ensure we cover the month
    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return days;
  }

  // Utility method to check if a date is in the past
  isDateInPast(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate < today;
  }

  // Enhanced date availability check
  isDateAvailable(date: Date): boolean {
    if (this.isDateInPast(date)) {
      return false;
    }
    const dateString = this.getLocalDateString(date);
    return this.availabilities.some(availability =>
      availability.availableDate.split('T')[0] === dateString
    );
  }

  // Enhanced date selection with validation
  onDateSelected(date: Date): void {
    if (!this.isDateAvailable(date)) {
      return;
    }
    
    this.selectedDate = date;
    this.selectedTimeSlot = null;
    this.generateTimeSlots(date);
  }

  getLocalDateString(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  // Utility to get date part from API string
  getApiDateString(apiDate: string): string {
    return apiDate.split('T')[0];
  }
}
