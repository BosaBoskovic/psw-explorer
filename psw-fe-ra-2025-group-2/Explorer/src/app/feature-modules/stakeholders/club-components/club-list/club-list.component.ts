import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/env/environment';
import { GoogleAnalyticsService } from 'ngx-google-analytics';

import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

import { ClubService, Club, InvitableTourist, TouristBasic } from '../../services/club.service';

import { ClubLeaderboardService } from '../../services/club-leaderboard.service';
import { ClubLeaderboardRow, ClubLeaderboardClubRow } from '../../model/club-leaderboard.model';

@Component({
  selector: 'app-club-list',
  templateUrl: './club-list.component.html',
  styleUrls: ['./club-list.component.css']
})
export class ClubListComponent implements OnInit {
  clubs: Club[] = [];
  isLoading = false;
  error: string | null = null;
  currentUser: User | null = null;
  openedBadges: Record<number, boolean> = {};

  // 3 sekcije
  ownedClubs: Club[] = [];
  memberClubs: Club[] = [];
  joinableClubs: Club[] = [];

  // Tourist join/withdraw/invite accept
  actionLoading = false;
  actionMessages: { [clubId: number]: string } = {};

  // Owner akcije (shared disable)
  ownerActionLoading = false;

  // ======= OWNER MODAL state =======
  showOwnerModal = false;
  selectedOwnerClub: Club | null = null;
  modalMessage = '';

  // Invite modal
  modalInvitableTourists: InvitableTourist[] = [];
  modalInvitableLoading = false;
  modalInviteQuery = '';
  modalInvitingTouristId: number | null = null;

  // Join requests modal
  modalJoinRequests: TouristBasic[] = [];
  modalJoinRequestsLoading = false;

  // Members modal
  modalMembers: TouristBasic[] = [];
  modalMembersLoading = false;

  // ======= LEADERBOARD MODAL (za članove kluba) =======
  showLeaderboardModal = false;
  selectedLeaderboardClub: Club | null = null;

  leaderboardRows: ClubLeaderboardRow[] = [];
  leaderboardLoading = false;
  leaderboardError: string | null = null;

  // ======= GLOBAL CLUBS LEADERBOARD (desno) =======
  clubsLbRows: ClubLeaderboardClubRow[] = [];
  clubsLbLoading = false;
  clubsLbError: string | null = null;

  // ======= CHAT =======
  showChat: { [clubId: number]: boolean } = {};
  chatMembers: { [clubId: number]: TouristBasic[] } = {};

  // Tourist: invites/memberships/requests
  invitedClubIds = new Set<number>();
  memberClubIds = new Set<number>();
  pendingJoinRequestClubIds = new Set<number>();

  invitesLoading = false;
  membershipsLoading = false;
  joinReqLoading = false;
  
  constructor(
    private clubService: ClubService,
    private authService: AuthService,
    private router: Router,
    private gaService: GoogleAnalyticsService,
    private leaderboardService: ClubLeaderboardService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.currentUser = user;

      if (user && user.role === 'tourist') {
        this.loadMyInvitations();
        this.loadMyJoinRequests();
        this.loadMyMemberships();
      } else {
        this.invitedClubIds = new Set<number>();
        this.memberClubIds = new Set<number>();
        this.pendingJoinRequestClubIds = new Set<number>();
      }

      this.rebuildSections();
    });

    this.loadClubs();
    this.reloadClubsLeaderboard(); // ✅ učitaj global leaderboard odmah
  }

  loadClubs(): void {
    this.isLoading = true;
    this.error = null;

    this.clubService.getAll().subscribe({
      next: (data) => {
        this.clubs = data ?? [];
        this.isLoading = false;
        this.rebuildSections();
      },
      error: (err) => {
        console.error('Error loading clubs', err);
        this.error = 'Error while loading clubs.';
        this.isLoading = false;
      }
    });
  }

  private rebuildSections(): void {
    const all = this.clubs ?? [];
    const userId = this.currentUser?.id;

    this.ownedClubs = userId ? all.filter(c => c.ownerId === userId) : [];

    this.memberClubs = (this.currentUser?.role === 'tourist')
      ? all.filter(c => this.memberClubIds.has(c.id) && c.ownerId !== userId)
      : [];

    this.joinableClubs = (this.currentUser?.role === 'tourist')
      ? all.filter(c =>
          c.ownerId !== userId &&
          !this.memberClubIds.has(c.id)
        )
      : [];
  }

  // =========================
  // GLOBAL CLUB LEADERBOARD
  // =========================
  reloadClubsLeaderboard(): void {
    this.clubsLbLoading = true;
    this.clubsLbError = null;

    this.leaderboardService.getClubsLeaderboard().subscribe({
      next: (res) => {
        this.clubsLbRows = res ?? [];
        this.clubsLbLoading = false;
      },
      error: (err) => {
        console.error('CLUBS LEADERBOARD ERROR:', err);

        const status = err?.status;
        const statusText = err?.statusText;
        const apiMsg = err?.error?.message;

        this.clubsLbError =
          apiMsg ?? (status ? `${status} ${statusText || ''}`.trim() : 'Failed to load clubs leaderboard');

        this.clubsLbRows = [];
        this.clubsLbLoading = false;
      }
    });
  }

  trackByClubId(index: number, item: ClubLeaderboardClubRow): number {
    return item.clubId;
  }

  // =========================
  // CHAT
  // =========================
  openChat(club: Club): void {
    const id = club.id;

    this.showChat[id] = true;

    if (!this.chatMembers[id]) {
      this.chatMembers[id] = [];
    }

    this.clubService.getMembersList(id).subscribe({
      next: (list) => {
        this.chatMembers[id] = list ?? [];
      },
      error: (err) => {
        console.error('Error loading members for chat:', err);
      }
    });
  }

  closeChat(clubId: number): void {
    this.showChat[clubId] = false;
  }

  isMember(club: Club): boolean {
    return this.memberClubIds.has(club.id);
  }

  // =========================
  // OWNER MODAL (Manage)
  // =========================
  openOwnerModal(club: Club): void {
    if (!this.canEdit(club)) return;

    this.selectedOwnerClub = club;
    this.showOwnerModal = true;

    this.modalMessage = '';
    this.modalInviteQuery = '';

    this.loadInvitableTouristsForModal();
    this.reloadJoinRequestsForModal();
    this.reloadMembersForModal();
  }

  closeOwnerModal(): void {
    this.showOwnerModal = false;
    this.selectedOwnerClub = null;

    this.modalInvitableTourists = [];
    this.modalJoinRequests = [];
    this.modalMembers = [];
    this.modalMessage = '';
    this.modalInvitingTouristId = null;
    this.modalInviteQuery = '';
  }

  // =========================
  // LEADERBOARD MODAL (members)
  // =========================
  openLeaderboardModal(club: Club): void {
    this.selectedLeaderboardClub = club;
    this.showLeaderboardModal = true;

    this.leaderboardRows = [];
    this.leaderboardError = null;

    this.reloadLeaderboard();
  }

  closeLeaderboardModal(): void {
    this.showLeaderboardModal = false;
    this.selectedLeaderboardClub = null;

    this.leaderboardRows = [];
    this.leaderboardError = null;
    this.leaderboardLoading = false;
  }

  reloadLeaderboard(): void {
    if (!this.selectedLeaderboardClub) return;

    const clubId = this.selectedLeaderboardClub.id;

    this.leaderboardLoading = true;
    this.leaderboardError = null;

    this.leaderboardService.getLeaderboard(clubId).subscribe({
      next: (res) => {
        this.leaderboardRows = res ?? [];
        this.leaderboardLoading = false;
      },
      error: (err) => {
        console.error('LEADERBOARD ERROR:', err);

        const status = err?.status;
        const statusText = err?.statusText;
        const apiMsg = err?.error?.message;

        this.leaderboardError =
          apiMsg ?? (status ? `${status} ${statusText || ''}`.trim() : 'Failed to load leaderboard');

        this.leaderboardRows = [];
        this.leaderboardLoading = false;
      }
    });
  }

  trackByTouristId(index: number, item: ClubLeaderboardRow): number {
    return item.touristId;
  }

  // =========================
  // OWNER: CRUD
  // =========================
  canEdit(club: Club): boolean {
    return !!this.currentUser && club.ownerId === this.currentUser.id;
  }

  onDelete(club: Club): void {
    if (!this.canEdit(club)) {
      alert('You do not have permission to delete this club.');
      return;
    }

    this.clubService.delete(club.id).subscribe({
      next: () => {
        this.gaService.event('delete_club', 'community', `ID: ${club.id}`);
        this.clubs = this.clubs.filter(c => c.id !== club.id);

        if (this.selectedOwnerClub?.id === club.id) this.closeOwnerModal();
        if (this.selectedLeaderboardClub?.id === club.id) this.closeLeaderboardModal();

        this.rebuildSections();
        this.reloadClubsLeaderboard(); // ✅ refresh global leaderboard
      },
      error: (err) => {
        console.error('Error deleting club', err);
        alert('There was an error while deleting the club.');
      }
    });
  }

  onEdit(club: Club): void {
    if (!this.canEdit(club)) {
      alert('You do not have permission to edit this club.');
      return;
    }
    this.router.navigate(['/stakeholders', 'clubs', club.id, 'edit']);
  }

  // =========================
  // TOURIST: JOIN / WITHDRAW
  // =========================
  joinClub(club: Club): void {
    if (!this.currentUser) {
      alert('You have to be logged in as tourist.');
      return;
    }

    this.actionLoading = true;
    this.actionMessages[club.id] = '';

    this.clubService.requestToJoin(club.id).subscribe({
      next: () => {
        this.gaService.event('join_club_request', 'community', club.name);
        this.pendingJoinRequestClubIds.add(club.id);

        this.actionLoading = false;
        this.actionMessages[club.id] = `Request to join the club "${club.name}" is sent.`;

        this.rebuildSections();
      },
      error: (err) => {
        console.error('Error sending join request', err);
        this.actionLoading = false;

        const backendMsg =
          (typeof err.error === 'string' && err.error) ||
          err.error?.message ||
          null;

        if (backendMsg === 'Join request already exists.') {
          this.actionMessages[club.id] = 'You have already sent request for this club.';
        } else if (backendMsg === 'Club is not active.') {
          this.actionMessages[club.id] = 'Club is closed and not accepting new members.';
        } else {
          this.actionMessages[club.id] = backendMsg || 'Error while sending a request for joining.';
        }
      }
    });
  }

  withdrawRequest(club: Club): void {
    if (!this.currentUser) {
      alert('You have to be logged in as tourist.');
      return;
    }

    this.actionLoading = true;
    this.actionMessages[club.id] = '';

    this.clubService.withdrawRequest(club.id).subscribe({
      next: () => {
        this.gaService.event('withdraw_club_request', 'community', club.name);
        this.pendingJoinRequestClubIds.delete(club.id);

        this.actionLoading = false;
        this.actionMessages[club.id] = `Request to join the club "${club.name}" is withdrawn.`;
        this.rebuildSections();
      },
      error: (err) => {
        console.error('Error withdrawing join request', err);
        this.actionLoading = false;

        const backendMsg =
          (typeof err.error === 'string' && err.error) ||
          err.error?.message ||
          null;

        if (backendMsg === 'Join request not found.') {
          this.actionMessages[club.id] = 'You do not have an active request for this club.';
        } else {
          this.actionMessages[club.id] = backendMsg || 'Error while withdrawing request.';
        }
      }
    });
  }

  isJoinRequested(club: Club): boolean {
    return this.pendingJoinRequestClubIds.has(club.id);
  }

  // =========================
  // TOURIST: INVITES (Accept/Reject)
  // =========================
  loadMyInvitations(): void {
    if (!this.currentUser) return;

    this.invitesLoading = true;

    this.clubService.getMyInvitations().subscribe({
      next: (ids) => {
        this.invitedClubIds = new Set(ids ?? []);
        this.invitesLoading = false;
        this.rebuildSections();
      },
      error: (err) => {
        console.error('Error loading invitations', err);
        this.invitesLoading = false;
      }
    });
  }

  isInvited(club: Club): boolean {
    return this.invitedClubIds.has(club.id);
  }

  acceptInvitationTourist(club: Club): void {
    if (!this.currentUser) return;

    this.actionLoading = true;
    this.actionMessages[club.id] = '';

    this.clubService.acceptInvitation(club.id).subscribe({
      next: () => {
        this.actionLoading = false;

        this.invitedClubIds.delete(club.id);
        this.memberClubIds.add(club.id);

        this.actionMessages[club.id] = `You accepted the invite from club: "${club.name}".`;
        this.rebuildSections();
        this.reloadClubsLeaderboard(); // ✅ refresh global leaderboard
      },
      error: (err) => {
        this.actionLoading = false;

        const backendMsg =
          (typeof err.error === 'string' && err.error) ||
          err.error?.message ||
          null;

        this.actionMessages[club.id] = backendMsg || 'Error while accepting the invite.';
      }
    });
  }

  rejectInvitationTourist(club: Club): void {
    if (!this.currentUser) return;

    this.actionLoading = true;
    this.actionMessages[club.id] = '';

    this.clubService.rejectInvitation(club.id).subscribe({
      next: () => {
        this.actionLoading = false;

        this.invitedClubIds.delete(club.id);
        this.actionMessages[club.id] = `You rejected the invite for club: "${club.name}".`;
        this.rebuildSections();
      },
      error: (err) => {
        this.actionLoading = false;

        const backendMsg =
          (typeof err.error === 'string' && err.error) ||
          err.error?.message ||
          null;

        this.actionMessages[club.id] = backendMsg || 'Error while rejecting the invite.';
      }
    });
  }

  // =========================
  // Tourist sets (memberships/requests)
  // =========================
  loadMyMemberships(): void {
    if (!this.currentUser) return;

    this.membershipsLoading = true;

    this.clubService.getMyMemberships().subscribe({
      next: (ids) => {
        this.memberClubIds = new Set(ids ?? []);
        this.membershipsLoading = false;
        this.rebuildSections();
      },
      error: (err) => {
        console.error('Error loading memberships', err);
        this.membershipsLoading = false;
      }
    });
  }

  loadMyJoinRequests(): void {
    if (!this.currentUser) return;

    this.joinReqLoading = true;

    this.clubService.getMyJoinRequests().subscribe({
      next: (ids) => {
        this.pendingJoinRequestClubIds = new Set(ids ?? []);
        this.joinReqLoading = false;
        this.rebuildSections();
      },
      error: (err) => {
        console.error('Error loading my join requests', err);
        this.joinReqLoading = false;
      }
    });
  }

  // =========================
  // OWNER MODAL: INVITABLE
  // =========================
  loadInvitableTouristsForModal(): void {
    if (!this.selectedOwnerClub) return;

    const clubId = this.selectedOwnerClub.id;
    const q = (this.modalInviteQuery || '').trim();

    this.modalInvitableLoading = true;
    this.modalMessage = '';

    this.clubService.getInvitableTourists(clubId, q).subscribe({
      next: (list) => {
        this.modalInvitableTourists = list ?? [];
      },
      error: (err) => {
        console.error('Error loading invitable tourists', err);
        this.modalMessage = 'Error while loading the list of tourists.';
      },
      complete: () => {
        this.modalInvitableLoading = false;
      }
    });
  }

  inviteTouristFromModal(t: InvitableTourist): void {
    if (!this.selectedOwnerClub) return;

    const clubId = this.selectedOwnerClub.id;

    this.modalInvitingTouristId = t.id;
    this.modalMessage = '';

    this.clubService.inviteTourist(clubId, t.id).subscribe({
      next: () => {
        this.gaService.event('invite_member', 'club_management', `Club: ${this.selectedOwnerClub?.name} | User: ${t.id}`);
        this.modalInvitableTourists = (this.modalInvitableTourists || []).filter(x => x.id !== t.id);
        this.modalMessage = `Invite is sent to: ${t.username}.`;
      },
      error: (err) => {
        console.error('Error inviting tourist', err);
        const backendMsg =
          (typeof err.error === 'string' && err.error) ||
          err.error?.message ||
          null;
        this.modalMessage = backendMsg || 'Error while sending the invite.';
      },
      complete: () => {
        this.modalInvitingTouristId = null;
      }
    });
  }

  // =========================
  // OWNER MODAL: JOIN REQUESTS
  // =========================
  reloadJoinRequestsForModal(): void {
    if (!this.selectedOwnerClub) return;

    const clubId = this.selectedOwnerClub.id;

    this.modalJoinRequestsLoading = true;
    this.modalMessage = '';

    this.clubService.getJoinRequestsList(clubId).subscribe({
      next: (list) => {
        this.modalJoinRequests = list ?? [];
      },
      error: (err) => {
        console.error('Error loading join requests', err);
        this.modalMessage = 'Error while loading requests.';
      },
      complete: () => {
        this.modalJoinRequestsLoading = false;
      }
    });
  }

  acceptRequestFromModal(u: TouristBasic): void {
    if (!this.selectedOwnerClub) return;

    const clubId = this.selectedOwnerClub.id;
    this.ownerActionLoading = true;
    this.modalMessage = '';

    this.clubService.acceptRequest(clubId, u.id).subscribe({
      next: () => {
        this.gaService.event('accept_member', 'club_management', `Club: ${this.selectedOwnerClub?.name} | User: ${u.id}`);
        this.modalMessage = `Request accepted for: ${u.username}`;
        this.modalJoinRequests = (this.modalJoinRequests || []).filter(x => x.id !== u.id);
        this.reloadMembersForModal();
        this.reloadClubsLeaderboard(); // ✅ refresh global leaderboard
      },
      error: (err) => {
        console.error('Error accepting membership request', err);
        const backendMsg =
          (typeof err.error === 'string' && err.error) ||
          err.error?.message ||
          null;
        this.modalMessage = backendMsg || 'Error while accepting the invite.';
      },
      complete: () => {
        this.ownerActionLoading = false;
      }
    });
  }

  rejectRequestFromModal(u: TouristBasic): void {
    if (!this.selectedOwnerClub) return;

    const clubId = this.selectedOwnerClub.id;
    this.ownerActionLoading = true;
    this.modalMessage = '';

    this.clubService.rejectRequest(clubId, u.id).subscribe({
      next: () => {
        this.gaService.event('reject_member', 'club_management', `Club: ${this.selectedOwnerClub?.name} | User: ${u.id}`);
        this.modalMessage = `Rejected request for: ${u.username}`;
        this.modalJoinRequests = (this.modalJoinRequests || []).filter(x => x.id !== u.id);
      },
      error: (err) => {
        console.error('Error rejecting membership request', err);
        const backendMsg =
          (typeof err.error === 'string' && err.error) ||
          err.error?.message ||
          null;
        this.modalMessage = backendMsg || 'Error while rejecting the invite.';
      },
      complete: () => {
        this.ownerActionLoading = false;
      }
    });
  }

  // =========================
  // OWNER MODAL: MEMBERS
  // =========================
  reloadMembersForModal(): void {
    if (!this.selectedOwnerClub) return;

    const clubId = this.selectedOwnerClub.id;

    this.modalMembersLoading = true;
    this.modalMessage = '';

    this.clubService.getMembersList(clubId).subscribe({
      next: (list) => {
        this.modalMembers = list ?? [];
      },
      error: (err) => {
        console.error('Error loading members', err);
        this.modalMessage = 'Error while loading the members.';
      },
      complete: () => {
        this.modalMembersLoading = false;
      }
    });
  }

  removeMemberFromModal(u: TouristBasic): void {
    if (!this.selectedOwnerClub) return;

    const clubId = this.selectedOwnerClub.id;
    this.ownerActionLoading = true;
    this.modalMessage = '';

    this.clubService.removeMember(clubId, u.id).subscribe({
      next: () => {
        this.gaService.event('remove_member', 'club_management', `Club: ${this.selectedOwnerClub?.name} | User: ${u.id}`);
        this.modalMessage = `Member removed: ${u.username}`;
        this.modalMembers = (this.modalMembers || []).filter(x => x.id !== u.id);
        this.reloadClubsLeaderboard(); // ✅ refresh global leaderboard
      },
      error: (err) => {
        console.error('Error removing member', err);
        const backendMsg =
          (typeof err.error === 'string' && err.error) ||
          err.error?.message ||
          null;
        this.modalMessage = backendMsg || 'Error while removing the member.';
      },
      complete: () => {
        this.ownerActionLoading = false;
      }
    });
  }

  // =========================
  // IMAGE RESOLVE
  // =========================
  resolveImg(url: string): string {
    if (!url) return '';
    const u = url.trim();

    if (u.startsWith('http://') || u.startsWith('https://') || u.startsWith('data:')) return u;

    const host = (environment.apiHost || '')
      .replace(/\/$/, '')
      .replace(/\/api$/i, '');

    return `${host}${u.startsWith('/') ? '' : '/'}${u}`;
  }
}
