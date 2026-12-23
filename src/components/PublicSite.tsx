import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Lock, Menu, X, CheckCircle2 } from 'lucide-react';
import { useEton } from '../context/EtonContext';
import { PHILOSOPHY_PRINCIPLES } from '../data/translations';
import { ResilientImage } from './ResilientImage';
import { PendingRequest } from '../types/eton';

export const PublicSite: React.FC = () => {
  const {
    db,
    lang,
    setLang,
    t,
    currentUser,
    setViewMode,
    openAuthModal,
    requestCourseAccess,
    getEntityName,
    addPublicationFeedback,
    submitAccountRequest,
  } = useEton();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [expandedPubId, setExpandedPubId] = useState<string | null>(null);
  const [feedbackDraft, setFeedbackDraft] = useState<{ name: string; text: string }>({ name: '', text: '' });
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Public contact / access request form
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactEntity, setContactEntity] = useState(db.entities[0]?.id || 'eton-academy');
  const [contactRole, setContactRole] = useState<PendingRequest['requestedRole']>('Student');
  const [contactNote, setContactNote] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const visibleEntities = db.entities.filter((e) => e.visiblePublicly);
  const visibleTeam = db.team.filter((m) => m.visiblePublicly);
  const visibleCourses = db.courses.filter((c) => c.publiclyListed);
  const filteredCourses =
    courseFilter === 'all' ? visibleCourses : visibleCourses.filter((c) => c.entityId === courseFilter);
  const visibleNews = db.newsEvents.filter((n) => n.published);

  const handleFeedbackSubmit = (pubId: string) => {
    if (!feedbackDraft.text.trim()) return;
    addPublicationFeedback(
      pubId,
      currentUser ? currentUser.name : feedbackDraft.name.trim() || 'External Visitor',
      currentUser ? currentUser.relationshipLabel : 'External Reader',
      feedbackDraft.text
    );
    setFeedbackDraft({ name: '', text: '' });
    setFeedbackMessage('Your feedback has been posted.');
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    if (!contactName.trim() || !contactEmail.includes('@') || !contactNote.trim()) {
      setContactError('Please enter your name, a valid email address, and a brief message.');
      return;
    }
    submitAccountRequest({
      name: contactName,
      email: contactEmail,
      requestedEntityId: contactEntity,
      requestedRole: contactRole,
      motivation: contactNote,
    });
    setContactSuccess(true);
    setContactName('');
    setContactEmail('');
    setContactNote('');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#18221E] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E3DFD6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-xl font-semibold tracking-tight text-[#143227] whitespace-nowrap shrink-0"
          >
            {t('brand')}
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525E58]" aria-label="Primary">
            <a href="#about" className="hover:text-[#143227] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              {t('navAbout')}
            </a>
            <a href="#companies" className="hover:text-[#143227] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              {t('navCompanies')}
            </a>
            <a href="#team" className="hover:text-[#143227] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              {t('navTeam')}
            </a>
            <a href="#courses" className="hover:text-[#143227] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              {t('navCourses')}
            </a>
            <a href="#updates" className="hover:text-[#143227] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0">
              {t('navUpdates')}
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={() => setViewMode('portal')}
                className="px-4 py-2 text-sm font-medium text-white bg-[#143227] hover:bg-[#0E251D] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {t('openPortal')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-4 py-2 text-sm font-medium text-white bg-[#143227] hover:bg-[#0E251D] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {t('signIn')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-md text-[#18221E] hover:bg-[#EFECE5]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#E3DFD6] bg-white px-5 py-4 flex flex-col gap-3 text-sm font-medium text-[#18221E]">
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">{t('navAbout')}</a>
            <a href="#companies" onClick={() => setMobileMenuOpen(false)} className="py-1.5">{t('navCompanies')}</a>
            <a href="#team" onClick={() => setMobileMenuOpen(false)} className="py-1.5">{t('navTeam')}</a>
            <a href="#courses" onClick={() => setMobileMenuOpen(false)} className="py-1.5">{t('navCourses')}</a>
            <a href="#updates" onClick={() => setMobileMenuOpen(false)} className="py-1.5">{t('navUpdates')}</a>
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-14 lg:pt-8 lg:pb-20">
          {/* Operational & Language Utility Strip (kept outside Top Bar) */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E3DFD6] text-xs text-[#525E58]">
            <span>{db.siteContent.heroKicker}</span>
            <div className="flex items-center gap-3">
              <span className="text-[#6C7771]">{t('languageLabel')}:</span>
              <div className="inline-flex items-center gap-1 p-0.5 bg-[#EFECE5] rounded">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    lang === 'en' ? 'bg-white text-[#143227] shadow-xs' : 'text-[#525E58] hover:text-[#18221E]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('rw')}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    lang === 'rw' ? 'bg-white text-[#143227] shadow-xs' : 'text-[#525E58] hover:text-[#18221E]'
                  }`}
                >
                  Kinyarwanda
                </button>
              </div>
            </div>
          </div>

          {/* 2-Column Editorial Hero */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-1">
              <div>
                <h1 className="font-display text-[clamp(2.25rem,3.8vw,3.5rem)] font-medium leading-[1.1] tracking-tight text-[#143227] text-balance">
                  {db.siteContent.heroTitle}
                </h1>
                <p className="mt-6 text-base leading-[1.7] text-[#525E58] max-w-[56ch]">
                  {db.siteContent.heroSubtitle}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href="#courses"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{db.siteContent.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => openAuthModal('request')}
                  className="text-sm font-medium text-[#143227] underline underline-offset-4 decoration-[#CDC7BA] hover:decoration-[#143227] transition-colors whitespace-nowrap shrink-0"
                >
                  {db.siteContent.heroSecondaryCta}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-lg border border-[#E3DFD6] aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[420px]">
                <ResilientImage
                  src={db.siteContent.heroImageUrl}
                  alt="ETON Ecosystem campus courtyard in Kigali"
                  fallbackTitle="ETON Ecosystem Campus"
                  fallbackSubtitle="Kigali, Rwanda"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Grounded Institutional Strip below Hero */}
          <div className="mt-10 pt-7 border-t border-[#E3DFD6] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono text-2xl font-medium text-[#143227] tabular-nums">{visibleEntities.length}</p>
              <p className="mt-1 text-sm text-[#525E58]">Independent affiliated entities</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#143227] tabular-nums">{visibleCourses.length}</p>
              <p className="mt-1 text-sm text-[#525E58]">Structured competency courses</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#143227] tabular-nums">{db.users.length}</p>
              <p className="mt-1 text-sm text-[#525E58]">Active lifelong member identities</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#143227] tabular-nums">EN / RW</p>
              <p className="mt-1 text-sm text-[#525E58]">Bilingual low-bandwidth access</p>
            </div>
          </div>
        </section>

        {/* Who We Are & What We Do */}
        <section id="about" className="bg-white border-y border-[#E3DFD6] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#8E6126] mb-3">{t('whoWeAre')}</p>
                <h2 className="font-display text-3xl lg:text-4xl font-medium tracking-tight text-[#143227] leading-[1.15] text-balance">
                  {db.siteContent.aboutHeading}
                </h2>
                <p className="mt-5 text-[15px] leading-[1.7] text-[#525E58]">
                  {db.siteContent.aboutIntro}
                </p>

                <dl className="mt-8 divide-y divide-[#E3DFD6] border-t border-[#E3DFD6]">
                  <div className="py-4">
                    <dt className="text-xs font-medium text-[#6C7771]">Mission</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#18221E]">{db.siteContent.aboutMission}</dd>
                  </div>
                  <div className="py-4">
                    <dt className="text-xs font-medium text-[#6C7771]">Vision</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#18221E]">{db.siteContent.aboutVision}</dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#8E6126] mb-5">{t('whatWeDo')}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 border-t border-[#E3DFD6] pt-6">
                    {db.siteContent.pillars.map((pillar, i) => (
                      <div key={i} className="space-y-2">
                        <h3 className="font-display text-lg font-medium text-[#143227]">
                          {pillar.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#525E58]">
                          {pillar.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Design Philosophy Priority Table */}
                <div className="mt-12 pt-8 border-t border-[#E3DFD6]">
                  <p className="text-xs font-medium text-[#6C7771] mb-4">{t('philosophyTitle')}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y divide-[#E3DFD6] border-t border-[#E3DFD6]">
                    {PHILOSOPHY_PRINCIPLES.map((item) => (
                      <div key={item.num} className="py-3 flex items-baseline gap-3">
                        <span className="font-mono text-xs text-[#8E6126] tabular-nums shrink-0">{item.num}</span>
                        <span className="text-sm text-[#18221E]">{lang === 'rw' ? item.rw : item.en}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Affiliated Companies / Independent Entities */}
        <section id="companies" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-[#8E6126] mb-3">{t('ourCompanies')}</p>
            <h2 className="font-display text-3xl lg:text-4xl font-medium tracking-tight text-[#143227] leading-[1.15] text-balance">
              One platform, independent institutional environments.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#525E58]">
              Each legal entity manages its own authorized members, programs, courses, chats, and reporting. Individuals keep one primary identity across every institution they participate in.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleEntities.map((entity) => {
              const entityCourseCount = visibleCourses.filter((c) => c.entityId === entity.id).length;
              return (
                <article
                  key={entity.id}
                  className="bg-white border border-[#E3DFD6] rounded-lg p-7 flex flex-col justify-between transition-colors hover:border-[#CDC7BA]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C7771]">
                      <span>{entity.legalType}</span>
                      <span aria-hidden="true">·</span>
                      <span>Est. {entity.established}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entity.location}</span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-medium text-[#143227]">
                      {entity.name}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-[#18221E] leading-relaxed">
                      {entity.tagline}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#525E58]">
                      {entity.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#E3DFD6] flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-[#525E58]">
                      {entity.focusAreas.join(' · ')}
                    </p>
                    <a
                      href="#courses"
                      onClick={() => setCourseFilter(entity.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#143227] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      <span>{entityCourseCount} {entityCourseCount === 1 ? 'course' : 'courses'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Public Courses (Gated on Click -> Login Required) */}
        <section id="courses" className="bg-[#F2F0EA] border-y border-[#E3DFD6] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#8E6126] mb-3">{t('publicCourses')}</p>
                <h2 className="font-display text-3xl lg:text-4xl font-medium tracking-tight text-[#143227] leading-[1.15] text-balance">
                  Courses built around practical evidence and mentorship.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#525E58]">
                  {t('publicCoursesSubtitle')}
                </p>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E7E3DA] rounded-md self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => setCourseFilter('all')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                    courseFilter === 'all' ? 'bg-white text-[#143227] shadow-xs' : 'text-[#525E58] hover:text-[#18221E]'
                  }`}
                >
                  All Entities
                </button>
                {visibleEntities.map((ent) => (
                  <button
                    key={ent.id}
                    type="button"
                    onClick={() => setCourseFilter(ent.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                      courseFilter === ent.id ? 'bg-white text-[#143227] shadow-xs' : 'text-[#525E58] hover:text-[#18221E]'
                    }`}
                  >
                    {ent.shortName}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => {
                const isEnrolled = currentUser?.enrolledCourseIds.includes(course.id);
                return (
                  <article
                    key={course.id}
                    onClick={() => requestCourseAccess(course.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        requestCourseAccess(course.id);
                      }
                    }}
                    className="group bg-white border border-[#E3DFD6] rounded-lg overflow-hidden flex flex-col cursor-pointer transition-colors hover:border-[#143227]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#143227]"
                  >
                    <div className="aspect-[4/3] overflow-hidden border-b border-[#E3DFD6]">
                      <ResilientImage
                        src={course.imageUrl}
                        alt={course.title}
                        fallbackTitle={course.category}
                        fallbackSubtitle={getEntityName(course.entityId)}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-[#6C7771]">
                          {getEntityName(course.entityId)} · {course.level} · {course.duration}
                        </p>
                        <h3 className="mt-2 font-display text-xl font-medium text-[#143227] group-hover:underline underline-offset-4 decoration-[#CDC7BA]">
                          {course.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#525E58]">
                          {course.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#E3DFD6] flex items-center justify-between gap-3">
                        <span className="text-xs text-[#6C7771] tabular-nums">
                          {course.lessons.length} modules · {course.enrollmentCount} learners
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#143227] whitespace-nowrap shrink-0">
                          {!currentUser && <Lock className="w-3.5 h-3.5 text-[#8E6126]" />}
                          <span>
                            {currentUser
                              ? isEnrolled
                                ? 'Continue'
                                : t('openCourse')
                              : t('signInToEnroll')}
                          </span>
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Leadership & Team */}
        <section id="team" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-[#8E6126] mb-3">{t('leadershipTeam')}</p>
            <h2 className="font-display text-3xl lg:text-4xl font-medium tracking-tight text-[#143227] leading-[1.15]">
              Stewards across every entity.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleTeam.map((member) => (
              <article key={member.id} className="flex flex-col">
                <div className="aspect-[3/4] rounded-lg overflow-hidden border border-[#E3DFD6] bg-[#EBE8E0]">
                  <ResilientImage
                    src={member.imageUrl}
                    alt={member.name}
                    initials={member.initials}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="pt-4">
                  <p className="text-xs text-[#6C7771]">{getEntityName(member.entityId)}</p>
                  <h3 className="mt-1 font-display text-xl font-medium text-[#143227]">
                    {member.name}
                  </h3>
                  <p className="text-sm font-medium text-[#18221E]">{member.role}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#525E58]">{member.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Public Learning Resources (Read + Feedback Only for External) + News/Events */}
        <section id="updates" className="bg-white border-y border-[#E3DFD6] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Public Educational Publications */}
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#8E6126] mb-3">{t('knowledgeLibrary')}</p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-[#143227]">
                Field notes &amp; published lessons
              </h2>
              <p className="mt-2 text-sm text-[#525E58] max-w-[60ch]">
                {t('knowledgeLibraryNote')}
              </p>

              {feedbackMessage && (
                <div className="mt-4 p-3 rounded-md bg-[#E9EFEA] text-sm text-[#143227]">
                  {feedbackMessage}
                </div>
              )}

              <div className="mt-8 divide-y divide-[#E3DFD6] border-y border-[#E3DFD6]">
                {db.publications.map((pub) => {
                  const isOpen = expandedPubId === pub.id;
                  return (
                    <article key={pub.id} className="py-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C7771]">
                        <span>{pub.format}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getEntityName(pub.entityId)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{pub.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{pub.readTime}</span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-medium text-[#143227]">
                        {pub.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#525E58]">
                        By {pub.authorName}, {pub.authorRole}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#525E58]">
                        {pub.summary}
                      </p>

                      <button
                        type="button"
                        onClick={() => setExpandedPubId(isOpen ? null : pub.id)}
                        className="mt-3 text-xs font-medium text-[#143227] hover:underline underline-offset-4"
                      >
                        {isOpen ? 'Hide lesson & feedback' : `Read & leave feedback (${pub.comments.length})`}
                      </button>

                      {isOpen && (
                        <div className="mt-4 pt-4 border-t border-[#E3DFD6] space-y-4">
                          <p className="text-sm leading-[1.7] text-[#18221E]">{pub.body}</p>

                          <div className="space-y-3 pt-2">
                            <p className="text-xs font-medium text-[#6C7771]">
                              Reader Feedback ({pub.comments.length})
                            </p>
                            {pub.comments.length === 0 ? (
                              <p className="text-xs text-[#6C7771]">No feedback yet. Share a constructive reflection below.</p>
                            ) : (
                              pub.comments.map((cmt) => (
                                <div key={cmt.id} className="p-3 bg-[#FAF9F6] rounded-md border border-[#E3DFD6]">
                                  <p className="text-xs text-[#6C7771]">
                                    <span className="font-medium text-[#18221E]">{cmt.authorName}</span> · {cmt.authorRole} ·{' '}
                                    <span className="tabular-nums">{cmt.createdAt}</span>
                                  </p>
                                  <p className="mt-1 text-sm text-[#18221E]">{cmt.text}</p>
                                </div>
                              ))
                            )}

                            <div className="pt-2 space-y-2.5">
                              {!currentUser && (
                                <input
                                  type="text"
                                  value={feedbackDraft.name}
                                  onChange={(e) => setFeedbackDraft((d) => ({ ...d, name: e.target.value }))}
                                  placeholder="Your name (optional)"
                                  className="w-full sm:w-64 h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:border-[#143227]"
                                />
                              )}
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={feedbackDraft.text}
                                  onChange={(e) => setFeedbackDraft((d) => ({ ...d, text: e.target.value }))}
                                  placeholder={t('leaveFeedback')}
                                  className="flex-1 h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:border-[#143227]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleFeedbackSubmit(pub.id)}
                                  className="h-10 px-4 bg-[#143227] hover:bg-[#0E251D] text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors"
                                >
                                  {t('submitFeedback')}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {/* News & Upcoming Events */}
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#8E6126] mb-3">{t('updatesEvents')}</p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-[#143227]">
                Institutional calendar
              </h2>
              <div className="mt-8 divide-y divide-[#E3DFD6] border-y border-[#E3DFD6]">
                {visibleNews.map((item) => (
                  <article key={item.id} className="py-5">
                    <p className="text-xs text-[#6C7771] tabular-nums">
                      {item.kind} · {item.date} · {item.location}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-medium text-[#143227]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525E58]">{item.summary}</p>
                    <p className="mt-2 text-xs text-[#6C7771]">{getEntityName(item.entityId)}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact & Account Request */}
        <section id="request-access" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#8E6126] mb-3">Access &amp; Secretariat</p>
              <h2 className="font-display text-3xl lg:text-4xl font-medium tracking-tight text-[#143227] leading-[1.15] text-balance">
                {t('contactTitle')}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#525E58]">
                Every member receives one permanent identity reviewed by the Founder &amp; CEO. Already have an account? Sign in directly above to open your authorized courses, chats, and passport.
              </p>
              <dl className="mt-8 divide-y divide-[#E3DFD6] border-t border-[#E3DFD6] text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#6C7771]">Email</dt>
                  <dd className="text-[#18221E] font-medium">{db.siteContent.contactEmail}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#6C7771]">Telephone</dt>
                  <dd className="text-[#18221E] font-mono tabular-nums">{db.siteContent.contactPhone}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#6C7771]">Campus</dt>
                  <dd className="text-[#18221E] text-right">{db.siteContent.contactLocation}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#6C7771]">Hours</dt>
                  <dd className="text-[#18221E]">{db.siteContent.officeHours}</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E3DFD6] rounded-lg p-7 sm:p-8">
              <h3 className="font-display text-2xl font-medium text-[#143227]">
                {t('requestAccount')}
              </h3>
              {contactSuccess ? (
                <div className="mt-6 flex items-start gap-3 p-4 rounded-md bg-[#E9EFEA] text-[#143227]">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Request submitted to the Founder &amp; CEO queue.</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#2D4B3F]">
                      You can sign in with the Founder &amp; CEO demo account to review and approve this request right away.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                  {contactError && (
                    <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
                      {contactError}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pub-req-name" className="block text-sm font-medium text-[#18221E] mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="pub-req-name"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full h-11 px-3.5 border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:border-[#143227]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pub-req-email" className="block text-sm font-medium text-[#18221E] mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="pub-req-email"
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full h-11 px-3.5 border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:border-[#143227]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pub-req-entity" className="block text-sm font-medium text-[#18221E] mb-1.5">
                        Entity of Interest
                      </label>
                      <select
                        id="pub-req-entity"
                        value={contactEntity}
                        onChange={(e) => setContactEntity(e.target.value)}
                        className="w-full h-11 px-3 border border-[#CDC7BA] rounded-md text-sm bg-white focus:outline-none focus:border-[#143227]"
                      >
                        {db.entities.map((ent) => (
                          <option key={ent.id} value={ent.id}>
                            {ent.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="pub-req-role" className="block text-sm font-medium text-[#18221E] mb-1.5">
                        Intended Role
                      </label>
                      <select
                        id="pub-req-role"
                        value={contactRole}
                        onChange={(e) => setContactRole(e.target.value as PendingRequest['requestedRole'])}
                        className="w-full h-11 px-3 border border-[#CDC7BA] rounded-md text-sm bg-white focus:outline-none focus:border-[#143227]"
                      >
                        <option value="Student">Student / Learner</option>
                        <option value="Employee">Staff / Employee</option>
                        <option value="Partner">Partner</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="pub-req-note" className="block text-sm font-medium text-[#18221E] mb-1.5">
                      Learning Goals or Inquiry
                    </label>
                    <textarea
                      id="pub-req-note"
                      rows={3}
                      required
                      value={contactNote}
                      onChange={(e) => setContactNote(e.target.value)}
                      className="w-full p-3.5 border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:border-[#143227]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors"
                  >
                    Submit Access Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E3DFD6] bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-semibold text-[#143227]">{t('brand')}</p>
            <p className="mt-1 text-xs text-[#6C7771]">{db.siteContent.footerNote}</p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#525E58]">
            <a href="#about" className="hover:text-[#143227]">{t('navAbout')}</a>
            <a href="#companies" className="hover:text-[#143227]">{t('navCompanies')}</a>
            <a href="#courses" className="hover:text-[#143227]">{t('navCourses')}</a>
            <button
              type="button"
              onClick={() => (currentUser ? setViewMode('portal') : openAuthModal('login'))}
              className="font-medium text-[#143227] hover:underline underline-offset-4"
            >
              {currentUser ? t('openPortal') : t('signIn')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
