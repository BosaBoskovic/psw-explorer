import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked, Input, Output, EventEmitter } from '@angular/core';
import { ClubChatService, ClubMessage } from '../services/club-chat.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { TouristBasic } from '../services/club.service'; // PROMIJENI OVO

@Component({
  selector: 'app-club-chat',
  templateUrl: './club-chat.component.html',
  styleUrls: ['./club-chat.component.css']
})
export class ClubChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('messageInput') private messageInput!: ElementRef;

  @Input() clubId!: number;
  @Input() clubName!: string;
  @Input() members: TouristBasic[] = []; 
  @Input() isOwner = false;
  @Output() closeChat = new EventEmitter<void>();


  currentUser: User | null = null;
  messages: ClubMessage[] = [];
  newMessageContent = '';
  isLoading = true;

  editingMessageId: number | null = null;
  editingContent = '';

  
  private shouldScrollToBottom = false;
  private autoRefreshInterval: any;

  constructor(
    private clubChatService: ClubChatService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.currentUser = user;
    });

    this.loadMessages();
    
    // Auto-refresh svakih 5 sekundi
    this.autoRefreshInterval = setInterval(() => {
      this.loadMessages(true);
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.autoRefreshInterval) {
      clearInterval(this.autoRefreshInterval);
    }
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  loadMessages(silent: boolean = false): void {
    if (!silent) {
      this.isLoading = true;
    }
    console.log('🔍 Loading messages for clubId:', this.clubId);
    this.clubChatService.getMessages(this.clubId).subscribe({
      next: (msgs: ClubMessage[]) => {
        const previousLength = this.messages.length;
        this.messages = msgs.sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        console.log('msgs senderIds:', this.messages.map(m => m.senderId));
        console.log('members ids:', (this.members || []).map(m => m.id));
        console.log('members usernames:', (this.members || []).map(m => m.username));
        
        // Skroluj samo ako je stigla nova poruka ili je prvi load
        if (msgs.length > previousLength || !silent) {
          this.shouldScrollToBottom = true;
        }
        
        this.isLoading = false;
      },
      error: err => {
        console.error('❌ Error loading club messages:', err);
        console.error('❌ Error status:', err.status);
        console.error('❌ Error message:', err.error);
        this.isLoading = false;
        if (!silent) {
          alert('Failed to load messages. Please try again.');
        }
      }
    });
  }

  sendMessage(): void {
    if (!this.newMessageContent.trim()) return;

    this.clubChatService.sendMessage(this.clubId, this.newMessageContent.trim()).subscribe({
      next: (msg: ClubMessage) => {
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
  onEditMessage(message: ClubMessage) {
    this.editingMessageId = message.id;
    this.editingContent = message.content;
  }
  
  saveEdit(message: ClubMessage) {
    this.clubChatService.editMessage(this.clubId, message.id, this.editingContent)
      .subscribe({
        next: updated => {
          message.content = updated.content;
          message.updatedAt = updated.updatedAt;
          this.editingMessageId = null;
        },
        error: () => alert('Failed to edit message')
      });
  }
  
  deleteMessage(message: ClubMessage) {
    if (!confirm('Are you sure you want to delete this message?')) return;
  
    this.clubChatService.deleteMessage(this.clubId, message.id)
      .subscribe({
        next: () => {
          this.messages = this.messages.filter(m => m.id !== message.id);
        },
        error: () => alert('Failed to delete message')
      });
  }
  // Provjerava da li je trenutna poruka u režimu editovanja
    isEditing(message: ClubMessage): boolean {
        return this.editingMessageId === message.id;
    }
    
    // Pokreće režim editovanja
    startEdit(message: ClubMessage): void {
        this.editingMessageId = message.id;
        this.editingContent = message.content;
    }
    
    // Otkazuje editovanje
    cancelEdit(): void {
        this.editingMessageId = null;
        this.editingContent = '';
    }
  
  

  onClose(): void {
    this.closeChat.emit();
  }

  getUsernameById(userId: number): string {
    if (Number(userId) === Number(this.currentUser?.id)) return 'You';

    const member = (this.members || []).find(m => Number(m.id) === Number(userId));
    if (member) return member.username;

    return 'Owner';
  }
  

  getInitials(username: string): string {
    if (!username || username === 'You') return username === 'You' ? 'ME' : '?';
    return username
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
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