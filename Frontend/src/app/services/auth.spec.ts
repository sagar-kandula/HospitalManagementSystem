import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Auth } from './auth';
import { API_BASE_URL } from './api';

describe('Auth', () => {
  let service: Auth;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(Auth);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should post registration details to the backend registration route', () => {
    const details = {
      name: 'Taylor Patient',
      email: 'taylor@example.com',
      password: 'securepass'
    };

    service.register(details).subscribe();

    const request = http.expectOne(`${API_BASE_URL}/Auth/register`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(details);
    request.flush({ message: 'User registered successfully.' });
  });

  it('should store the login token and role returned by the backend', () => {
    service.login({ email: 'taylor@example.com', password: 'securepass' }).subscribe();

    const request = http.expectOne(`${API_BASE_URL}/Auth/login`);
    request.flush({
      token: 'test-token',
      name: 'Taylor Patient',
      email: 'taylor@example.com',
      role: 'Admin'
    });

    expect(service.getToken()).toBe('test-token');
    expect(service.getRole()).toBe('Admin');
  });
});
