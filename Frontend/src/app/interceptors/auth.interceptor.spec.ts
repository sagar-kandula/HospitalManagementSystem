import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { API_BASE_URL } from '../services/api';

describe('authInterceptor', () => {
  let httpClient: HttpClient;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.setItem('token', 'test-token');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });
    httpClient = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('adds the bearer token only to requests sent to the configured API', () => {
    httpClient.get(`${API_BASE_URL}/Patient`).subscribe();
    const apiRequest = http.expectOne(`${API_BASE_URL}/Patient`);
    expect(apiRequest.request.headers.get('Authorization')).toBe('Bearer test-token');
    apiRequest.flush([]);

    httpClient.post('https://provider.example/api/Chatbot', { message: 'hello' }).subscribe();
    const externalRequest = http.expectOne('https://provider.example/api/Chatbot');
    expect(externalRequest.request.headers.has('Authorization')).toBe(false);
    externalRequest.flush({ reply: 'hello' });
  });
});
