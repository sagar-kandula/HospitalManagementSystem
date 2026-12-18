
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api';

export interface Appointment {
  appointmentId: number;
  patientId: number;
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
}

export interface AppointmentRequest {
  patientId: number;
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {

  private readonly apiUrl = `${API_BASE_URL}/Appointment`;

  constructor(private http: HttpClient) {}

  getAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(this.apiUrl);
  }

  addAppointment(appointment: AppointmentRequest): Observable<string> {
    return this.http.post(
      this.apiUrl,
      appointment,
      { responseType: 'text' }
    );
  }

  updateAppointment(appointment: Appointment): Observable<string> {
    return this.http.put(
      this.apiUrl,
      appointment,
      { responseType: 'text' }
    );
  }

  deleteAppointment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

}