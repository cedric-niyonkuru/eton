-- =============================================================================
-- ETON Ecosystem Platform — Neon (PostgreSQL) Schema
-- Run this file once in the Neon SQL Editor (or via psql $DATABASE_URL -f db/schema.sql)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Public Website CMS (single active record id = 1)
CREATE TABLE IF NOT EXISTS site_content (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  hero_kicker TEXT NOT NULL,
  hero_title TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  hero_primary_cta TEXT NOT NULL,
  hero_secondary_cta TEXT NOT NULL,
  hero_image_url TEXT,
  about_heading TEXT NOT NULL,
  about_intro TEXT NOT NULL,
  about_mission TEXT NOT NULL,
  about_vision TEXT NOT NULL,
  pillars JSONB NOT NULL DEFAULT '[]'::jsonb,
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_location TEXT NOT NULL,
  office_hours TEXT NOT NULL,
  footer_note TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Independent Legal Entities / Affiliated Companies
CREATE TABLE IF NOT EXISTS entities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  legal_type TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  focus_areas TEXT[] NOT NULL DEFAULT '{}',
  location TEXT NOT NULL,
  established TEXT NOT NULL,
  visible_publicly BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Leadership & Team Directory (image_url points to Cloudflare R2 public URL)
CREATE TABLE IF NOT EXISTS team_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE RESTRICT,
  bio TEXT NOT NULL,
  image_url TEXT,
  initials TEXT NOT NULL,
  email TEXT NOT NULL,
  visible_publicly BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Courses & Modules (image_url points to Cloudflare R2 public URL)
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE RESTRICT,
  category TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('Foundation', 'Intermediate', 'Advanced')),
  duration TEXT NOT NULL,
  instructor TEXT NOT NULL,
  description TEXT NOT NULL,
  outcomes TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT,
  publicly_listed BOOLEAN NOT NULL DEFAULT true,
  certificate_title TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS course_lessons (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('Video', 'Audio', 'Reading', 'Practical')),
  duration TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  media_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 5. Single Lifelong Identity Accounts
-- Notice: status stays 'active' across role transitions so former employees retain learning access.
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identity_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  relationship_label TEXT NOT NULL CHECK (
    relationship_label IN (
      'Founder & CEO',
      'Employee',
      'Former Employee · Active Learner',
      'Student',
      'Mentor',
      'Partner'
    )
  ),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status = 'active'),
  employment_note TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  joined_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Strict entity separation: users only access explicitly granted entities
CREATE TABLE IF NOT EXISTS user_entity_access (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, entity_id)
);

-- Granular permissions editable by Founder & CEO
CREATE TABLE IF NOT EXISTS user_permissions (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  permission TEXT NOT NULL CHECK (
    permission IN (
      'learn',
      'chat',
      'publish_content',
      'mentor_staff',
      'field_verify',
      'manage_courses',
      'cms_edit',
      'founder_admin'
    )
  ),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, permission)
);

-- Permanent record of Student -> Employee -> Former Employee · Active Learner transitions
CREATE TABLE IF NOT EXISTS user_role_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  entity_ids TEXT[] NOT NULL DEFAULT '{}',
  note TEXT NOT NULL,
  changed_by TEXT NOT NULL,
  changed_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Enrollments, Module Progress & Certificates
CREATE TABLE IF NOT EXISTS enrollments (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS lesson_completions (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES course_lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE RESTRICT,
  course_title TEXT NOT NULL,
  credential_code TEXT UNIQUE NOT NULL,
  issued_at DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 7. Individual Development Passport (10-section record)
CREATE TABLE IF NOT EXISTS passport_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  passport_code TEXT UNIQUE NOT NULL,
  verified_identity BOOLEAN NOT NULL DEFAULT true,
  location TEXT NOT NULL DEFAULT 'Rwanda',
  phone TEXT NOT NULL DEFAULT '',
  education TEXT NOT NULL DEFAULT '',
  practical_skills TEXT[] NOT NULL DEFAULT '{}',
  leadership_record TEXT[] NOT NULL DEFAULT '{}',
  current_stage TEXT NOT NULL DEFAULT 'Stage 1 · Foundation',
  next_targets TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS passport_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Completed')),
  outcome TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS passport_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  detail TEXT NOT NULL,
  media_url TEXT,
  recorded_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS field_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE RESTRICT,
  staff_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Field Visit', 'Progress Review', 'Practical Verification')),
  observation TEXT NOT NULL,
  recommendation TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT true,
  assessed_at DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 8. Public Educational Publications & Feedback (no external publishing)
CREATE TABLE IF NOT EXISTS publications (
  id TEXT PRIMARY KEY,
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE RESTRICT,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL,
  title TEXT NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('Video', 'Audio', 'Article', 'Visual Guide')),
  summary TEXT NOT NULL,
  body TEXT NOT NULL,
  read_time TEXT NOT NULL,
  image_url TEXT,
  published_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS publication_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  publication_id TEXT NOT NULL REFERENCES publications(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. News, Events & Institutional Calendar
CREATE TABLE IF NOT EXISTS news_events (
  id TEXT PRIMARY KEY,
  entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('News', 'Event', 'Update')),
  event_date DATE NOT NULL,
  location TEXT NOT NULL,
  summary TEXT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Founder & CEO Pending Account Requests
CREATE TABLE IF NOT EXISTS pending_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  requested_entity_id TEXT NOT NULL REFERENCES entities(id) ON DELETE RESTRICT,
  requested_role TEXT NOT NULL CHECK (requested_role IN ('Student', 'Employee', 'Partner')),
  motivation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
  submitted_at DATE NOT NULL DEFAULT CURRENT_DATE,
  reviewed_at TIMESTAMPTZ
);

-- 11. Real-Time Entity-Isolated Chats
CREATE TABLE IF NOT EXISTS chat_channels (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('Entity', 'Course', 'Mentorship', 'Leadership')),
  entity_id TEXT, -- NULL means staff/leadership across entities
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
  required_permission TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id TEXT NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  sender_name TEXT NOT NULL,
  sender_role TEXT NOT NULL,
  body TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. Cloudflare R2 Media Registry
CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  object_key TEXT UNIQUE NOT NULL,
  public_url TEXT NOT NULL,
  content_type TEXT NOT NULL,
  byte_size BIGINT,
  purpose TEXT NOT NULL DEFAULT 'cms',
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 13. Governance Audit Log
CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  target_name TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Helpful Indexes
CREATE INDEX IF NOT EXISTS idx_courses_entity ON courses(entity_id);
CREATE INDEX IF NOT EXISTS idx_lessons_course ON course_lessons(course_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_chat_messages_channel ON chat_messages(channel_id, sent_at DESC);
CREATE INDEX IF NOT EXISTS idx_pending_requests_status ON pending_requests(status, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_role_history_user ON user_role_history(user_id, changed_at DESC);
CREATE INDEX IF NOT EXISTS idx_assessments_user ON field_assessments(user_id, assessed_at DESC);
