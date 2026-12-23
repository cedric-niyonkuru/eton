import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Lock, Menu, X, Share2, Check, Globe } from 'lucide-react';
import { useEton, PublicPage } from '../context/EtonContext';
import { PHILOSOPHY_PRINCIPLES } from '../data/translations';
import { ResilientImage } from './ResilientImage';

export const PublicSite: React.FC = () => {
  const {
    db,
    lang,
    setLang,
    t,
    currentUser,
    publicPage,
    navigatePublic,
    setViewMode,
    setActiveTab,
    openAuthModal,
    requestCourseAccess,
    getEntityName,
    addPublicationFeedback,
    hasPermission,
  } = useEton();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [copiedPage, setCopiedPage] = useState(false);
  const [expandedPubId, setExpandedPubId] = useState<string | null>(null);
  const [feedbackDraft, setFeedbackDraft] = useState<{ name: string; text: string }>({ name: '', text: '' });
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const visibleEntities = db.entities.filter((e) => e.visiblePublicly);
  const visibleTeam = db.team.filter((m) => m.visiblePublicly);
  const visibleCourses = db.courses.filter((c) => c.publiclyListed);
  const filteredCourses =
    courseFilter === 'all' ? visibleCourses : visibleCourses.filter((c) => c.entityId === courseFilter);
  const visibleNews = db.newsEvents.filter((n) => n.published);
  const canEditCms = currentUser && hasPermission('cms_edit');

  const navLinks: { page: PublicPage; label: string }[] = [
    { page: 'about', label: t('navAbout') },
    { page: 'companies', label: t('navCompanies') },
    { page: 'team', label: t('navTeam') },
    { page: 'courses', label: t('navCourses') },
    { page: 'updates', label: t('navUpdates') },
  ];

  const handleCopyLink = (customPath?: string) => {
    const url = `${window.location.origin}${customPath || window.location.pathname}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => undefined);
    }
    setCopiedPage(true);
    setTimeout(() => setCopiedPage(false), 2200);
  };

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

  const renderPageHeader = (kicker: string, title: string, subtitle?: string) => (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-10 border-b border-[#E3DFD6]">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#8E6126] mb-2">{kicker}</p>
        <h1 className="font-display text-3xl lg:text-5xl font-medium tracking-tight text-[#143227] leading-[1.1] text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 text-[15px] leading-relaxed text-[#525E58]">{subtitle}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => handleCopyLink()}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#CDC7BA] bg-white hover:bg-[#F2F0EA] text-xs font-medium text-[#143227] rounded-md self-start sm:self-end whitespace-nowrap shrink-0 transition-colors"
      >
        {copiedPage ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
        <span>{copiedPage ? t('linkCopied') : t('shareLink')}</span>
      </button>
    </div>
  );

  const renderHomePage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-24 space-y-16 lg:space-y-20">
      {/* Focused 2-Column Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between py-1">
          <div>
            <p className="text-xs font-medium text-[#8E6126] mb-4">{db.siteContent.heroKicker}</p>
            <h1 className="font-display text-[clamp(2.25rem,3.8vw,3.5rem)] font-medium leading-[1.1] tracking-tight text-[#143227] text-balance">
              {db.siteContent.heroTitle}
            </h1>
            <p className="mt-6 text-base leading-[1.7] text-[#525E58] max-w-[54ch]">
              {db.siteContent.heroSubtitle}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigatePublic('courses')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <span>{db.siteContent.heroPrimaryCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => (currentUser ? setViewMode('portal') : openAuthModal('signup'))}
              className="text-sm font-medium text-[#143227] underline underline-offset-4 decoration-[#CDC7BA] hover:decoration-[#143227] transition-colors whitespace-nowrap shrink-0"
            >
              {currentUser ? t('openPortal') : t('createAccount')}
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
      </section>

      {/* Clean Page Directory Cards (Replaces long vertical scroll) */}
      <section className="pt-10 border-t border-[#E3DFD6] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            page: 'about' as PublicPage,
            index: '01',
            title: t('whoWeAre'),
            desc: 'Mission, vision, ecosystem pillars, and our transformation-first philosophy.',
          },
          {
            page: 'companies' as PublicPage,
            index: '02',
            title: t('ourCompanies'),
            desc: `${visibleEntities.length} independent ETON legal entities operating under one identity.`,
          },
          {
            page: 'courses' as PublicPage,
            index: '03',
            title: t('publicCourses'),
            desc: `${visibleCourses.length} structured courses with YouTube video lessons and certificates.`,
          },
          {
            page: 'resources' as PublicPage,
            index: '04',
            title: t('knowledgeLibrary'),
            desc: 'Published articles, audio lessons, and field notes with community feedback.',
          },
        ].map((item) => (
          <button
            key={item.page}
            type="button"
            onClick={() => navigatePublic(item.page)}
            className="group text-left bg-white border border-[#E3DFD6] hover:border-[#143227]/40 rounded-lg p-6 flex flex-col justify-between transition-colors"
          >
            <div>
              <span className="font-mono text-xs text-[#8E6126] tabular-nums">{item.index}</span>
              <h2 className="mt-2 font-display text-xl font-medium text-[#143227] group-hover:underline underline-offset-4 decoration-[#CDC7BA]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#525E58]">{item.desc}</p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-[#143227]">
              <span>Open page</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
        ))}
      </section>
    </div>
  );

  const renderAboutPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      {renderPageHeader(t('whoWeAre'), db.siteContent.aboutHeading, db.siteContent.aboutIntro)}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E3DFD6] rounded-lg p-6">
            <h2 className="text-xs font-medium text-[#8E6126] mb-2">Mission</h2>
            <p className="text-[15px] leading-[1.7] text-[#18221E]">{db.siteContent.aboutMission}</p>
          </div>
          <div className="bg-white border border-[#E3DFD6] rounded-lg p-6">
            <h2 className="text-xs font-medium text-[#8E6126] mb-2">Vision</h2>
            <p className="text-[15px] leading-[1.7] text-[#18221E]">{db.siteContent.aboutVision}</p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-12">
          <div>
            <h2 className="text-xs font-medium text-[#8E6126] mb-5">{t('whatWeDo')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 border-t border-[#E3DFD6] pt-6">
              {db.siteContent.pillars.map((pillar, i) => (
                <div key={i} className="space-y-2">
                  <h3 className="font-display text-lg font-medium text-[#143227]">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed text-[#525E58]">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-[#E3DFD6]">
            <h2 className="text-xs font-medium text-[#6C7771] mb-4">{t('philosophyTitle')}</h2>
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
  );

  const renderCompaniesPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      {renderPageHeader(
        t('ourCompanies'),
        'One platform, independent institutional environments.',
        'Each legal entity manages its own authorized members, programs, courses, chats, and reporting. Individuals keep one primary identity across every institution they participate in.'
      )}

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
                <h2 className="mt-3 font-display text-2xl font-medium text-[#143227]">{entity.name}</h2>
                <p className="mt-2 text-sm font-medium text-[#18221E] leading-relaxed">{entity.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#525E58]">{entity.description}</p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#E3DFD6] flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#525E58]">{entity.focusAreas.join(' · ')}</p>
                <button
                  type="button"
                  onClick={() => {
                    setCourseFilter(entity.id);
                    navigatePublic('courses');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#143227] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  <span>{entityCourseCount} {entityCourseCount === 1 ? 'course' : 'courses'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );

  const renderTeamPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      {renderPageHeader(
        t('leadershipTeam'),
        'Leadership & stewards across the ecosystem.',
        'Official team profiles are managed and published directly by the Founder & CEO through the Website CMS.'
      )}

      {visibleTeam.length === 0 ? (
        <div className="bg-white border border-[#E3DFD6] rounded-lg p-12 text-center max-w-2xl mx-auto">
          <h2 className="font-display text-2xl font-medium text-[#143227]">
            Team directory coming soon
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#525E58]">
            No team profiles have been published yet. Once the Founder &amp; CEO adds verified leadership members inside the Website CMS, they will appear automatically on this page.
          </p>
          {canEditCms && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('cms');
                setViewMode('portal');
              }}
              className="mt-6 px-5 py-2.5 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors"
            >
              Add Team Profiles in CMS
            </button>
          )}
        </div>
      ) : (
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
                <h2 className="mt-1 font-display text-xl font-medium text-[#143227]">{member.name}</h2>
                <p className="text-sm font-medium text-[#18221E]">{member.role}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#525E58]">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );

  const renderCoursesPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      {renderPageHeader(
        t('publicCourses'),
        'Courses built around practical evidence and mentorship.',
        t('publicCoursesSubtitle')
      )}

      <div className="mb-8 inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE5] rounded-md">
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
                  <h2 className="mt-2 font-display text-xl font-medium text-[#143227] group-hover:underline underline-offset-4 decoration-[#CDC7BA]">
                    {course.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#525E58]">{course.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E3DFD6] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyLink(`/courses/${encodeURIComponent(course.id)}`);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#6C7771] hover:text-[#143227] whitespace-nowrap"
                    title="Copy direct course link"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#143227] whitespace-nowrap shrink-0">
                    {!currentUser && <Lock className="w-3.5 h-3.5 text-[#8E6126]" />}
                    <span>
                      {currentUser ? (isEnrolled ? 'Continue' : t('openCourse')) : t('signInToEnroll')}
                    </span>
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );

  const renderUpdatesPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      {renderPageHeader(
        t('updatesEvents'),
        'News, events & institutional calendar.',
        'Announcements and upcoming field verification schedules across all ETON entities.'
      )}

      <div className="max-w-3xl divide-y divide-[#E3DFD6] border-y border-[#E3DFD6]">
        {visibleNews.map((item) => (
          <article key={item.id} className="py-6">
            <p className="text-xs text-[#6C7771] tabular-nums">
              {item.kind} · {item.date} · {item.location} · {getEntityName(item.entityId)}
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium text-[#143227]">{item.title}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#525E58]">{item.summary}</p>
          </article>
        ))}
      </div>
    </div>
  );

  const renderResourcesPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      {renderPageHeader(
        t('knowledgeLibrary'),
        'Field notes & published lessons.',
        t('knowledgeLibraryNote')
      )}

      {feedbackMessage && (
        <div className="mb-6 p-3 rounded-md bg-[#E9EFEA] text-sm text-[#143227] max-w-3xl">
          {feedbackMessage}
        </div>
      )}

      <div className="max-w-3xl divide-y divide-[#E3DFD6] border-y border-[#E3DFD6]">
        {db.publications.map((pub) => {
          const isOpen = expandedPubId === pub.id;
          return (
            <article key={pub.id} className="py-7">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C7771]">
                <span>{pub.format}</span>
                <span aria-hidden="true">·</span>
                <span>{getEntityName(pub.entityId)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{pub.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span>{pub.readTime}</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-medium text-[#143227]">{pub.title}</h2>
              <p className="mt-1 text-xs text-[#525E58]">By {pub.authorName}, {pub.authorRole}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#525E58]">{pub.summary}</p>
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
                    {pub.comments.map((cmt) => (
                      <div key={cmt.id} className="p-3 bg-white rounded-md border border-[#E3DFD6]">
                        <p className="text-xs text-[#6C7771]">
                          <span className="font-medium text-[#18221E]">{cmt.authorName}</span> · {cmt.authorRole} ·{' '}
                          <span className="tabular-nums">{cmt.createdAt}</span>
                        </p>
                        <p className="mt-1 text-sm text-[#18221E]">{cmt.text}</p>
                      </div>
                    ))}
                    <div className="pt-2 space-y-2.5">
                      {!currentUser && (
                        <input
                          type="text"
                          value={feedbackDraft.name}
                          onChange={(e) => setFeedbackDraft((d) => ({ ...d, name: e.target.value }))}
                          placeholder="Your name (optional)"
                          className="w-full sm:w-64 h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm"
                        />
                      )}
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={feedbackDraft.text}
                          onChange={(e) => setFeedbackDraft((d) => ({ ...d, text: e.target.value }))}
                          placeholder={t('leaveFeedback')}
                          className="flex-1 h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleFeedbackSubmit(pub.id)}
                          className="h-10 px-4 bg-[#143227] hover:bg-[#0E251D] text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0"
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
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#18221E] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E3DFD6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigatePublic('home')}
            className="font-display text-xl font-semibold tracking-tight text-[#143227] whitespace-nowrap shrink-0"
          >
            {t('brand')}
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525E58]" aria-label="Primary">
            {navLinks.map((item) => {
              const active = publicPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => navigatePublic(item.page)}
                  className={`transition-colors whitespace-nowrap shrink-0 underline-offset-4 ${
                    active ? 'text-[#143227] underline' : 'hover:text-[#143227] hover:underline'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => (currentUser ? setViewMode('portal') : openAuthModal('login'))}
              className="px-4 py-2 text-sm font-medium text-white bg-[#143227] hover:bg-[#0E251D] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {currentUser ? t('openPortal') : t('signIn')}
            </button>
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
            {navLinks.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => {
                  navigatePublic(item.page);
                  setMobileMenuOpen(false);
                }}
                className="text-left py-1.5"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                navigatePublic('resources');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1.5"
            >
              {t('knowledgeLibrary')}
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {publicPage === 'home' && renderHomePage()}
        {publicPage === 'about' && renderAboutPage()}
        {publicPage === 'companies' && renderCompaniesPage()}
        {publicPage === 'team' && renderTeamPage()}
        {publicPage === 'courses' && renderCoursesPage()}
        {publicPage === 'updates' && renderUpdatesPage()}
        {publicPage === 'resources' && renderResourcesPage()}
      </main>

      {/* Quiet Footer with Refined Language Switcher */}
      <footer className="border-t border-[#E3DFD6] bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <button
              type="button"
              onClick={() => navigatePublic('home')}
              className="font-display text-lg font-semibold text-[#143227]"
            >
              {t('brand')}
            </button>
            <p className="mt-1 text-xs text-[#6C7771]">{db.siteContent.footerNote}</p>
            <p className="mt-1 text-xs text-[#6C7771]">
              {db.siteContent.contactEmail} · {db.siteContent.contactLocation}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#525E58]">
            <button type="button" onClick={() => navigatePublic('resources')} className="hover:text-[#143227]">
              {t('knowledgeLibrary')}
            </button>
            <button
              type="button"
              onClick={() => (currentUser ? setViewMode('portal') : openAuthModal('signup'))}
              className="font-medium text-[#143227] hover:underline underline-offset-4"
            >
              {currentUser ? t('openPortal') : t('createAccount')}
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'rw' : 'en')}
              className="inline-flex items-center gap-1.5 text-[#18221E] hover:text-[#143227] font-medium whitespace-nowrap"
              title="Switch language"
            >
              <Globe className="w-3.5 h-3.5 text-[#6C7771]" />
              <span>{lang === 'en' ? 'Kinyarwanda' : 'English'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
