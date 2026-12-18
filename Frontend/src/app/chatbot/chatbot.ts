
import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError, timeout } from 'rxjs';

import { ChatbotService } from '../services/chatbot';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.css'
})
export class Chatbot {

  isOpen = false;
  isLoading = false;
  userMessage = '';

  messages: ChatMessage[] = [
    {
      sender: 'bot',
      text: 'Hello! Welcome to our hospital. How can I help you today?'
    }
  ];

  constructor(
    private chatbotService: ChatbotService,
    private cdr: ChangeDetectorRef
  ) {}

  toggleChat(): void {
    this.isOpen = !this.isOpen;
  }

  sendMessage(): void {

    const message = this.userMessage.trim();

    if (!message || this.isLoading) {
      return;
    }

    this.messages.push({
      sender: 'user',
      text: message
    });

    this.userMessage = '';
    this.isLoading = true;

    this.chatbotService.sendMessage(message)
      .pipe(timeout(35000))
      .subscribe({

      next: (response) => {
        this.messages.push({
          sender: 'bot',
          text: response.reply
        });

        this.isLoading = false;
        this.cdr.markForCheck();
      },

      error: (error: unknown) => {
        console.error('Chatbot API Error:', error);

        this.messages.push({
          sender: 'bot',
          text: this.getErrorMessage(error)
        });

        this.isLoading = false;
        this.cdr.markForCheck();
      }

      });
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof TimeoutError) {
      return 'The chatbot timed out. Please try again.';
    }

    if (!(error instanceof HttpErrorResponse)) {
      return 'Sorry, I am unable to respond right now. Please try again later.';
    }

    if (error.status === 401) {
      return 'Please log in to use the chatbot.';
    }
    if (error.status === 403) {
      return 'Your account is not permitted to use the chatbot.';
    }
    if (error.status === 504) {
      return 'The chatbot timed out. Please try again.';
    }
    if (error.status === 503) {
      const payload = error.error as { message?: string } | null;
      return payload?.message
        || 'The chatbot is temporarily unavailable. Please try again later.';
    }
    if (error.status === 502) {
      return 'The chatbot provider is unavailable. Please try again later.';
    }
    if (error.status === 0) {
      return 'Sorry, I cannot reach the chatbot right now. Check the backend and API connection.';
    }
    return 'Sorry, I am unable to respond right now. Please try again later.';
  }
}
