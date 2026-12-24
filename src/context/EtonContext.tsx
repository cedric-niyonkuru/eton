import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  ContactMessage,
  Course,
  CourseLesson,
  DevelopmentStage,
  Entity,
  EtonDatabase,
  FieldAssessment,
  Language,
  NewsEventItem,
  PendingRequest,
  Permission,
  Publication,
  RelationshipLabel,
  SiteContent,
  TeamMember,
  UserAccount,
} from '../types/eton';
import { INITIAL_SEED } from '../data/seed';
import { TRANSLATIONS } from '../data/translations';

const STORAGE_KEY = 'eton_ecosystem_db_v4';
const SESSION_KEY = 'eton_ecosystem_session_v1';
const LANG_KEY = 'eton_ecosystem_lang_v1';

export type PublicPage =
  | 'home'
  | 'about'
  | 'programs'
  | 'overview'
  | 'get-involved'
  | 'updates'
  | 'contact'
  | 'team'
  | 'courses'
  | 'resources';

export type WorkspaceTab =
  | 'overview'
  | 'courses'
  | 'library'
  | 'chats'
  | 'passport'
  | 'mentorship'
  | 'founder'
  | 'cms';

interface EtonContextValue {
  db: EtonDatabase;
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
  currentUser: UserAccount | null;
  viewMode: 'public' | 'portal';
  setViewMode: (mode: 'public' | 'portal') => void;
  publicPage: PublicPage;
  navigatePublic: (page: PublicPage, courseId?: string | null) => void;
  activeTab: WorkspaceTab;
  setActiveTab: (tab: WorkspaceTab) => void;
  activeEntityFilter: string;
  setActiveEntityFilter: (entityId: string) => void;
  selectedCourseId: string | null;
  setSelectedCourseId: (courseId: string | null) => void;
  authModalOpen: boolean;
  authModalMode: 'login' | 'signup';
  authModalReason: string | null;
  openAuthModal: (mode?: 'login' | 'signup', reason?: string, pendingCourseId?: string) => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  registerAccount: (input: {
    name: string;
    email: string;
    password: string;
    primaryEntityId?: string;
    goal?: string;
  }) => { ok: boolean; error?: string };
  loginAsUserId: (userId: string) => void;
  logout: () => void;
  requestCourseAccess: (courseId: string) => void;
  hasPermission: (permission: Permission, user?: UserAccount | null) => boolean;
  getEntityName: (entityId: string) => string;
  // Contact
  submitContactMessage: (input: { name: string; email: string; subject: string; message: string }) => void;
  // Learning & Publishing
  enrollInCourse: (courseId: string) => void;
  toggleLessonComplete: (courseId: string, lessonId: string) => void;
  addPublicationFeedback: (pubId: string, authorName: string, authorRole: string, text: string) => void;
  publishResource: (input: {
    title: string;
    entityId: string;
    format: Publication['format'];
    summary: string;
    body: string;
    readTime: string;
  }) => void;
  // Chats
  sendChatMessage: (channelId: string, text: string) => void;
  createChatChannel: (name: string, description: string, entityId: string, kind: 'Entity' | 'Course' | 'Mentorship' | 'Leadership') => void;
  // Account requests & Founder governance
  submitAccountRequest: (input: {
    name: string;
    email: string;
    requestedEntityId: string;
    requestedRole: PendingRequest['requestedRole'];
    motivation: string;
  }) => void;
  approveRequest: (reqId: string, entityIds: string[], permissions: Permission[], label: RelationshipLabel) => void;
  declineRequest: (reqId: string) => void;
  updateUserGovernance: (
    userId: string,
    updates: {
      relationshipLabel: RelationshipLabel;
      entityIds: string[];
      permissions: Permission[];
      employmentNote: string;
      stage?: DevelopmentStage;
      transitionNote: string;
    }
  ) => void;
  createDirectAccount: (input: {
    name: string;
    email: string;
    password: string;
    relationshipLabel: RelationshipLabel;
    entityIds: string[];
    permissions: Permission[];
    employmentNote: string;
  }) => { ok: boolean; error?: string };
  // Passport & Mentorship
  addPassportNote: (
    userId: string,
    kind: 'skill' | 'target' | 'evidence' | 'project',
    payload: { title: string; detail?: string; role?: string; entityId?: string }
  ) => void;
  addFieldAssessment: (
    targetUserId: string,
    assessment: Omit<FieldAssessment, 'id' | 'date' | 'staffName'>,
    newStage?: DevelopmentStage
  ) => void;
  // CMS actions
  updateSiteContent: (patch: Partial<SiteContent>) => void;
  saveEntity: (entity: Entity) => void;
  deleteEntity: (entityId: string) => void;
  saveTeamMember: (member: TeamMember) => void;
  deleteTeamMember: (memberId: string) => void;
  saveCourse: (course: Course) => void;
  deleteCourse: (courseId: string) => void;
  addCourseLesson: (courseId: string, lesson: Omit<CourseLesson, 'id'>) => void;
  deleteCourseLesson: (courseId: string, lessonId: string) => void;
  saveNewsEvent: (item: NewsEventItem) => void;
  deleteNewsEvent: (id: string) => void;
  resetDemoData: () => void;
}

const EtonContext = createContext<EtonContextValue | null>(null);

function loadDatabase(): EtonDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SEED;
    const parsed = JSON.parse(raw) as EtonDatabase;
    if (!parsed || !Array.isArray(parsed.users) || !parsed.siteContent) {
      return INITIAL_SEED;
    }
    return {
      ...INITIAL_SEED,
      ...parsed,
      contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : [],
    };
  } catch {
    return INITIAL_SEED;
  }
}

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export const EtonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<EtonDatabase>(loadDatabase);
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'rw' ? 'rw' : 'en';
    } catch {
      return 'en';
    }
  });
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  });

  const parsePath = useCallback((): { page: PublicPage; courseId: string | null } => {
    if (typeof window === 'undefined') return { page: 'home', courseId: null };
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    if (path === '/about') return { page: 'about', courseId: null };
    if (path === '/programs') return { page: 'programs', courseId: null };
    if (path === '/overview' || path === '/companies' || path === '/entities') return { page: 'overview', courseId: null };
    if (path === '/get-involved') return { page: 'get-involved', courseId: null };
    if (path === '/contact') return { page: 'contact', courseId: null };
    if (path === '/team') return { page: 'team', courseId: null };
    if (path === '/updates' || path === '/news') return { page: 'updates', courseId: null };
    if (path === '/resources' || path === '/library') return { page: 'resources', courseId: null };
    if (path === '/courses') return { page: 'courses', courseId: null };
    if (path.startsWith('/courses/')) {
      return { page: 'courses', courseId: decodeURIComponent(path.slice('/courses/'.length)) };
    }
    return { page: 'home', courseId: null };
  }, []);

  const [publicPage, setPublicPage] = useState<PublicPage>(() => parsePath().page);
  const [viewMode, setViewMode] = useState<'public' | 'portal'>('public');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [activeEntityFilter, setActiveEntityFilter] = useState<string>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(() => parsePath().courseId);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [authModalReason, setAuthModalReason] = useState<string | null>(null);
  const [pendingCourseId, setPendingCourseId] = useState<string | null>(null);

  const navigatePublic = useCallback((page: PublicPage, courseId?: string | null) => {
    setPublicPage(page);
    setViewMode('public');
    const targetPath =
      page === 'home'
        ? '/'
        : page === 'courses' && courseId
          ? `/courses/${encodeURIComponent(courseId)}`
          : `/${page}`;
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => {
      const next = parsePath();
      setPublicPage(next.page);
      setViewMode('public');
      if (next.courseId) setSelectedCourseId(next.courseId);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [parsePath]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors
    }
  }, [db]);

  useEffect(() => {
    try {
      if (currentUserId) localStorage.setItem(SESSION_KEY, currentUserId);
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
  }, [currentUserId]);

  const setLang = useCallback((l: Language) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      // Ignore
    }
  }, []);

  const t = useCallback(
    (key: string) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key,
    [lang]
  );

  const currentUser = db.users.find((u) => u.id === currentUserId) || null;

  const hasPermission = useCallback(
    (permission: Permission, user?: UserAccount | null) => {
      const target = user !== undefined ? user : currentUser;
      if (!target) return false;
      return target.permissions.includes(permission) || target.permissions.includes('founder_admin');
    },
    [currentUser]
  );

  const getEntityName = useCallback(
    (entityId: string) => {
      if (entityId === 'all') return 'All ETON Institutions';
      return db.entities.find((e) => e.id === entityId)?.name || entityId;
    },
    [db.entities]
  );

  const openAuthModal = useCallback(
    (mode: 'login' | 'signup' = 'login', reason?: string, courseId?: string) => {
      setAuthModalMode(mode);
      setAuthModalReason(reason || null);
      if (courseId) setPendingCourseId(courseId);
      setAuthModalOpen(true);
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalReason(null);
  }, []);

  const completeSignIn = useCallback(
    (user: UserAccount) => {
      setCurrentUserId(user.id);
      setAuthModalOpen(false);
      setAuthModalReason(null);
      setActiveEntityFilter('all');
      setViewMode('portal');
      if (pendingCourseId) {
        setSelectedCourseId(pendingCourseId);
        setActiveTab('courses');
        setPendingCourseId(null);
      } else {
        setActiveTab('overview');
      }
    },
    [pendingCourseId]
  );

  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const user = db.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        return { ok: false, error: 'No account found for that email. Switch to Create Account to get started.' };
      }
      if (user.password !== password.trim()) {
        return { ok: false, error: 'Incorrect password.' };
      }
      completeSignIn(user);
      return { ok: true };
    },
    [db.users, completeSignIn]
  );

  const registerAccount = useCallback(
    (input: {
      name: string;
      email: string;
      password: string;
      primaryEntityId?: string;
      goal?: string;
    }) => {
      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      const password = input.password.trim();
      if (!name || !email.includes('@') || password.length < 4) {
        return { ok: false, error: 'Enter your full name, a valid email, and a password (at least 4 characters).' };
      }
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An ETON account already exists for that email. Sign in instead so you keep one lifelong identity.' };
      }
      const entityId = input.primaryEntityId || db.entities[0]?.id || 'eton-org';
      const seq = String(db.users.length + 101).padStart(4, '0');
      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        identityCode: `ETON-ID-${seq}`,
        name,
        email,
        password,
        relationshipLabel: 'Student',
        entityIds: [entityId],
        permissions: ['learn', 'chat'],
        enrolledCourseIds: pendingCourseId ? [pendingCourseId] : [],
        completedLessonIds: [],
        status: 'active',
        employmentNote: input.goal?.trim() || 'Self-registered learner account across ETON Africa.',
        joinedAt: todayDate(),
        roleHistory: [
          {
            id: `rh-${Date.now()}`,
            date: todayDate(),
            label: 'Student',
            entityIds: [entityId],
            note: 'Created lifelong ETON learning identity.',
            changedBy: 'Self-Registration',
          },
        ],
        passport: {
          passportCode: `ETON-PSP-${seq}`,
          verifiedIdentity: true,
          location: 'Rwanda',
          phone: '',
          education: '',
          practicalSkills: [],
          trainingHistory: [],
          projects: [],
          leadershipRecord: [],
          practicalEvidence: [],
          assessments: [],
          currentStage: 'Stage 1',
          nextTargets: [],
          certificates: [],
        },
      };
      setDb((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        auditLog: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowStamp(),
            actorName: name,
            action: 'Created Account',
            targetName: name,
            details: `Self-registered lifelong identity ${newUser.identityCode}.`,
          },
          ...prev.auditLog,
        ],
      }));
      completeSignIn(newUser);
      return { ok: true };
    },
    [db.users, db.entities, pendingCourseId, completeSignIn]
  );

  const loginAsUserId = useCallback(
    (userId: string) => {
      const user = db.users.find((u) => u.id === userId);
      if (user) completeSignIn(user);
    },
    [db.users, completeSignIn]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    setViewMode('public');
    setSelectedCourseId(null);
    setActiveEntityFilter('all');
  }, []);

  const submitContactMessage = useCallback(
    (input: { name: string; email: string; subject: string; message: string }) => {
      const entry: ContactMessage = {
        id: `cmsg-${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim(),
        subject: input.subject.trim(),
        message: input.message.trim(),
        submittedAt: nowStamp(),
      };
      setDb((prev) => ({
        ...prev,
        contactMessages: [entry, ...prev.contactMessages],
      }));
    },
    []
  );

  const requestCourseAccess = useCallback(
    (courseId: string) => {
      const course = db.courses.find((c) => c.id === courseId);
      if (!course) return;
      if (currentUser) {
        setSelectedCourseId(courseId);
        setActiveTab('courses');
        setViewMode('portal');
        return;
      }
      openAuthModal(
        'login',
        `Sign in with your ETON identity to access "${course.title}" and track your progress.`,
        courseId
      );
    },
    [currentUser, db.courses, openAuthModal]
  );

  const enrollInCourse = useCallback(
    (courseId: string) => {
      if (!currentUser) return;
      setDb((prev) => {
        const user = prev.users.find((u) => u.id === currentUser.id);
        if (!user || user.enrolledCourseIds.includes(courseId)) return prev;
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === currentUser.id
              ? { ...u, enrolledCourseIds: [...u.enrolledCourseIds, courseId] }
              : u
          ),
          courses: prev.courses.map((c) =>
            c.id === courseId ? { ...c, enrollmentCount: c.enrollmentCount + 1 } : c
          ),
        };
      });
    },
    [currentUser]
  );

  const toggleLessonComplete = useCallback(
    (courseId: string, lessonId: string) => {
      if (!currentUser) return;
      setDb((prev) => {
        const user = prev.users.find((u) => u.id === currentUser.id);
        const course = prev.courses.find((c) => c.id === courseId);
        if (!user || !course) return prev;

        const alreadyDone = user.completedLessonIds.includes(lessonId);
        const nextCompleted = alreadyDone
          ? user.completedLessonIds.filter((id) => id !== lessonId)
          : [...user.completedLessonIds, lessonId];

        const allLessonsDone =
          course.lessons.length > 0 && course.lessons.every((l) => nextCompleted.includes(l.id));
        const hasCert = user.passport.certificates.some((c) => c.courseId === courseId);
        const nextCerts =
          allLessonsDone && !hasCert
            ? [
                ...user.passport.certificates,
                {
                  id: `cert-${Date.now()}`,
                  courseId,
                  courseTitle: course.certificateTitle || course.title,
                  entityId: course.entityId,
                  issuedAt: todayDate(),
                  credentialCode: `ETON-CERT-${todayDate().replace(/-/g, '').slice(2, 6)}-${String(
                    Math.floor(100 + Math.random() * 900)
                  )}`,
                },
              ]
            : user.passport.certificates;

        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === currentUser.id
              ? {
                  ...u,
                  enrolledCourseIds: u.enrolledCourseIds.includes(courseId)
                    ? u.enrolledCourseIds
                    : [...u.enrolledCourseIds, courseId],
                  completedLessonIds: nextCompleted,
                  passport: {
                    ...u.passport,
                    certificates: nextCerts,
                  },
                }
              : u
          ),
        };
      });
    },
    [currentUser]
  );

  const addPublicationFeedback = useCallback(
    (pubId: string, authorName: string, authorRole: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      setDb((prev) => ({
        ...prev,
        publications: prev.publications.map((pub) =>
          pub.id === pubId
            ? {
                ...pub,
                comments: [
                  ...pub.comments,
                  {
                    id: `cmt-${Date.now()}`,
                    authorName: authorName.trim() || 'External Reader',
                    authorRole,
                    text: clean,
                    createdAt: todayDate(),
                  },
                ],
              }
            : pub
        ),
      }));
    },
    []
  );

  const publishResource = useCallback(
    (input: {
      title: string;
      entityId: string;
      format: Publication['format'];
      summary: string;
      body: string;
      readTime: string;
    }) => {
      if (!currentUser || !hasPermission('publish_content')) return;
      const newPub: Publication = {
        id: `pub-${Date.now()}`,
        title: input.title.trim(),
        entityId: input.entityId,
        authorName: currentUser.name,
        authorRole: currentUser.relationshipLabel,
        format: input.format,
        summary: input.summary.trim(),
        body: input.body.trim(),
        publishedAt: todayDate(),
        readTime: input.readTime.trim() || '3 min read',
        comments: [],
      };
      setDb((prev) => ({
        ...prev,
        publications: [newPub, ...prev.publications],
        auditLog: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowStamp(),
            actorName: currentUser.name,
            action: 'Published Resource',
            targetName: newPub.title,
            details: `Published ${newPub.format} to public Resources.`,
          },
          ...prev.auditLog,
        ],
      }));
    },
    [currentUser, hasPermission]
  );

  const sendChatMessage = useCallback(
    (channelId: string, text: string) => {
      if (!currentUser || !text.trim()) return;
      setDb((prev) => ({
        ...prev,
        channels: prev.channels.map((ch) =>
          ch.id === channelId
            ? {
                ...ch,
                messages: [
                  ...ch.messages,
                  {
                    id: `msg-${Date.now()}`,
                    channelId,
                    senderId: currentUser.id,
                    senderName: currentUser.name,
                    senderRole: currentUser.relationshipLabel,
                    text: text.trim(),
                    sentAt: nowStamp(),
                  },
                ],
              }
            : ch
        ),
      }));
    },
    [currentUser]
  );

  const createChatChannel = useCallback(
    (name: string, description: string, entityId: string, kind: 'Entity' | 'Course' | 'Mentorship' | 'Leadership') => {
      if (!currentUser) return;
      const chId = `ch-${Date.now()}`;
      setDb((prev) => ({
        ...prev,
        channels: [
          ...prev.channels,
          {
            id: chId,
            name: name.trim(),
            description: description.trim(),
            kind,
            entityId,
            messages: [
              {
                id: `msg-${Date.now()}`,
                channelId: chId,
                senderId: currentUser.id,
                senderName: currentUser.name,
                senderRole: currentUser.relationshipLabel,
                text: `Channel created for ${entityId === 'all' ? 'authorized staff & mentors' : getEntityName(entityId)}.`,
                sentAt: nowStamp(),
              },
            ],
          },
        ],
      }));
    },
    [currentUser, getEntityName]
  );

  const submitAccountRequest = useCallback(
    (input: {
      name: string;
      email: string;
      requestedEntityId: string;
      requestedRole: PendingRequest['requestedRole'];
      motivation: string;
    }) => {
      const req: PendingRequest = {
        id: `req-${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        requestedEntityId: input.requestedEntityId,
        requestedRole: input.requestedRole,
        motivation: input.motivation.trim(),
        submittedAt: todayDate(),
        status: 'pending',
      };
      setDb((prev) => ({
        ...prev,
        pendingRequests: [req, ...prev.pendingRequests],
      }));
    },
    []
  );

  const approveRequest = useCallback(
    (reqId: string, entityIds: string[], permissions: Permission[], label: RelationshipLabel) => {
      if (!currentUser || !hasPermission('founder_admin')) return;
      setDb((prev) => {
        const req = prev.pendingRequests.find((r) => r.id === reqId);
        if (!req || req.status !== 'pending') return prev;
        const seq = String(prev.users.length + 101).padStart(4, '0');
        const newUser: UserAccount = {
          id: `usr-${Date.now()}`,
          identityCode: `ETON-ID-${seq}`,
          name: req.name,
          email: req.email,
          password: 'eton',
          relationshipLabel: label,
          entityIds: entityIds.length ? entityIds : [req.requestedEntityId],
          permissions: permissions.length ? permissions : ['learn', 'chat'],
          enrolledCourseIds: [],
          completedLessonIds: [],
          status: 'active',
          employmentNote: `Approved from access request (${req.requestedRole}). Temporary sign-in password: eton`,
          joinedAt: todayDate(),
          roleHistory: [
            {
              id: `rh-${Date.now()}`,
              date: todayDate(),
              label,
              entityIds: entityIds.length ? entityIds : [req.requestedEntityId],
              note: `Account approved by ${currentUser.name}.`,
              changedBy: currentUser.name,
            },
          ],
          passport: {
            passportCode: `ETON-PSP-${seq}`,
            verifiedIdentity: true,
            location: 'Rwanda',
            phone: '',
            education: '',
            practicalSkills: [],
            trainingHistory: [],
            projects: [],
            leadershipRecord: [],
            practicalEvidence: [],
            assessments: [],
            currentStage: 'Stage 1',
            nextTargets: [],
            certificates: [],
          },
        };
        return {
          ...prev,
          users: [...prev.users, newUser],
          pendingRequests: prev.pendingRequests.map((r) =>
            r.id === reqId ? { ...r, status: 'approved' } : r
          ),
          auditLog: [
            {
              id: `aud-${Date.now()}`,
              timestamp: nowStamp(),
              actorName: currentUser.name,
              action: 'Approved Account',
              targetName: newUser.name,
              details: `Issued lifelong ID ${newUser.identityCode} as ${label}.`,
            },
            ...prev.auditLog,
          ],
        };
      });
    },
    [currentUser, hasPermission]
  );

  const declineRequest = useCallback(
    (reqId: string) => {
      if (!currentUser || !hasPermission('founder_admin')) return;
      setDb((prev) => {
        const req = prev.pendingRequests.find((r) => r.id === reqId);
        return {
          ...prev,
          pendingRequests: prev.pendingRequests.map((r) =>
            r.id === reqId ? { ...r, status: 'declined' } : r
          ),
          auditLog: req
            ? [
                {
                  id: `aud-${Date.now()}`,
                  timestamp: nowStamp(),
                  actorName: currentUser.name,
                  action: 'Declined Request',
                  targetName: req.name,
                  details: 'Account request declined during review.',
                },
                ...prev.auditLog,
              ]
            : prev.auditLog,
        };
      });
    },
    [currentUser, hasPermission]
  );

  const updateUserGovernance = useCallback(
    (
      userId: string,
      updates: {
        relationshipLabel: RelationshipLabel;
        entityIds: string[];
        permissions: Permission[];
        employmentNote: string;
        stage?: DevelopmentStage;
        transitionNote: string;
      }
    ) => {
      if (!currentUser || !hasPermission('founder_admin')) return;
      setDb((prev) => {
        const target = prev.users.find((u) => u.id === userId);
        if (!target) return prev;
        const finalPermissions = Array.from(new Set<Permission>(['learn', ...updates.permissions]));
        const nextHistory = [
          ...target.roleHistory,
          {
            id: `rh-${Date.now()}`,
            date: todayDate(),
            label: updates.relationshipLabel,
            entityIds: updates.entityIds,
            note: updates.transitionNote.trim() || `Permissions updated by ${currentUser.name}.`,
            changedBy: currentUser.name,
          },
        ];
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === userId
              ? {
                  ...u,
                  relationshipLabel: updates.relationshipLabel,
                  entityIds: updates.entityIds,
                  permissions: finalPermissions,
                  employmentNote: updates.employmentNote,
                  roleHistory: nextHistory,
                  passport: {
                    ...u.passport,
                    currentStage: updates.stage || u.passport.currentStage,
                  },
                }
              : u
          ),
          auditLog: [
            {
              id: `aud-${Date.now()}`,
              timestamp: nowStamp(),
              actorName: currentUser.name,
              action: 'Updated Permissions',
              targetName: target.name,
              details: `${target.relationshipLabel} → ${updates.relationshipLabel}. ${updates.transitionNote || 'Account remained active for learning.'}`,
            },
            ...prev.auditLog,
          ],
        };
      });
    },
    [currentUser, hasPermission]
  );

  const createDirectAccount = useCallback(
    (input: {
      name: string;
      email: string;
      password: string;
      relationshipLabel: RelationshipLabel;
      entityIds: string[];
      permissions: Permission[];
      employmentNote: string;
    }) => {
      if (!currentUser || !hasPermission('founder_admin')) {
        return { ok: false, error: 'Founder permission required.' };
      }
      const normEmail = input.email.trim().toLowerCase();
      if (db.users.some((u) => u.email.toLowerCase() === normEmail)) {
        return { ok: false, error: 'An identity with that email already exists. Edit its permissions instead of creating a duplicate.' };
      }
      const fallbackEntity = db.entities[0]?.id || 'eton-org';
      const seq = String(db.users.length + 101).padStart(4, '0');
      const newUser: UserAccount = {
        id: `usr-${Date.now()}`,
        identityCode: `ETON-ID-${seq}`,
        name: input.name.trim(),
        email: normEmail,
        password: input.password.trim() || 'eton',
        relationshipLabel: input.relationshipLabel,
        entityIds: input.entityIds.length ? input.entityIds : [fallbackEntity],
        permissions: Array.from(new Set<Permission>(['learn', ...input.permissions])),
        enrolledCourseIds: [],
        completedLessonIds: [],
        status: 'active',
        employmentNote: input.employmentNote.trim() || 'Created directly by Founder & CEO.',
        joinedAt: todayDate(),
        roleHistory: [
          {
            id: `rh-${Date.now()}`,
            date: todayDate(),
            label: input.relationshipLabel,
            entityIds: input.entityIds.length ? input.entityIds : [fallbackEntity],
            note: 'Single lifelong identity issued directly by Founder & CEO.',
            changedBy: currentUser.name,
          },
        ],
        passport: {
          passportCode: `ETON-PSP-${seq}`,
          verifiedIdentity: true,
          location: 'Rwanda',
          phone: '',
          education: '',
          practicalSkills: [],
          trainingHistory: [],
          projects: [],
          leadershipRecord: [],
          practicalEvidence: [],
          assessments: [],
          currentStage: 'Stage 1',
          nextTargets: [],
          certificates: [],
        },
      };
      setDb((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        auditLog: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowStamp(),
            actorName: currentUser.name,
            action: 'Created Identity',
            targetName: newUser.name,
            details: `Issued ${newUser.identityCode} (${newUser.relationshipLabel}).`,
          },
          ...prev.auditLog,
        ],
      }));
      return { ok: true };
    },
    [currentUser, hasPermission, db.users, db.entities]
  );

  const addPassportNote = useCallback(
    (
      userId: string,
      kind: 'skill' | 'target' | 'evidence' | 'project',
      payload: { title: string; detail?: string; role?: string; entityId?: string }
    ) => {
      const clean = payload.title.trim();
      if (!clean) return;
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== userId) return u;
          const p = { ...u.passport };
          if (kind === 'skill') {
            if (!p.practicalSkills.includes(clean)) p.practicalSkills = [...p.practicalSkills, clean];
          } else if (kind === 'target') {
            p.nextTargets = [...p.nextTargets, clean];
          } else if (kind === 'evidence') {
            p.practicalEvidence = [
              { title: clean, date: todayDate(), detail: payload.detail?.trim() || 'Recorded by member.' },
              ...p.practicalEvidence,
            ];
          } else if (kind === 'project') {
            p.projects = [
              {
                id: `pj-${Date.now()}`,
                title: clean,
                role: payload.role?.trim() || 'Contributor',
                entityId: payload.entityId || u.entityIds[0] || 'eton-org',
                status: 'Active',
                outcome: payload.detail?.trim() || 'In active implementation.',
              },
              ...p.projects,
            ];
          }
          return { ...u, passport: p };
        }),
      }));
    },
    []
  );

  const addFieldAssessment = useCallback(
    (
      targetUserId: string,
      assessment: Omit<FieldAssessment, 'id' | 'date' | 'staffName'>,
      newStage?: DevelopmentStage
    ) => {
      if (!currentUser || (!hasPermission('mentor_staff') && !hasPermission('field_verify'))) return;
      setDb((prev) => {
        const target = prev.users.find((u) => u.id === targetUserId);
        if (!target) return prev;
        const entry: FieldAssessment = {
          ...assessment,
          id: `as-${Date.now()}`,
          date: todayDate(),
          staffName: currentUser.name,
        };
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === targetUserId
              ? {
                  ...u,
                  passport: {
                    ...u.passport,
                    assessments: [entry, ...u.passport.assessments],
                    currentStage: newStage || u.passport.currentStage,
                  },
                }
              : u
          ),
          auditLog: [
            {
              id: `aud-${Date.now()}`,
              timestamp: nowStamp(),
              actorName: currentUser.name,
              action: `Recorded ${assessment.type}`,
              targetName: target.name,
              details: newStage ? `Updated development stage to ${newStage}.` : assessment.observation,
            },
            ...prev.auditLog,
          ],
        };
      });
    },
    [currentUser, hasPermission]
  );

  const updateSiteContent = useCallback((patch: Partial<SiteContent>) => {
    setDb((prev) => ({
      ...prev,
      siteContent: { ...prev.siteContent, ...patch },
    }));
  }, []);

  const saveEntity = useCallback((entity: Entity) => {
    setDb((prev) => {
      const exists = prev.entities.some((e) => e.id === entity.id);
      return {
        ...prev,
        entities: exists
          ? prev.entities.map((e) => (e.id === entity.id ? entity : e))
          : [...prev.entities, entity],
      };
    });
  }, []);

  const deleteEntity = useCallback((entityId: string) => {
    setDb((prev) => ({
      ...prev,
      entities: prev.entities.filter((e) => e.id !== entityId),
    }));
  }, []);

  const saveTeamMember = useCallback((member: TeamMember) => {
    setDb((prev) => {
      const exists = prev.team.some((m) => m.id === member.id);
      return {
        ...prev,
        team: exists
          ? prev.team.map((m) => (m.id === member.id ? member : m))
          : [...prev.team, member],
      };
    });
  }, []);

  const deleteTeamMember = useCallback((memberId: string) => {
    setDb((prev) => ({
      ...prev,
      team: prev.team.filter((m) => m.id !== memberId),
    }));
  }, []);

  const saveCourse = useCallback((course: Course) => {
    setDb((prev) => {
      const exists = prev.courses.some((c) => c.id === course.id);
      return {
        ...prev,
        courses: exists
          ? prev.courses.map((c) => (c.id === course.id ? course : c))
          : [course, ...prev.courses],
      };
    });
  }, []);

  const deleteCourse = useCallback((courseId: string) => {
    setDb((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
    }));
  }, []);

  const addCourseLesson = useCallback((courseId: string, lesson: Omit<CourseLesson, 'id'>) => {
    setDb((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId
          ? {
              ...c,
              lessons: [...c.lessons, { ...lesson, id: `les-${Date.now()}` }],
            }
          : c
      ),
    }));
  }, []);

  const deleteCourseLesson = useCallback((courseId: string, lessonId: string) => {
    setDb((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId
          ? { ...c, lessons: c.lessons.filter((l) => l.id !== lessonId) }
          : c
      ),
    }));
  }, []);

  const saveNewsEvent = useCallback((item: NewsEventItem) => {
    setDb((prev) => {
      const exists = prev.newsEvents.some((n) => n.id === item.id);
      return {
        ...prev,
        newsEvents: exists
          ? prev.newsEvents.map((n) => (n.id === item.id ? item : n))
          : [item, ...prev.newsEvents],
      };
    });
  }, []);

  const deleteNewsEvent = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      newsEvents: prev.newsEvents.filter((n) => n.id !== id),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setDb(INITIAL_SEED);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED));
    } catch {
      // Ignore
    }
  }, []);

  return (
    <EtonContext.Provider
      value={{
        db,
        lang,
        setLang,
        t,
        currentUser,
        viewMode,
        setViewMode,
        publicPage,
        navigatePublic,
        activeTab,
        setActiveTab,
        activeEntityFilter,
        setActiveEntityFilter,
        selectedCourseId,
        setSelectedCourseId,
        authModalOpen,
        authModalMode,
        authModalReason,
        openAuthModal,
        closeAuthModal,
        login,
        registerAccount,
        loginAsUserId,
        logout,
        requestCourseAccess,
        hasPermission,
        getEntityName,
        submitContactMessage,
        enrollInCourse,
        toggleLessonComplete,
        addPublicationFeedback,
        publishResource,
        sendChatMessage,
        createChatChannel,
        submitAccountRequest,
        approveRequest,
        declineRequest,
        updateUserGovernance,
        createDirectAccount,
        addPassportNote,
        addFieldAssessment,
        updateSiteContent,
        saveEntity,
        deleteEntity,
        saveTeamMember,
        deleteTeamMember,
        saveCourse,
        deleteCourse,
        addCourseLesson,
        deleteCourseLesson,
        saveNewsEvent,
        deleteNewsEvent,
        resetDemoData,
      }}
    >
      {children}
    </EtonContext.Provider>
  );
};

export function useEton() {
  const ctx = useContext(EtonContext);
  if (!ctx) throw new Error('useEton must be used inside EtonProvider');
  return ctx;
}
