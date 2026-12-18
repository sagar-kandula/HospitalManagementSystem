
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { AppointmentService } from '../services/appointment';
import type {
  Appointment,
  AppointmentRequest
} from '../services/appointment';

import { PatientService } from '../services/patient';
import type { Patient } from '../services/patient';

import { DoctorService } from '../services/doctor';
import type { Doctor } from '../services/doctor';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './appointments.html',
  styleUrl: './appointments.css'
})
export class Appointments implements OnInit {

  appointments: Appointment[] = [];
  patients: Patient[] = [];
  doctors: Doctor[] = [];

  showForm = false;
  isEditing = false;
  isLoading = false;
  isLoadingPatients = false;
  isLoadingDoctors = false;
  isSaving = false;
  isDeletingAppointmentId: number | null = null;

  selectedAppointmentId: number | null = null;

  message = '';
  messageType = '';
  appointmentsError = '';
  patientsError = '';
  doctorsError = '';

  appointment: AppointmentRequest = this.emptyForm();

  constructor(
    private appointmentService: AppointmentService,
    private patientService: PatientService,
    private doctorService: DoctorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAppointments();
    this.loadPatients();
    this.loadDoctors();
  }

  emptyForm(): AppointmentRequest {
    return {
      patientId: 0,
      doctorId: 0,
      appointmentDate: '',
      appointmentTime: '',
      status: 'Scheduled'
    };
  }

  // LOAD APPOINTMENTS
  loadAppointments(): void {
    this.appointmentsError = '';
    this.isLoading = true;

    this.appointmentService.getAppointments().subscribe({
      next: (data) => {
        this.isLoading = false;
        if (Array.isArray(data)) {
          this.appointments = data;
          this.cdr.markForCheck();
          return;
        }

        this.appointmentsError = 'The appointments endpoint returned an unexpected response.';
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.appointmentsError = this.getRequestError(error, 'Unable to load appointments.');
        this.cdr.markForCheck();
      }
    });
  }

  // LOAD PATIENTS
  loadPatients(): void {
    this.patientsError = '';
    this.isLoadingPatients = true;
    this.patientService.getPatients().subscribe({
      next: (data) => {
        this.isLoadingPatients = false;
        if (Array.isArray(data)) {
          this.patients = data;
          this.cdr.markForCheck();
          return;
        }

        this.patientsError = 'The patients endpoint returned an unexpected response.';
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoadingPatients = false;
        this.patients = [];
        this.patientsError = this.getRequestError(error, 'Unable to load patients for the appointment form.');
        this.cdr.markForCheck();
      }
    });
  }

  // LOAD DOCTORS
  loadDoctors(): void {
    this.doctorsError = '';
    this.isLoadingDoctors = true;
    this.doctorService.getDoctors().subscribe({
      next: (data) => {
        this.isLoadingDoctors = false;
        if (Array.isArray(data)) {
          this.doctors = data;
          this.cdr.markForCheck();
          return;
        }

        this.doctorsError = 'The doctors endpoint returned an unexpected response.';
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoadingDoctors = false;
        this.doctors = [];
        this.doctorsError = this.getRequestError(error, 'Unable to load doctors for the appointment form.');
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

  // ADD OR UPDATE APPOINTMENT
  saveAppointment(): void {
    if (!this.isValidForm()) {
      this.showMessage('Select an available patient and doctor, then enter a valid date, time, and status.', 'error');
      return;
    }

    this.isSaving = true;
    this.message = '';

    const request: AppointmentRequest = {
      ...this.appointment,
      appointmentDate: `${this.appointment.appointmentDate}T00:00:00`,
      appointmentTime: this.toTimeSpan(this.appointment.appointmentTime)
    };

    if (this.isEditing && this.selectedAppointmentId !== null) {
      const updatedAppointment: Appointment = {
        appointmentId: this.selectedAppointmentId,
        ...request
      };

      this.appointmentService.updateAppointment(updatedAppointment)
        .subscribe({
          next: () => {
            this.isSaving = false;
            this.showMessage('Appointment updated successfully.', 'success');
            this.resetForm();
            this.loadAppointments();
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.isSaving = false;
            this.showMessage(this.getRequestError(error, 'Unable to update appointment.'), 'error');
            this.cdr.markForCheck();
          }
        });
    } else {
      this.appointmentService.addAppointment(request).subscribe({
        next: () => {
          this.isSaving = false;
          this.showMessage('Appointment added successfully.', 'success');
          this.resetForm();
          this.loadAppointments();
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.isSaving = false;
          this.showMessage(this.getRequestError(error, 'Unable to add appointment.'), 'error');
          this.cdr.markForCheck();
        }
      });
    }
  }

  // EDIT APPOINTMENT
  editAppointment(item: Appointment): void {
    this.isEditing = true;
    this.selectedAppointmentId = item.appointmentId;

    this.appointment = {
      patientId: item.patientId,
      doctorId: item.doctorId,
      appointmentDate: item.appointmentDate.slice(0, 10),
      appointmentTime: item.appointmentTime.slice(0, 5),
      status: item.status
    };

    this.showForm = true;
    this.message = '';
  }

  // DELETE APPOINTMENT
  deleteAppointment(item: Appointment): void {
    const confirmed = confirm(
      'Are you sure you want to delete this appointment?'
    );

    if (!confirmed) {
      return;
    }

    this.isDeletingAppointmentId = item.appointmentId;
    this.message = '';
    this.appointmentService.deleteAppointment(item.appointmentId)
      .subscribe({
        next: () => {
          this.isDeletingAppointmentId = null;
          this.showMessage('Appointment deleted successfully.', 'success');
          this.loadAppointments();
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.isDeletingAppointmentId = null;
          this.showMessage(this.getRequestError(error, 'Unable to delete appointment.'), 'error');
          this.cdr.markForCheck();
        }
      });
  }

  // FORM VALIDATION
  isValidForm(): boolean {
    const dateIsValid =
      /^\d{4}-\d{2}-\d{2}$/.test(this.appointment.appointmentDate) &&
      Number.isFinite(Date.parse(this.appointment.appointmentDate));
    const timeIsValid =
      /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(this.appointment.appointmentTime);
    return (
      Number.isInteger(this.appointment.patientId) &&
      this.appointment.patientId > 0 &&
      this.patients.some(patient => patient.patientId === this.appointment.patientId) &&
      Number.isInteger(this.appointment.doctorId) &&
      this.appointment.doctorId > 0 &&
      this.doctors.some(doctor => doctor.doctorId === this.appointment.doctorId) &&
      dateIsValid &&
      timeIsValid &&
      !!this.appointment.status.trim()
    );
  }

  // GET PATIENT NAME
  getPatientName(id: number): string {

    const patient = this.patients.find(
      p => p.patientId === id
    );

    return patient ? patient.name : `Patient #${id}`;
  }

  // GET DOCTOR NAME
  getDoctorName(id: number): string {

    const doctor = this.doctors.find(
      d => d.doctorId === id
    );

    return doctor ? doctor.name : `Doctor #${id}`;
  }

  formatAppointmentDate(value: string): string {
    const date = value.slice(0, 10);
    const parts = date.split('-');
    return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : value;
  }

  formatAppointmentTime(value: string): string {
    return value.slice(0, 5);
  }

  isStandardStatus(value: string): boolean {
    return ['Scheduled', 'Confirmed', 'Completed', 'Cancelled'].includes(value);
  }

  // RESET FORM
  resetForm(): void {

    this.appointment = this.emptyForm();
    this.isEditing = false;
    this.selectedAppointmentId = null;
    this.showForm = false;
  }

  // CANCEL FORM
  cancelForm(): void {
    this.resetForm();
  }

  // DISPLAY MESSAGE
  showMessage(message: string, type: string): void {
    this.message = message;
    this.messageType = type;
  }

  private toTimeSpan(value: string): string {
    return value.length === 5 ? `${value}:00` : value;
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
