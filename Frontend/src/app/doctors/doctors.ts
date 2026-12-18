
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { DoctorService } from '../services/doctor';
import type { Doctor, DoctorRequest } from '../services/doctor';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './doctors.html',
  styleUrl: './doctors.css'
})
export class Doctors implements OnInit {

  doctors: Doctor[] = [];

  showForm = false;
  isEditing = false;
  isSaving = false;
  isLoading = false;
  isDeletingDoctorId: number | null = null;

  selectedDoctorId: number | null = null;

  message = '';
  messageType = '';
  loadError = '';

  doctor: DoctorRequest = this.emptyDoctor();

  constructor(
    private doctorService: DoctorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDoctors();
  }

  // EMPTY DOCTOR FORM
  emptyDoctor(): DoctorRequest {
    return {
      name: '',
      specialization: '',
      experience: 0,
      phone: '',
      email: ''
    };
  }

  // LOAD DOCTORS
  loadDoctors(): void {
    this.loadError = '';
    this.isLoading = true;

    this.doctorService.getDoctors().subscribe({
      next: (data) => {
        this.isLoading = false;
        if (Array.isArray(data)) {
          this.doctors = data;
          this.cdr.markForCheck();
          return;
        }

        this.loadError = 'The doctors endpoint returned an unexpected response.';
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.loadError = this.getRequestError(error, 'Unable to load doctors.');
        this.cdr.markForCheck();
      }
    });
  }

  // OPEN ADD FORM
  openAddForm(): void {
    this.resetForm();
    this.message = '';
    this.showForm = true;
  }

  // SAVE DOCTOR
  saveDoctor(): void {
    if (!this.isValidForm()) {
      this.showMessage('Enter all required fields and a valid email address. Experience must be a whole number from 0 to 60.', 'error');
      return;
    }

    this.isSaving = true;
    this.message = '';

    const request: DoctorRequest = {
      ...this.doctor,
      name: this.doctor.name.trim(),
      specialization: this.doctor.specialization.trim(),
      phone: this.doctor.phone.trim(),
      email: this.doctor.email.trim()
    };

    if (this.isEditing && this.selectedDoctorId !== null) {
      const updatedDoctor: Doctor = {
        doctorId: this.selectedDoctorId,
        ...request
      };

      this.doctorService.updateDoctor(updatedDoctor).subscribe({
        next: () => {
          this.isSaving = false;
          this.showMessage('Doctor updated successfully.', 'success');
          this.resetForm();
          this.loadDoctors();
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.isSaving = false;
          this.showMessage(this.getRequestError(error, 'Unable to update doctor.'), 'error');
          this.cdr.markForCheck();
        }
      });
    } else {
      this.doctorService.addDoctor(request).subscribe({
        next: () => {
          this.isSaving = false;
          this.showMessage('Doctor added successfully.', 'success');
          this.resetForm();
          this.loadDoctors();
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.isSaving = false;
          this.showMessage(this.getRequestError(error, 'Unable to add doctor.'), 'error');
          this.cdr.markForCheck();
        }
      });
    }
  }

  // EDIT DOCTOR
  editDoctor(doctor: Doctor): void {
    this.isEditing = true;
    this.selectedDoctorId = doctor.doctorId;
    this.doctor = {
      name: doctor.name,
      specialization: doctor.specialization,
      experience: doctor.experience,
      phone: doctor.phone,
      email: doctor.email
    };
    this.showForm = true;
    this.message = '';
  }

  // DELETE DOCTOR
  deleteDoctor(doctor: Doctor): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${doctor.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.isDeletingDoctorId = doctor.doctorId;
    this.message = '';
    this.doctorService.deleteDoctor(doctor.doctorId).subscribe({
      next: () => {
        this.isDeletingDoctorId = null;
        this.showMessage('Doctor deleted successfully.', 'success');
        this.loadDoctors();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isDeletingDoctorId = null;
        this.showMessage(this.getRequestError(error, 'Unable to delete doctor.'), 'error');
        this.cdr.markForCheck();
      }
    });
  }

  // FORM VALIDATION
  isValidForm(): boolean {
    return (
      !!this.doctor.name.trim() &&
      !!this.doctor.specialization.trim() &&
      Number.isInteger(this.doctor.experience) &&
      this.doctor.experience >= 0 &&
      this.doctor.experience <= 60 &&
      !!this.doctor.phone.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.doctor.email.trim())
    );
  }

  // RESET FORM
  resetForm(): void {

    this.doctor = this.emptyDoctor();

    this.isEditing = false;
    this.selectedDoctorId = null;
    this.showForm = false;
  }

  // CANCEL FORM
  cancelForm(): void {
    this.resetForm();
  }

  // SHOW MESSAGE
  showMessage(message: string, type: string): void {
    this.message = message;
    this.messageType = type;
  }

  private getRequestError(error: HttpErrorResponse, fallback: string): string {
    if (error.status === 0) {
      return `${fallback} Check the API connection, HTTPS certificate, and CORS configuration.`;
    }

    const payload = error.error as { message?: unknown } | null;
    if (payload && typeof payload.message === 'string' && payload.message.trim()) {
      return payload.message;
    }

    return `${fallback} (HTTP ${error.status}).`;
  }
}
