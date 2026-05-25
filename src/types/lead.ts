export type PropertyType = "piso" | "casa" | "local" | "oficina" | "terreno" | "otro";
export type Timeline = "immediate" | "1-3m" | "3-6m" | "6-12m" | "exploring";
export type NeedsFinancing = "yes" | "no" | "unknown";
export type LeadOrigin = "web" | "idealista" | "fotocasa" | "social" | "referral" | "other";
export type LeadTier = "hot" | "warm" | "cold";
export type LeadStatus = "new" | "contacted" | "in_progress" | "closed_won" | "closed_lost";

export interface BANTBreakdown {
  budget: number;
  authority: number;
  need: number;
  timeline: number;
  zone: number;
  type: number;
  financing: number;
  origin: number;
}

export interface LeadFormData {
  fullName: string;
  email: string;
  phone: string;
  zones: string[];
  propertyType: PropertyType;
  budgetMin: number;
  budgetMax: number;
  timeline: Timeline;
  needsFinancing: NeedsFinancing;
  comments: string;
  origin: LeadOrigin;
  gdprConsent: boolean;
}

export interface QualificationResult {
  score: number;
  tier: LeadTier;
  reasoning: string;
  bantBreakdown: BANTBreakdown;
  strategicReview: boolean;
  modelUsed: string;
  promptVersion: string;
}

export interface Lead extends LeadFormData {
  id: string;
  gdprConsent: true;
  gdprConsentTimestamp: Date;
  score: number;
  tier: LeadTier;
  reasoning: string;
  bantBreakdown: BANTBreakdown;
  strategicReview: boolean;
  modelUsed: string;
  promptVersion: string;
  status: LeadStatus;
  assignedTo: string | null;
  contactedAt: Date | null;
  contactedNote: string | null;
  receivedAt: Date;
  qualifiedAt: Date;
  notifiedAt: Date | null;
}
