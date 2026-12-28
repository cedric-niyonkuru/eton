-- =============================================================================
-- ETON Ecosystem Platform — Authentic Seed Data for Neon (PostgreSQL)
-- Run AFTER db/schema.sql
-- Safe to re-run (uses ON CONFLICT DO NOTHING)
-- Source: ETON ~ Website.pdf (etonafrica.org)
-- =============================================================================

INSERT INTO entities (id, name, short_name, legal_type, tagline, description, focus_areas, location, established)
VALUES
  (
    'eton-org',
    'ETON Organization',
    'ETON Organization',
    'Initiative',
    'Developing hearts, minds and the capacity to identify opportunities, solve problems and serve communities.',
    'To nurture people whose character, leadership and entrepreneurial thinking contribute to meaningful transformation.',
    ARRAY['Discipleship', 'Leadership', 'Entrepreneurship'],
    'Karengera Sector, Nyamasheke District, Western Province, Rwanda',
    'December 15, 2024'
  ),
  (
    'eton-enterprise',
    'ETON Social Enterprise Ltd',
    'Social Enterprise',
    'Registered Legal Entity (Ltd)',
    'Turning potential into practical economic opportunities.',
    'To strengthen the economic empowerment dimension of ETON''s entrepreneurship pillar by addressing challenges at their roots.',
    ARRAY['Entrepreneurship', 'Economic Empowerment', 'Sustainable Projects'],
    'Karengera Sector, Nyamasheke District, Western Province, Rwanda',
    'August 5, 2026'
  ),
  (
    'eton-united-fc',
    'ETON United FC',
    'ETON United FC',
    'Initiative',
    'Using sport as an environment for unity, discipline, relationships, visibility and wider community engagement.',
    'To create environments where people come together through football and other games, build relationships and spread the ETON vision.',
    ARRAY['Football & Games', 'Unity & Discipline', 'Community Engagement'],
    'Karengera Sector, Nyamasheke District, Western Province, Rwanda',
    'January 31, 2027'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO site_content (
  id, hero_kicker, hero_title, hero_subtitle, hero_primary_cta, hero_secondary_cta,
  about_heading, about_intro, about_mission, about_vision, pillars,
  contact_email, contact_phone, contact_location, office_hours, footer_note
) VALUES (
  1,
  'Karengera Sector, Nyamasheke District, Western Province, Rwanda',
  'Be Part of the Africa We Want.',
  'Your skills, ideas, time, knowledge and support can contribute to meaningful change.',
  'Become a Volunteer',
  'Explore Our Programs',
  'About Us',
  'ETON (Empowerment Transformational Outreach Network) is a faith-driven organization empowering communities through discipleship, leadership, and entrepreneurship. We exist to create a new generation of change-makers who live righteously, lead with love, and serve with purpose.',
  'Empower communities through the development of disciple-makers who embody the values and leadership principles of Jesus Christ, fostering transformation and creating a new creation that reflects God''s vision for the world.',
  'Cultivate a network of critical thinkers and problem-solvers dedicated to building relationships, promoting trust in Jesus, and actively engaging in His mission to transform lives and communities.',
  '[
    {"title":"Discipleship Values – Transforming Hearts","description":"Mentorship, Bible studies, and community fellowship that nurture Christ-like character and spiritual maturity."},
    {"title":"Leadership Principles – Inspiring Minds","description":"Training servant leaders who model integrity, wisdom, and vision while uniting others to solve problems."},
    {"title":"Entrepreneurship Skills – Empowering Hands","description":"Practical skills to create businesses, jobs, and sustainable community-based economic growth."}
  ]'::jsonb,
  'cedric@etonafrica.org',
  '+250 780 468 200',
  'Karengera Sector, Nyamasheke District, Western Province, Rwanda',
  'Monday – Friday (5 working days per week)',
  '© 2026 Empowerment Transformational Outreach Network (ETON)'
) ON CONFLICT (id) DO NOTHING;

-- Founder & CEO Single Identity (replace password immediately on deploy)
INSERT INTO users (id, identity_code, name, email, password_hash, relationship_label, employment_note, joined_at)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'ETON-ID-0001',
  'Niyonkuru Cedric',
  'niyonkuru044@gmail.com',
  crypt('CHANGE_ME_ON_DEPLOY', gen_salt('bf')),
  'Founder & CEO',
  'Founder & CEO across ETON Organization, ETON Social Enterprise Ltd, and ETON United FC.',
  '2025-01-01'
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
  'Karengera Sector, Nyamasheke District, Western Province, Rwanda',
  '',
  'Stage 1'
) ON CONFLICT DO NOTHING;

INSERT INTO chat_channels (id, name, description, kind, entity_id, required_permission)
VALUES
  ('ch-eton-org', 'ETON Organization', 'Dedicated communication channel for authorized ETON Organization members.', 'Entity', 'eton-org', NULL),
  ('ch-eton-enterprise', 'ETON Social Enterprise Ltd', 'Isolated operational channel for ETON Social Enterprise Ltd members and staff.', 'Entity', 'eton-enterprise', NULL),
  ('ch-eton-united-fc', 'ETON United FC', 'Dedicated team and community coordination channel for ETON United FC.', 'Entity', 'eton-united-fc', NULL),
  ('ch-leadership-staff', 'Mentorship & Leadership Desk', 'Private channel for authorized staff mentors, field verifiers, and Founder & CEO.', 'Leadership', NULL, 'mentor_staff')
ON CONFLICT (id) DO NOTHING;
