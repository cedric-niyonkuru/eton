-- =============================================================================
-- ETON Ecosystem Platform — Initial Seed Data for Neon (PostgreSQL)
-- Run AFTER db/schema.sql
-- Safe to re-run (uses ON CONFLICT DO NOTHING)
-- =============================================================================

INSERT INTO entities (id, name, short_name, legal_type, tagline, description, focus_areas, location, established)
VALUES
  (
    'eton-enterprise',
    'ETON Social Enterprise Ltd',
    'Social Enterprise',
    'Private Social Enterprise',
    'Sustainable commercial ventures built to solve everyday community needs.',
    'Operates revenue-generating agricultural, retail, and logistics enterprises that create dignified employment while funding long-term educational access.',
    ARRAY['Agribusiness Supply Chains', 'Cooperative Finance', 'Local Manufacturing'],
    'Kigali & Musanze',
    '2021'
  ),
  (
    'eton-org',
    'ETON Organization',
    'Organization',
    'Non-Profit Foundation',
    'Community leadership, mentorship programs, and verified field support.',
    'Coordinates civic fellowships, scholarship initiatives, youth mentorship cohorts, and physical field verification across districts.',
    ARRAY['Youth Fellowships', 'Community Resilience', 'Field Mentorship'],
    'Kigali & Huye',
    '2019'
  ),
  (
    'eton-academy',
    'ETON Academy',
    'Academy',
    'Practical Training Institute',
    'Structured competency courses for leaders, founders, and practitioners.',
    'Delivers modular blended courses in entrepreneurship, applied agriculture, project management, and ethical stewardship.',
    ARRAY['Entrepreneurship Labs', 'Digital Literacy', 'Applied Leadership'],
    'Kacyiru Campus',
    '2022'
  ),
  (
    'eton-ventures',
    'ETON Ventures Lab',
    'Ventures Lab',
    'Enterprise Incubation Unit',
    'Incubating mission-led initiatives from validated idea to sustainable operation.',
    'Pairs promising alumni and community builders with advisory networks, pilot capital, and operational governance reviews.',
    ARRAY['Pilot Incubation', 'Impact Governance', 'Partner Networks'],
    'Kigali Innovation Hub',
    '2024'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO site_content (
  id, hero_kicker, hero_title, hero_subtitle, hero_primary_cta, hero_secondary_cta,
  about_heading, about_intro, about_mission, about_vision, pillars,
  contact_email, contact_phone, contact_location, office_hours, footer_note
) VALUES (
  1,
  'Kigali, Rwanda · Integrated Institutional Ecosystem',
  'Building people, enterprises, and lasting community impact.',
  'One individual, one lifelong identity across independent ETON institutions. Learn practical skills, collaborate with mentors, and track real transformation — even as your role evolves from student to leader.',
  'Explore Courses',
  'Request Access',
  'An ecosystem structured for measurable transformation.',
  'ETON brings together social enterprise, community development, practical education, and venture stewardship under one connected platform while keeping each legal entity independent.',
  'Equip emerging leaders, practitioners, and entrepreneurs with structured learning, field-verified mentorship, and honest pathways from learning into leadership.',
  'A resilient network of African institutions where every person carries a single verified Development Passport across every stage of growth.',
  '[
    {"title":"01. Practical Learning & Certification","description":"Multi-format video, audio, reading, and field assignments tied to real competency milestones and verifiable digital certificates."},
    {"title":"02. One Lifelong Identity","description":"A student who becomes an employee — or later transitions to alumni — keeps the same account, learning records, and passport. Only active permissions change."},
    {"title":"03. Field-Verified Mentorship","description":"Staff conduct physical site visits, document observations, and guide learners into higher stages based on evidence rather than popularity metrics."},
    {"title":"04. Independent Institutional Governance","description":"Each affiliated entity manages its own users, programs, courses, chats, and reporting under strict permission separation."}
  ]'::jsonb,
  'secretariat@eton-ecosystem.rw',
  '+250 788 000 412',
  'KG 7 Ave, Kacyiru Innovation Quarter, Kigali',
  'Mon – Fri · 08:00 – 17:30 CAT',
  '© 2026 ETON Ecosystem Platform. Independent entities governed under unified digital identity.'
) ON CONFLICT (id) DO NOTHING;

-- Founder & CEO Single Identity (replace password immediately after deployment)
INSERT INTO users (id, identity_code, name, email, password_hash, relationship_label, employment_note, joined_at)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'ETON-ID-0001',
  'Emmanuel Rwemera',
  'founder@eton.rw',
  crypt('CHANGE_ME_ON_DEPLOY', gen_salt('bf')),
  'Founder & CEO',
  'Executive stewardship across all independent ETON entities.',
  '2019-03-01'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO user_entity_access (user_id, entity_id)
SELECT '00000000-0000-0000-0000-000000000001', id FROM entities
ON CONFLICT DO NOTHING;

INSERT INTO user_permissions (user_id, permission)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'learn'),
  ('00000000-0000-0000-0000-000000000001', 'chat'),
  ('00000000-0000-0000-0000-000000000001', 'publish_content'),
  ('00000000-0000-0000-0000-000000000001', 'mentor_staff'),
  ('00000000-0000-0000-0000-000000000001', 'field_verify'),
  ('00000000-0000-0000-0000-000000000001', 'manage_courses'),
  ('00000000-0000-0000-0000-000000000001', 'cms_edit'),
  ('00000000-0000-0000-0000-000000000001', 'founder_admin')
ON CONFLICT DO NOTHING;

INSERT INTO passport_profiles (user_id, passport_code, location, education, current_stage)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'ETON-PSP-0001',
  'Kigali, Rwanda',
  'MSc Sustainable Development & Enterprise Systems',
  'Stage 4 · Community Stewardship'
) ON CONFLICT DO NOTHING;

INSERT INTO chat_channels (id, name, description, kind, entity_id, required_permission)
VALUES
  ('ch-academy-commons', 'ETON Academy · Cohort Commons', 'Questions, study reflections, and peer support across authorized Academy learners.', 'Entity', 'eton-academy', NULL),
  ('ch-enterprise-ops', 'Social Enterprise · Field Operations', 'Isolated channel for ETON Social Enterprise staff and field coordinators.', 'Entity', 'eton-enterprise', NULL),
  ('ch-leadership-staff', 'Mentorship & Leadership Desk', 'Private channel for staff mentors, field verifiers, and Founder & CEO.', 'Leadership', NULL, 'mentor_staff')
ON CONFLICT (id) DO NOTHING;
