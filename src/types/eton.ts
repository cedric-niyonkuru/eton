export type Language = 'en' | 'rw';

export type Permission =
  | 'learn'
  | 'chat'
  | 'publish_content'
  | 'mentor_staff'
  | 'field_verify'
  | 'manage_courses'
  | 'cms_edit'
  | 'founder_admin';

export type RelationshipLabel =
  | 'Founder & CEO'
  | 'Employee'
  | 'Former Employee · Active Learner'
  | 'Student'
  | 'Mentor'
  | 'Partner';

export type DevelopmentStage =
  | 'Stage 1 · Foundation'
  | 'Stage 2 · Applied Practice'
  | 'Stage 3 · Leadership & Enterprise'
  | 'Stage 4 · Community Stewardship';

export interface Entity {
  id: string;
  name: string;
  shortName: string;
  legalType: string;
  tagline: string;
  description: string;
  focusAreas: string[];
  location: string;
  established: string;
  visiblePublicly: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  entityId: string;
  bio: string;
  imageUrl?: string;
  initials: string;
  email: string;
  visiblePublicly: boolean;
}

export interface CourseLesson {
  id: string;
  title: string;
  format: 'Video' | 'Audio' | 'Reading' | 'Practical';
  duration: string;
  summary: string;
  content: string;
  videoUrl?: string;
  checkQuestion?: {
    prompt: string;
    options: string[];
    correctIndex: number;
  };
}

export interface Course {
  id: string;
  title: string;
  entityId: string;
  category: string;
  level: 'Foundation' | 'Intermediate' | 'Advanced';
  duration: string;
  instructor: string;
  description: string;
  outcomes: string[];
  imageUrl?: string;
  lessons: CourseLesson[];
  publiclyListed: boolean;
  enrollmentCount: number;
  certificateTitle: string;
}

export interface FeedbackComment {
  id: string;
  authorName: string;
  authorRole: string;
  text: string;
  createdAt: string;
}

export interface Publication {
  id: string;
  title: string;
  entityId: string;
  authorName: string;
  authorRole: string;
  format: 'Video' | 'Audio' | 'Article' | 'Visual Guide';
  summary: string;
  body: string;
  publishedAt: string;
  readTime: string;
  imageUrl?: string;
  comments: FeedbackComment[];
}

export interface NewsEventItem {
  id: string;
  title: string;
  kind: 'News' | 'Event' | 'Update';
  entityId: string;
  date: string;
  location: string;
  summary: string;
  published: boolean;
}

export interface RoleHistoryEntry {
  id: string;
  date: string;
  label: RelationshipLabel;
  entityIds: string[];
  note: string;
  changedBy: string;
}

export interface FieldAssessment {
  id: string;
  date: string;
  staffName: string;
  entityId: string;
  type: 'Field Visit' | 'Progress Review' | 'Practical Verification';
  observation: string;
  recommendation: string;
  verified: boolean;
}

export interface PassportProject {
  id: string;
  title: string;
  role: string;
  entityId: string;
  status: 'Active' | 'Completed';
  outcome: string;
}

export interface CertificateRecord {
  id: string;
  courseId: string;
  courseTitle: string;
  entityId: string;
  issuedAt: string;
  credentialCode: string;
}

export interface IndividualPassport {
  passportCode: string;
  verifiedIdentity: boolean;
  location: string;
  phone: string;
  education: string;
  practicalSkills: string[];
  trainingHistory: { title: string; date: string; entityId: string }[];
  projects: PassportProject[];
  leadershipRecord: string[];
  practicalEvidence: { title: string; date: string; detail: string }[];
  assessments: FieldAssessment[];
  currentStage: DevelopmentStage;
  nextTargets: string[];
  certificates: CertificateRecord[];
}

export interface UserAccount {
  id: string;
  identityCode: string;
  name: string;
  email: string;
  password: string;
  relationshipLabel: RelationshipLabel;
  entityIds: string[];
  permissions: Permission[];
  enrolledCourseIds: string[];
  completedLessonIds: string[];
  status: 'active'; // Single identity accounts are never deactivated for learners
  employmentNote: string;
  joinedAt: string;
  avatarUrl?: string;
  roleHistory: RoleHistoryEntry[];
  passport: IndividualPassport;
}

export interface PendingRequest {
  id: string;
  name: string;
  email: string;
  requestedEntityId: string;
  requestedRole: 'Student' | 'Employee' | 'Partner';
  motivation: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'declined';
}

export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  text: string;
  sentAt: string;
}

export interface ChatChannel {
  id: string;
  name: string;
  description: string;
  kind: 'Entity' | 'Course' | 'Mentorship' | 'Leadership';
  entityId: string | 'all';
  courseId?: string;
  requiredPermission?: Permission;
  messages: ChatMessage[];
}

export interface SiteContent {
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImageUrl: string;
  aboutHeading: string;
  aboutIntro: string;
  aboutMission: string;
  aboutVision: string;
  pillars: { title: string; description: string }[];
  contactEmail: string;
  contactPhone: string;
  contactLocation: string;
  officeHours: string;
  footerNote: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  action: string;
  targetName: string;
  details: string;
}

export interface EtonDatabase {
  siteContent: SiteContent;
  entities: Entity[];
  team: TeamMember[];
  courses: Course[];
  publications: Publication[];
  newsEvents: NewsEventItem[];
  users: UserAccount[];
  pendingRequests: PendingRequest[];
  channels: ChatChannel[];
  auditLog: AuditEntry[];
}
