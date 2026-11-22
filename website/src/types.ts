export type PageId = 
  | 'home' 
  | 'about' 
  | 'programs' 
  | 'program-article'
  | 'transparency' 
  | 'donate' 
  | 'get-involved' 
  | 'contact'
  | 'stories'
  | 'admin'
  | 'admin-login';

export type Currency = 'GHS' | 'USD';

export interface CoreValue {
  id: number;
  name: string;
  tagline: string;
  description: string;
  iconName: string;
}

export interface ProgramPillar {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  impactMetric: string;
  iconName: string;
  image: string;
  keyInitiatives: string[];
  goals: string[];
}

export interface BeneficiaryStory {
  id: string;
  name: string;
  role: string;
  location: string;
  program: string;
  story: string;
  quote: string;
  image: string;
  outcome: string;
}

export interface DonationTier {
  id: string;
  amountGHS: number;
  amountUSD: number;
  label: string;
  impactDescription: string;
  popular?: boolean;
}

export interface FinancialMetric {
  category: string;
  percentage: number;
  amount: string;
  color: string;
  description: string;
}

export interface FoundationProgram {
  id: string;
  title: string;
  description: string;
  image: string;
  linkText?: string;
}

export interface ProgramPhase {
  phase: string;
  title: string;
  description: string;
}

export interface ProgramImpactStat {
  value: string;
  label: string;
  description: string;
}

export interface ProgramBeneficiaryQuote {
  quote: string;
  author: string;
  role: string;
  location?: string;
  image: string;
  outcome: string;
}

export interface ProgramGalleryItem {
  url: string;
  caption: string;
  credit?: string;
}

export interface ProgramVideoInfo {
  title: string;
  duration: string;
  thumbnail: string;
  videoUrl?: string;
  description: string;
}

export interface ProgramDonationTier {
  amountGHS: number;
  amountUSD: number;
  label: string;
  impact: string;
  popular?: boolean;
}

export interface ProgramArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  publishedDate: string;
  location: string;
  summary: string;
  coverImage: string;
  coverImageCaption: string;
  impactStats: ProgramImpactStat[];
  challenge: {
    headline: string;
    body: string[];
    statHighlight?: { number: string; text: string };
  };
  intervention: {
    title: string;
    description: string;
    phases: ProgramPhase[];
  };
  beneficiaryQuote: ProgramBeneficiaryQuote;
  video?: ProgramVideoInfo;
  gallery?: ProgramGalleryItem[];
  sdgBadges: { number: string; title: string; color: string }[];
  donationTiers: ProgramDonationTier[];
  relatedProgramIds: string[];
}

export interface UpcomingProjectEvent {
  id: string;
  title: string;
  category: string;
  targetDate: string;
  formattedDate: string;
  time: string;
  location: string;
  summary: string;
  image: string;
  status: 'Upcoming' | 'In Progress' | 'Featured';
  highlightMetric?: {
    value: string;
    label: string;
  };
  tags: string[];
}

export interface HeroSlide {
  id: string | number;
  image: string;
  pillar: string;
  headlinePrefix: string;
  headlineHighlight: string;
  description: string;
  tag?: string;
  title?: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  date: string;
  status: 'new' | 'read' | 'replied';
}

export interface VolunteerSubmission {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  formType: 'volunteer' | 'partner';
  skills: string;
  date: string;
  status: 'new' | 'reviewed' | 'contacted';
}

export interface Executive {
  id: string;
  name: string;
  portfolio: string;
  image: string;
}

export interface MomoAccount {
  id: string;
  network: string; // e.g. "MTN Mobile Money", "Telecel Cash", "AT Money"
  badge: string; // e.g. "MTN MoMo", "Telecel Cash", "AT Money"
  badgeColor?: string;
  logo?: string | null;
  number: string;
  formatted: string;
  accountName: string;
  reference?: string;
  isPrimary: boolean;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branch: string;
  swiftCode: string;
  routingCode?: string;
  currency?: string;
  country: string;
  isPrimary: boolean;
}



