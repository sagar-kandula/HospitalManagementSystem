import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject, of, throwError } from 'rxjs';
import { Appointments } from './appointments';
import { AppointmentService, type Appointment, type AppointmentRequest } from '../services/appointment';
import { PatientService, type Patient } from '../services/patient';
import { DoctorService, type Doctor } from '../services/doctor';

const existingAppointment: Appointment = {
  appointmentId: 12,
  patientId: 4,
  doctorId: 2,
  appointmentDate: '2026-06-18T00:00:00',
  appointmentTime: '09:45:00',
  status: 'Scheduled'
};

const existingPatient: Patient = {
  patientId: 4,
  name: 'Avery Patient',
  age: 38,
  gender: 'Other',
  phone: '5550112',
  address: 'Example Street'
};

const existingDoctor: Doctor = {
  doctorId: 2,
  name: 'Morgan Doctor',
  specialization: 'Cardiology',
  experience: 8,
  phone: '5550102',
  email: 'morgan@example.com'
};

describe('Appointments', () => {
  let component: Appointments;
  let fixture: ComponentFixture<Appointments>;
  let appointmentsResponse: Observable<Appointment[]>;
  let patientsResponse: Observable<Patient[]>;
  let doctorsResponse: Observable<Doctor[]>;
  let addedAppointments: AppointmentRequest[];
  let updatedAppointments: Appointment[];
  let deletedAppointmentIds: number[];

  beforeEach(async () => {
    appointmentsResponse = of([existingAppointment]);
    patientsResponse = of([existingPatient]);
    doctorsResponse = of([existingDoctor]);
    addedAppointments = [];
    updatedAppointments = [];
    deletedAppointmentIds = [];

    const appointments: Pick<AppointmentService, 'getAppointments' | 'addAppointment' | 'updateAppointment' | 'deleteAppointment'> = {
      getAppointments: () => appointmentsResponse,
      addAppointment: (value) => {
        addedAppointments.push(value);
        return of('Appointment added successfully!');
      },
      updateAppointment: (value) => {
        updatedAppointments.push(value);
        return of('Appointment updated successfully!');
      },
      deleteAppointment: (id) => {
        deletedAppointmentIds.push(id);
        return of(undefined);
      }
    };
    const patients: Pick<PatientService, 'getPatients'> = {
      getPatients: () => patientsResponse
    };
    const doctors: Pick<DoctorService, 'getDoctors'> = {
      getDoctors: () => doctorsResponse
    };

    await TestBed.configureTestingModule({
      imports: [Appointments],
      providers: [
        { provide: AppointmentService, useValue: appointments },
        { provide: PatientService, useValue: patients },
        { provide: DoctorService, useValue: doctors }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Appointments);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads appointments and both dropdown datasets, then clears loading states', () => {
    expect(component.isLoading).toBe(false);
    expect(component.isLoadingPatients).toBe(false);
    expect(component.isLoadingDoctors).toBe(false);
    expect(component.appointments).toEqual([existingAppointment]);
    expect(component.patients).toEqual([existingPatient]);
    expect(component.doctors).toEqual([existingDoctor]);
    expect(component.getPatientName(4)).toBe('Avery Patient');
    expect(component.getDoctorName(2)).toBe('Morgan Doctor');
  });

  it('keeps the appointments loading indicator active until a response arrives', () => {
    const response = new Subject<Appointment[]>();
    appointmentsResponse = response;

    component.loadAppointments();

    expect(component.isLoading).toBe(true);
    response.next([existingAppointment]);
    response.complete();
    expect(component.isLoading).toBe(false);
  });

  it('formats the API date and TimeSpan values without timezone shifts', () => {
    expect(component.formatAppointmentDate(existingAppointment.appointmentDate)).toBe('18-06-2026');
    expect(component.formatAppointmentTime(existingAppointment.appointmentTime)).toBe('09:45');
  });

  it('submits the backend date-time and TimeSpan formats when adding', () => {
    component.openAddForm();
    component.appointment = {
      patientId: existingPatient.patientId,
      doctorId: existingDoctor.doctorId,
      appointmentDate: '2026-07-01',
      appointmentTime: '10:15',
      status: 'Confirmed'
    };

    component.saveAppointment();

    expect(addedAppointments).toEqual([{
      patientId: 4,
      doctorId: 2,
      appointmentDate: '2026-07-01T00:00:00',
      appointmentTime: '10:15:00',
      status: 'Confirmed'
    }]);
    expect(component.isSaving).toBe(false);
  });

  it('retains the selected appointment ID and values when editing', () => {
    component.editAppointment(existingAppointment);
    expect(component.appointment.appointmentDate).toBe('2026-06-18');
    expect(component.appointment.appointmentTime).toBe('09:45');

    component.saveAppointment();

    expect(updatedAppointments[0]).toEqual({
      ...existingAppointment,
      appointmentDate: '2026-06-18T00:00:00',
      appointmentTime: '09:45:00'
    });
  });

  it('deletes the selected appointment after confirmation', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    component.deleteAppointment(existingAppointment);

    expect(deletedAppointmentIds).toEqual([existingAppointment.appointmentId]);
    vi.restoreAllMocks();
  });

  it('ends loading and surfaces the API error when appointment loading fails', () => {
    appointmentsResponse = throwError(() => new HttpErrorResponse({ status: 503 }));

    component.loadAppointments();

    expect(component.isLoading).toBe(false);
    expect(component.appointmentsError).toContain('HTTP 503');
  });
});
