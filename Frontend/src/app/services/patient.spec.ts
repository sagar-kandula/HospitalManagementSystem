import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api';
import { Patient, PatientService } from './patient';

describe('PatientService', () => {
  let service: PatientService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(PatientService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gets the patient lookup list from the secured API collection route', () => {
    const patients: Patient[] = [{
      patientId: 3,
      name: 'Taylor Patient',
      age: 38,
      gender: 'Other',
      phone: '5550100',
      address: 'Example Road'
    }];
    let response: Patient[] | undefined;

    service.getPatients().subscribe(value => {
      response = value;
    });

    const request = http.expectOne(`${API_BASE_URL}/Patient`);
    expect(request.request.method).toBe('GET');
    request.flush(patients);
    expect(response).toEqual(patients);
  });
});
