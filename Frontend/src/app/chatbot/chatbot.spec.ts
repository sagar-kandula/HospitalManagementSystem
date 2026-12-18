import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject } from 'rxjs';
import { Chatbot } from './chatbot';
import { ChatbotService } from '../services/chatbot';

describe('Chatbot', () => {
  let component: Chatbot;
  let fixture: ComponentFixture<Chatbot>;
  let response: Subject<{ reply: string }>;
  let sendMessage: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    response = new Subject<{ reply: string }>();
    sendMessage = vi.fn(() => response);

    await TestBed.configureTestingModule({
      imports: [Chatbot],
      providers: [
        { provide: ChatbotService, useValue: { sendMessage } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Chatbot);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps the loading indicator active until the chatbot responds', () => {
    component.userMessage = 'Where is the clinic?';
    component.sendMessage();

    expect(component.isLoading).toBe(true);
    expect(component.messages.at(-1)).toEqual({
      sender: 'user',
      text: 'Where is the clinic?'
    });

    response.next({ reply: 'The clinic is on the first floor.' });
    response.complete();

    expect(component.isLoading).toBe(false);
    expect(component.messages.at(-1)).toEqual({
      sender: 'bot',
      text: 'The clinic is on the first floor.'
    });
  });

  it('displays the backend configuration error and clears loading state', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    component.toggleChat();
    component.userMessage = 'Hello';
    component.sendMessage();
    response.error(new HttpErrorResponse({
      status: 503,
      error: { message: 'Chatbot API key is not configured.' }
    }));

    expect(component.isLoading).toBe(false);
    expect(component.messages.at(-1)?.text).toContain(
      'Chatbot API key is not configured.'
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Chatbot API key is not configured.'
    );
    vi.restoreAllMocks();
  });

  it('asks unauthenticated users to log in', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    component.userMessage = 'Hello';
    component.sendMessage();
    response.error(new HttpErrorResponse({ status: 401 }));

    expect(component.isLoading).toBe(false);
    expect(component.messages.at(-1)?.text).toBe(
      'Please log in to use the chatbot.'
    );
    vi.restoreAllMocks();
  });

  it('does not send an empty message or send while a request is pending', () => {
    component.userMessage = '  ';
    component.sendMessage();
    expect(sendMessage).not.toHaveBeenCalled();

    component.userMessage = 'Hello';
    component.sendMessage();
    component.userMessage = 'Again';
    component.sendMessage();

    expect(sendMessage).toHaveBeenCalledTimes(1);
    response.complete();
  });
});
