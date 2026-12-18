
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { PatientService } from '../services/patient';
import type { Patient, PatientRequest } from '../services/patient';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './patients.html',
  styleUrl: './patients.css',
})
export class Patients implements OnInit {

  patients: Patient[] = [];

  showAddForm = false;
  isSaving = false;
  isLoading = false;
  isEditing = false;

  message = '';
  messageType = '';

  selectedPatientId: number | null = null;

  // Form Properties
  patientName = '';
  age: number | null = null;
  gender = '';
  phone = '';
  address = '';

  get canDeletePatients(): boolean {
    return this.auth.getRole() === 'Admin';
  }

  constructor(
    private patientService: PatientService,
    private cdr: ChangeDetectorRef,
    private auth: Auth
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  // GET: Load Patient Records
  loadPatients(): void {
    this.isLoading = true;
    this.patientService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading patients:', error);
        this.isLoading = false;
        this.message = 'Unable to load patients. Please try again.';
        this.messageType = 'error';
        this.cdr.markForCheck();
      }
    });
  }

  openAddForm(): void {
    this.resetForm();
    this.isEditing = false;
    this.showAddForm = true;
  }

  // Clear Form
  resetForm(): void {
    this.patientName = '';
    this.age = null;
    this.gender = '';
    this.phone = '';
    this.address = '';
    this.selectedPatientId = null;
  }

  // POST: Add Patient
  savePatient(): void {

    if (this.isEditing) {
      this.updatePatient();
      return;
    }

    if (!this.isValidForm()) {
      return;
    }

    const patientData: PatientRequest = {
      name: this.patientName.trim(),
      age: this.age!,
      gender: this.gender,
      phone: this.phone.trim(),
      address: this.address.trim()
    };

    this.isSaving = true;
    this.message = '';

    this.patientService.addPatient(patientData).subscribe({
      next: (response) => {
        this.message = 'Patient added successfully!';
        this.messageType = 'success';

        this.resetForm();
        this.showAddForm = false;
        this.isSaving = false;

        this.loadPatients();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error adding patient:', error);
        this.message = 'Unable to add patient.';
        this.messageType = 'error';
        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  // PUT: Load selected patient into form
  editPatient(patient: Patient): void {

    this.selectedPatientId = patient.patientId;

    this.patientName = patient.name;
    this.age = patient.age;
    this.gender = patient.gender;
    this.phone = patient.phone;
    this.address = patient.address;

    this.isEditing = true;
    this.showAddForm = true;
    this.message = '';

    this.cdr.markForCheck();
  }

  // PUT: Update Patient
  updatePatient(): void {

    if (!this.isValidForm() || this.selectedPatientId === null) {
      return;
    }

    const updatedPatient: Patient = {
      patientId: this.selectedPatientId,
      name: this.patientName.trim(),
      age: this.age!,
      gender: this.gender,
      phone: this.phone.trim(),
      address: this.address.trim()
    };

    this.isSaving = true;
    this.message = '';

    this.patientService.updatePatient(updatedPatient).subscribe({
      next: (response) => {
        this.message = 'Patient updated successfully!';
        this.messageType = 'success';

        this.resetForm();
        this.showAddForm = false;
        this.isEditing = false;
        this.isSaving = false;

        this.loadPatients();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error updating patient:', error);

        this.message = 'Unable to update patient.';
        this.messageType = 'error';

        this.isSaving = false;
        this.cdr.markForCheck();
      }
    });
  }
  // DELETE: Remove Patient
  deletePatient(patient: Patient): void {

    const confirmDelete = confirm(
     `Are you sure you want to delete ${patient.name}?`
   );

    if (!confirmDelete) {
      return;
    }

  this.patientService.deletePatient(patient.patientId).subscribe({

    next: (response) => {
      this.message = 'Patient deleted successfully!';
      this.messageType = 'success';

      this.loadPatients();
      this.cdr.markForCheck();
    },

    error: (error) => {
      console.error('Error deleting patient:', error);

      this.message = 'Unable to delete patient.';
      this.messageType = 'error';

      this.cdr.markForCheck();
    }

  });
}

  // Form Validation
  isValidForm(): boolean {

    if (
      !this.patientName.trim() ||
      this.age === null ||
      this.age < 1 ||
      this.age > 120 ||
      !Number.isInteger(this.age) ||
      !this.gender ||
      !this.phone.trim() ||
      !this.address.trim()
    ) {
      this.message = 'Please enter all patient details correctly.';
      this.messageType = 'error';
      return false;
    }

    return true;
  }

  // Cancel Form
  cancelForm(): void {
    this.resetForm();
    this.showAddForm = false;
    this.isEditing = false;
    this.message = '';
  }
}
