import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from './api';
import { ChatbotService } from './chatbot';

describe('ChatbotService', () => {
  let service: ChatbotService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ChatbotService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ChatbotService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts the message to the backend chatbot endpoint', () => {
    let reply = '';
    service.sendMessage('Hello').subscribe(response => {
      reply = response.reply;
    });

    const request = http.expectOne(`${API_BASE_URL}/Chatbot`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ message: 'Hello' });
    request.flush({ reply: 'Welcome.' });

    expect(reply).toBe('Welcome.');
  });
});
