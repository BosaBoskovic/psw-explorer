import { Component, Input, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { TourExecutionService, ChatMessage, TourChatRequest, TourChatResponse } from '../../tour-execution.service';

@Component({
  selector: 'xp-tour-chat',
  templateUrl: './tour-chat.component.html',
  styleUrls: ['./tour-chat.component.css']
})
export class TourChatComponent implements OnInit, AfterViewChecked {
  @Input() executionId!: number;
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  
  isOpen = false;
  messages: ChatMessage[] = [];
  currentMessage = '';
  isLoading = false;
  private shouldScrollToBottom = false;

  constructor(private tourExecutionService: TourExecutionService) {}

  ngOnInit() {
    this.addAssistantMessage(
      "Hi! I'm your tour guide assistant. Feel free to ask me anything about the tour, directions, or specific points of interest!"
    );
  }

  ngAfterViewChecked() {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
  }

  async sendMessage(event?: Event) {
    event?.preventDefault();
    
    if (!this.currentMessage.trim() || this.isLoading) return;

    const userMessage = this.currentMessage.trim();
    this.addUserMessage(userMessage);
    this.currentMessage = '';
    this.isLoading = true;

    const request: TourChatRequest = {
      executionId: this.executionId,
      message: userMessage,
      conversationHistory: this.messages.slice(1) // Skip the initial greeting
    };

    this.tourExecutionService.sendChatMessage(request).subscribe({
      next: (response: TourChatResponse) => {
        if (response.success) {
          this.addAssistantMessage(response.response);
        } else {
          this.addAssistantMessage(
            "I'm sorry, I encountered an error. Please try again."
          );
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Chat error:', error);
        this.addAssistantMessage(
          "I'm having trouble connecting. Please check your connection and try again."
        );
        this.isLoading = false;
      }
    });
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  private addUserMessage(content: string) {
    this.messages.push({
      role: 'user',
      content,
      timestamp: new Date()
    });
    this.shouldScrollToBottom = true;
  }

  private addAssistantMessage(content: string) {
    this.messages.push({
      role: 'assistant',
      content,
      timestamp: new Date()
    });
    this.shouldScrollToBottom = true;
  }

  private scrollToBottom() {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = 
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch(err) {
      console.error('Scroll error:', err);
    }
  }
}