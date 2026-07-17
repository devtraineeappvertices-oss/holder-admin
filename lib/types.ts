export type UserStatus = 'active' | 'suspended';
export type AgreementStatus =
  | 'pending'
  | 'active'
  | 'completed'
  | 'disputed'
  | 'suspended'
  | 'cancelled';
export type DisputeStatus = 'open' | 'under_review' | 'resolved';
export type ReportStatus = 'open' | 'reviewed' | 'dismissed';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  provider: 'local' | 'google' | 'apple';
  role: 'user' | 'admin';
  status: UserStatus;
  suspendedAt: string | null;
  suspensionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export type AgreementType = 'one_to_one' | 'group';

export interface AgreementParticipant {
  id: string;
  userId: string;
  joinedAt: string;
  user: AdminUser;
}

export interface Agreement {
  id: string;
  title: string;
  /** Stake per participant; the pot is stake x participant count. */
  holdAmountCents: number;
  type: AgreementType;
  creatorId: string;
  status: AgreementStatus;
  suspendedAt: string | null;
  suspensionReason: string | null;
  createdAt: string;
  updatedAt: string;
  creator: AdminUser;
  participants: AgreementParticipant[];
}

export interface Dispute {
  id: string;
  agreementId: string;
  raisedById: string;
  reason: string;
  status: DisputeStatus;
  createdAt: string;
  agreement: Omit<Agreement, 'creator' | 'participants'>;
  raisedBy: AdminUser;
}

export interface AgreementDetailDispute {
  id: string;
  reason: string;
  status: DisputeStatus;
  createdAt: string;
  raisedBy: AdminUser;
}

export interface AgreementDetail extends Agreement {
  potCents: number;
  disputes: AgreementDetailDispute[];
}

export interface Report {
  id: string;
  reason: string;
  status: ReportStatus;
  createdAt: string;
  reporter: AdminUser;
  reportedUser: AdminUser;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface FinancialSummary {
  userId: string;
  byStatus: Record<string, { count: number; totalCents: number }>;
  heldCents: number;
  disputedCents: number;
  settledCents: number;
  pendingCents: number;
  openDisputesRaised: number;
}

export interface PlatformStats {
  users: { total: number; active?: number; suspended?: number };
  agreements: {
    total: number;
    byStatus: Record<string, { count: number; totalCents: number }>;
  };
  totalHeldCents: number;
  openDisputes: number;
  openReports: number;
}
