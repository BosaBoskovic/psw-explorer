import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MessagesService } from '../services/messages.service';
import { Message } from '../model/message.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { UserBasic } from '../services/messages.service';

@Component({
  selector: 'app-conversation-detail',
  templateUrl: './conversation-detail.component.html',
  styleUrls: ['./conversation-detail.component.css']
})
export class ConversationDetailComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('messageInput') private messageInput!: ElementRef;

  currentUser: User | null = null;
  conversationUserId!: number;
  messages: Message[] = [];
  newMessageContent = '';
  isLoading = true;

  usernamesMap: { [key: number]: string } = {};

  availableUsers: UserBasic[] = [];
  
  // Inline edit
  editingMessageId: number | null = null;
  editingContent = '';
  
  private shouldScrollToBottom = false;
  private shouldFocusInput = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private messagesService: MessagesService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.currentUser = user;
    });

    this.messagesService.getAllUsers().subscribe({
      next: users => {
        this.availableUsers = users;
    
        // opcionalno: napuni mapu (brže lookup)
        users.forEach(u => {
          this.usernamesMap[u.id] = u.username;
        });
      },
      error: err => {
        console.error('Error loading users', err);
      }
    });
    

    this.route.params.subscribe(params => {
      this.conversationUserId = +params['userId'];
      this.loadConversation();
    });

    this.route.queryParams.subscribe(params => {
      if (params['focus'] === 'true') {
        this.shouldFocusInput = true;
      }
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }

    if (this.shouldFocusInput && this.messageInput) {
      this.messageInput.nativeElement.focus();
      this.shouldFocusInput = false;
    }
  }

  loadConversation(): void {
    this.isLoading = true;
    
    this.messagesService.getConversation(this.conversationUserId).subscribe({
      next: (msgs: Message[]) => {
        this.messages = msgs.sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        this.isLoading = false;
        this.shouldScrollToBottom = true;
      },
      error: err => {
        console.error('Error loading conversation:', err);
        this.isLoading = false;
        alert('Failed to load conversation. Please try again.');
      }
    });
  }

  sendMessage(): void {
    if (!this.newMessageContent.trim()) return;

    this.messagesService.sendMessage(this.conversationUserId, this.newMessageContent.trim()).subscribe({
      next: (msg: Message) => {
        this.messages.push(msg);
        this.newMessageContent = '';
        this.shouldScrollToBottom = true;
      },
      error: err => {
        console.error('Error sending message:', err);
        alert('Failed to send message. Please try again.');
      }
    });
  }

  // INLINE EDIT
  startEdit(msg: Message): void {
    this.editingMessageId = msg.id;
    this.editingContent = msg.content;
  }

  saveEdit(msg: Message): void {
    if (!this.editingContent.trim() || this.editingContent === msg.content) {
      this.cancelEdit();
      return;
    }

    this.messagesService.editMessage(msg.id, this.editingContent.trim()).subscribe({
      next: (updated: Message) => {
        msg.content = updated.content;
        msg.updatedAt = updated.updatedAt;
        this.cancelEdit();
      },
      error: err => {
        console.error('Error editing message:', err);
        alert('Failed to edit message. Please try again.');
      }
    });
  }

  cancelEdit(): void {
    this.editingMessageId = null;
    this.editingContent = '';
  }

  isEditing(msg: Message): boolean {
    return this.editingMessageId === msg.id;
  }

  deleteMessage(msg: Message): void {
    if (!confirm('Are you sure you want to delete this message?')) return;

    this.messagesService.deleteMessage(msg.id).subscribe({
      next: () => {
        this.messages = this.messages.filter(m => m.id !== msg.id);
      },
      error: err => {
        console.error('Error deleting message:', err);
        alert('Failed to delete message. Please try again.');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/messages']);
  }

  getUsernameById(userId: number): string {
    if (userId === this.currentUser?.id) return 'You';
    return this.usernamesMap[userId] || `User ${userId}`;
  }
  

  getInitials(username: string): string {
    if (!username) return '?';
    return username
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  }
  
  

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = 
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }
  
}