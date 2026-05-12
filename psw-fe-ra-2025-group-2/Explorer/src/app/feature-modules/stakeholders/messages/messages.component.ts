import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MessagesService, UserBasic } from '../services/messages.service'; 
import { Message } from '../model/message.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { TooltipService } from 'src/app/shared/tooltip/tooltip.service';
import { HelpService } from 'src/app/feature-modules/stakeholders/help.service';
import { TOOLTIP_CONFIGS } from 'src/app/shared/tooltip/tooltip-configs';

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class MessagesComponent implements OnInit, AfterViewInit {

  currentUser: User | null = null;
  conversations: { userId: number, username?: string, messages: Message[] }[] = [];
  filteredConversations: { userId: number, username?: string, messages: Message[] }[] = [];
  
  // Filteri
  filterType: 'all' | 'unread' | 'sent' | 'received' = 'all';
  searchQuery = '';
  
  // Modal
  showNewConversationModal = false;
  selectedUserId: number = 0;
  
  // Lista korisnika
  availableUsers: UserBasic[] = [];
  loadingUsers = false;

  //TOOLTIPS
  tooltipsEnabled = true;
  private tooltipsShown = {
    hub: false,
    newConvo: false,
    filter: false
  };


  constructor(
    private messagesService: MessagesService,
    private authService: AuthService,
    private router: Router,
    private tooltipService: TooltipService,
    private helpService: HelpService
  ) {}

  ngOnInit(): void {
    this.helpService.getHelpSettings().subscribe({
      next: (settings) => {
        this.tooltipsEnabled = settings.showTooltips;
      }
    });

    this.authService.user$.subscribe(user => {
      this.currentUser = user;
      this.loadMessages();
      this.loadAvailableUsers();
    });
  }

  ngAfterViewInit(): void {
    if (this.currentUser?.role !== 'tourist') return;

    setTimeout(() => {
      if (this.tooltipsEnabled) {
        if (!this.tooltipsShown.hub) {
          this.showTooltip('MESSAGES_HUB');
          this.tooltipsShown.hub = true;
        }

        setTimeout(() => {
          if (!this.tooltipsShown.newConvo) {
            this.showTooltip('MESSAGES_NEW_CONVERSATION');
            this.tooltipsShown.newConvo = true;
          }
        }, 7000);

        setTimeout(() => {
          if (!this.tooltipsShown.filter) {
            this.showTooltip('MESSAGES_FILTER');
            this.tooltipsShown.filter = true;
          }
        }, 15000);
      }
    }, 1300);
  }


  private showTooltip(configKey: string): void {
    if (!this.tooltipsEnabled) return;
    if (this.currentUser?.role !== 'tourist') return;
    
    const config = TOOLTIP_CONFIGS[configKey];
    if (config) {
      this.tooltipService.show(config, this.currentUser?.role);
    }
  }
  
  loadAvailableUsers(): void {
    if (!this.currentUser) return;
    
    this.loadingUsers = true;
    this.messagesService.getAllUsers().subscribe({
      next: (users: UserBasic[]) => {
        // Filtriraj trenutnog korisnika iz liste
        this.availableUsers = users.filter(u => u.id !== this.currentUser?.id);
        this.loadingUsers = false;
      },
      error: err => {
        console.error('Error loading users:', err);
        this.loadingUsers = false;
      }
    });
  }

  loadMessages(): void {
    if (!this.currentUser) return;

    this.messagesService.getMyMessages().subscribe({
      next: (res: Message[]) => {
        const grouped: { [key: number]: Message[] } = {};
        res.forEach(msg => {
          const otherId = msg.senderId === this.currentUser!.id ? msg.receiverId : msg.senderId;
          if (!grouped[otherId]) grouped[otherId] = [];
          grouped[otherId].push(msg);
        });

        this.conversations = Object.keys(grouped).map(k => {
          const userId = +k;
          return {
            userId: userId,
            username: this.getUsernameById(userId),
            messages: grouped[userId].sort((a,b) => 
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            )
          };
        });

        // Sortiraj konverzacije po vremenu poslednje poruke
        this.conversations.sort((a, b) => {
          const lastA = a.messages[a.messages.length - 1].createdAt;
          const lastB = b.messages[b.messages.length - 1].createdAt;
          return new Date(lastB).getTime() - new Date(lastA).getTime();
        });

        this.applyFilters();
      },
      error: err => console.error('Error loading messages:', err)
    });
  }

  applyFilters(): void {
    let filtered = [...this.conversations];

    if (this.filterType === 'sent') {
      filtered = filtered.filter(convo => 
        convo.messages.some(msg => msg.senderId === this.currentUser?.id)
      );
    } else if (this.filterType === 'received') {
      filtered = filtered.filter(convo => 
        convo.messages.some(msg => msg.receiverId === this.currentUser?.id)
      );
    }

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(convo => 
        convo.userId.toString().includes(query) ||
        convo.username?.toLowerCase().includes(query) ||
        convo.messages.some(msg => msg.content.toLowerCase().includes(query))
      );
    }

    this.filteredConversations = filtered;
  }

  viewConversation(userId: number): void {
    this.router.navigate(['/messages/conversation', userId]);
  }

  quickReply(userId: number): void {
    this.router.navigate(['/messages/conversation', userId], { 
      queryParams: { focus: 'true' } 
    });
  }

  startNewConversation(): void {
    if (!this.selectedUserId || this.selectedUserId <= 0) {
      alert('Please select a user');
      return;
    }

    const userId = this.selectedUserId;

    // Proveri da li vec postoji konverzacija
    const existing = this.conversations.find(c => c.userId === userId);
    if (existing) {
      this.closeModal();
      this.viewConversation(userId);
      return;
    }

    // Kreiraj novu konverzaciju
    this.closeModal();
    this.router.navigate(['/messages/conversation', userId]);
  }

  closeModal(): void {
    this.showNewConversationModal = false;
    this.selectedUserId = 0;
  }

  getInitials(userId: number): string {
    const username = this.getUsernameById(userId);
    if (username && username !== `User ${userId}`) {
      return username.substring(0, 2).toUpperCase();
    }
    return `U${userId}`;
  }
  
  getUsernameById(userId: number): string {
    const user = this.availableUsers.find(u => u.id === userId);
    return user ? user.username : `User ${userId}`;
  }
}