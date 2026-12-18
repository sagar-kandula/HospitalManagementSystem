import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { API_BASE_URL } from './api';
import { Doctor, DoctorRequest, DoctorService } from './doctor';

describe('DoctorService', () => {
  let service: DoctorService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(DoctorService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('updates a doctor at the collection route with the ID in the body', () => {
    const doctor: Doctor = {
      doctorId: 7,
      name: 'Jordan Lee',
      specialization: 'Cardiology',
      experience: 0,
      phone: '5550100',
      email: 'jordan@example.com'
    };

    service.updateDoctor(doctor).subscribe();

    const request = http.expectOne(`${API_BASE_URL}/Doctor`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(doctor);
    request.flush('Doctor Updated successfully!');
  });

  it('gets doctors from the collection route', () => {
    let response: Doctor[] | undefined;

    service.getDoctors().subscribe(value => {
      response = value;
    });

    const request = http.expectOne(`${API_BASE_URL}/Doctor`);
    expect(request.request.method).toBe('GET');
    request.flush([]);
    expect(response).toEqual([]);
  });

  it('posts the create-doctor DTO to the collection route', () => {
    const doctor: DoctorRequest = {
      name: 'Taylor Doctor',
      specialization: 'Neurology',
      experience: 0,
      phone: '5550100',
      email: 'taylor@example.com'
    };

    service.addDoctor(doctor).subscribe();

    const request = http.expectOne(`${API_BASE_URL}/Doctor`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(doctor);
    request.flush('Doctor added successfully!');
  });

  it('deletes a doctor from its ID route and accepts the API no-content response', () => {
    service.deleteDoctor(7).subscribe();

    const request = http.expectOne(`${API_BASE_URL}/Doctor/7`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
