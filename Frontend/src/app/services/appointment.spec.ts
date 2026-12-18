import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api';
import { Appointment, AppointmentRequest, AppointmentService } from './appointment';

describe('AppointmentService', () => {
  let service: AppointmentService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AppointmentService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gets appointments from the collection route', () => {
    let response: Appointment[] | undefined;

    service.getAppointments().subscribe(value => {
      response = value;
    });

    const request = http.expectOne(`${API_BASE_URL}/Appointment`);
    expect(request.request.method).toBe('GET');
    request.flush([]);
    expect(response).toEqual([]);
  });

  it('posts the create DTO to the appointment collection route', () => {
    const appointment: AppointmentRequest = {
      patientId: 3,
      doctorId: 8,
      appointmentDate: '2026-07-01T00:00:00',
      appointmentTime: '10:15:00',
      status: 'Scheduled'
    };

    service.addAppointment(appointment).subscribe();

    const request = http.expectOne(`${API_BASE_URL}/Appointment`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(appointment);
    request.flush('Appointment added successfully!');
  });

  it('puts the update DTO at the collection route', () => {
    const appointment: Appointment = {
      appointmentId: 12,
      patientId: 3,
      doctorId: 8,
      appointmentDate: '2026-07-01T00:00:00',
      appointmentTime: '10:15:00',
      status: 'Confirmed'
    };

    service.updateAppointment(appointment).subscribe();

    const request = http.expectOne(`${API_BASE_URL}/Appointment`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(appointment);
    request.flush('Appointment updated successfully!');
  });

  it('deletes an appointment from its ID route and accepts no content', () => {
    service.deleteAppointment(12).subscribe();

    const request = http.expectOne(`${API_BASE_URL}/Appointment/12`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
