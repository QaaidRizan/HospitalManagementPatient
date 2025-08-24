import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Doctor } from '../dashboard/dashboard.component';
import { FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-available-doctor',
  templateUrl: './available-doctor.component.html',
  styleUrls: ['./available-doctor.component.css']
})
export class AvailableDoctorComponent implements OnInit {
  @Input() doctor!: Doctor;
  @Output() bookAppointmentEvent = new EventEmitter<Doctor>();
  @Output() viewProfileEvent = new EventEmitter<Doctor>();

  public environment = environment;
  availabilities: any[] = [];
  todaySlots: any[] = [];

  searchForm = this.fb.group({
    specialization: [''],
    department: [''],
    searchTerm: [''],
  });

  constructor(private http: HttpClient, private fb: FormBuilder) {}

  ngOnInit(): void {
    if (this.doctor?.doctorId) {
      this.fetchAvailabilities();
    }
  }
  todayAvailability: any[] = [];
  unavailableAvailability: any[] = [];

  fetchAvailabilities(): void {
    this.http.get<any[]>(`${environment.apiBaseUrl}/api/DoctorAvailabilities/Doctor/${this.doctor.doctorId}`)
      .subscribe(data => {
        this.availabilities = data;
        this.filterTodaySlots();
      });
  }

  filterTodaySlots(): void {
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    this.todaySlots = this.availabilities.filter(av => av.availableDate.split('T')[0] === todayString);
      this.unavailableAvailability = this.availabilities.filter(av => av.availableDate.split('T')[0] !== todayString);

  }

  isDoctorAvailableToday(): boolean {
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    return this.availabilities.some((av: any) => av.availableDate.split('T')[0] === todayString);
  }

  bookAppointment(): void {
    this.bookAppointmentEvent.emit(this.doctor);
  }

  viewDoctorProfile(): void {
    this.viewProfileEvent.emit(this.doctor);
  }

  handleDoctorImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/images/default-avatar.webp';
  }
}