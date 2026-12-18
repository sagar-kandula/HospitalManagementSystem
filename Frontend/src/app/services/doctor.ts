import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api';

export interface Doctor {
    doctorId: number;
    name: string;
    specialization: string;
    experience: number;
    phone: string;
    email: string;   
}
export interface DoctorRequest {
    name: string;
    specialization: string;
    experience: number;
    phone: string;
    email: string;
}

@Injectable({
    providedIn: 'root'
})
export class DoctorService {

    private readonly apiUrl = `${API_BASE_URL}/Doctor`;

    constructor(private http: HttpClient) {}

    getDoctors(): Observable<Doctor[]> {
        return this.http.get<Doctor[]>(this.apiUrl);
    }

    addDoctor(doctor: DoctorRequest): Observable<string> {
        return this.http.post(
            this.apiUrl,
            doctor,
            { responseType: 'text' }
        );
    }

    updateDoctor(doctor: Doctor): Observable<string> {
        return this.http.put(
            this.apiUrl,
            doctor,
            { responseType: 'text' }
        );
    }

    deleteDoctor(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}