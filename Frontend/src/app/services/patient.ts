
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api';

export interface Patient {
  patientId: number;
  name: string;
  age: number;
  gender: string;
  phone: string;
  address: string;
}

// Data sent when adding a patient
export interface PatientRequest {
  name: string;
  age: number;
  gender: string;
  phone: string;
  address: string;
}

@Injectable({
  providedIn: 'root'
})
export class PatientService {

  private readonly apiUrl = `${API_BASE_URL}/Patient`;

  constructor(private http: HttpClient) {}

  // GET: Retrieve all patients
  getPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.apiUrl);
  }

  // POST: Add a new patient
  addPatient(patient: PatientRequest): Observable<string> {
    return this.http.post(
      this.apiUrl,
      patient,
      { responseType: 'text' }
    );
  }
  // PUT: Update Patient
  updatePatient(patient: Patient): Observable<string> {
    return this.http.put(
      this.apiUrl,
      patient,
      { responseType: 'text' }
    );
  }
  // DELETE: Remove Patient
  deletePatient(id: number): Observable<string> {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      { responseType: 'text' }
    );
  }
}
