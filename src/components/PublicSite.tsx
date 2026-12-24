import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Lock,
  Menu,
  X,
  Share2,
  Check,
  Globe,
  Mail,
  Phone,
  MapPin,
  Copy,
  Send,
} from 'lucide-react';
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
    submitContactMessage,
    hasPermission,
  } = useEton();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [copiedPage, setCopiedPage] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [expandedPubId, setExpandedPubId] = useState<string | null>(null);
  const [feedbackDraft, setFeedbackDraft] = useState<{ name: string; text: string }>({ name: '', text: '' });
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactBody, setContactBody] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const sc = db.siteContent;
  const visibleEntities = db.entities.filter((e) => e.visiblePublicly);
  const visibleTeam = db.team.filter((m) => m.visiblePublicly);
  const visibleCourses = db.courses.filter((c) => c.publiclyListed);
  const filteredCourses =
    courseFilter === 'all' ? visibleCourses : visibleCourses.filter((c) => c.entityId === courseFilter);
  const visibleNews = db.newsEvents.filter((n) => n.published);
  const canEditCms = currentUser && hasPermission('cms_edit');

  // Strict Top Bar Contract: 5 concise single-line links
  const navLinks: { page: PublicPage; label: string }[] = [
    { page: 'about', label: t('navAbout') },
    { page: 'programs', label: t('navPrograms') },
    { page: 'overview', label: t('navOverview') },
    { page: 'get-involved', label: t('navGetInvolved') },
    { page: 'courses', label: t('navCourses') },
  ];

  const handleCopyLink = (customPath?: string) => {
    const url = `${window.location.origin}${customPath || window.location.pathname}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => undefined);
    }
    setCopiedPage(true);
    setTimeout(() => setCopiedPage(false), 2200);
  };

  const handleCopyAccount = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(sc.bankAccountNumber).catch(() => undefined);
    }
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2200);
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

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactBody.trim()) return;
    submitContactMessage({
      name: contactName,
      email: contactEmail,
      subject: contactSubject || 'Website Inquiry',
      message: contactBody,
    });
    setContactName('');
    setContactEmail('');
    setContactSubject('');
    setContactBody('');
    setContactSent(true);
    setTimeout(() => setContactSent(false), 5000);
  };

  const renderPageHeader = (kicker: string, title: string, subtitle?: string) => (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-10 border-b border-[#DDE3EC]">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#9A6F14] mb-2">{kicker}</p>
        <h1 className="font-display text-3xl lg:text-5xl font-medium tracking-tight text-[#0B2545] leading-[1.1] text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 text-[15px] leading-relaxed text-[#475569]">{subtitle}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => handleCopyLink()}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C3CDDC] bg-white hover:bg-[#EDF1F7] text-xs font-medium text-[#0B2545] rounded-md self-start sm:self-end whitespace-nowrap shrink-0 transition-colors"
      >
        {copiedPage ? <Check className="w-3.5 h-3.5 text-[#166534]" /> : <Share2 className="w-3.5 h-3.5" />}
        <span>{copiedPage ? t('linkCopied') : t('shareLink')}</span>
      </button>
    </div>
  );

  /* ---------------- 1. HOME PAGE (PDF pages 3–10) ---------------- */
  const renderHomePage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-24 space-y-16 lg:space-y-20">
      {/* Navy-Blue, Gold & Green Hero Banner (aligned to PDF page 1 reference) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#0B2545] text-white rounded-xl p-8 sm:p-12 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#E5C267]">
              {sc.organizationFullName}
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-[1.08] tracking-tight text-white text-balance">
              {sc.heroTitle}
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-white/85 max-w-[46ch]">
              {sc.heroSubtitle}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigatePublic('get-involved')}
              className="px-5 py-2.5 rounded-md bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {sc.heroPrimaryCta}
            </button>
            <button
              type="button"
              onClick={() => navigatePublic('get-involved')}
              className="px-4 py-2.5 rounded-md bg-white/12 hover:bg-white/20 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              Become a Facilitator
            </button>
            <button
              type="button"
              onClick={() => navigatePublic('get-involved')}
              className="px-4 py-2.5 rounded-md bg-white/12 hover:bg-white/20 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              Partner with ETON
            </button>
            <button
              type="button"
              onClick={() => navigatePublic('get-involved')}
              className="px-4 py-2.5 rounded-md bg-white/12 hover:bg-white/20 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              Support Our Work
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#DDE3EC] rounded-xl p-8 overflow-hidden">
          {sc.heroImageUrl ? (
            <div className="h-full min-h-[260px] rounded-lg overflow-hidden">
              <ResilientImage
                src={sc.heroImageUrl}
                alt="ETON Africa community in Nyamasheke, Rwanda"
                fallbackTitle="ETON Africa"
                fallbackSubtitle={sc.tagline}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <>
              <div>
                <div className="h-1 w-14 bg-[#C9972C] mb-6" />
                <p className="font-display text-2xl sm:text-[1.7rem] leading-snug text-[#0B2545] italic">
                  “{sc.heroQuote}”
                </p>
                <p className="mt-5 text-sm leading-relaxed text-[#475569]">
                  {sc.slogan}
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-[#DDE3EC] flex items-center justify-between gap-4">
                <span className="text-xs text-[#5B6B82]">{sc.heroKicker}</span>
                <button
                  type="button"
                  onClick={() => navigatePublic('programs')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  <span>{sc.heroSecondaryCta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Welcome & About ETON in Brief */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 border-t border-[#DDE3EC]">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium text-[#9A6F14] mb-2">{sc.tagline}</p>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2545] leading-snug text-balance">
            {sc.welcomeMessage}
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-[#475569]">{sc.howWeEmpower}</p>
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => navigatePublic('programs')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534] hover:underline underline-offset-4"
            >
              <span>Explore Our Programs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigatePublic('about')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B2545] hover:underline underline-offset-4"
            >
              <span>Read Our Story</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="lg:col-span-7 space-y-3 text-[15px] leading-[1.7] text-[#132033]">
          {sc.aboutBriefParagraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </section>

      {/* 3 Impact Areas (verbatim from PDF pages 8–9) */}
      <section className="pt-10 border-t border-[#DDE3EC] space-y-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#9A6F14] mb-2">Our Impact Areas</p>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2545]">
            {sc.impactIntroTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            {sc.impactIntroLines[5]} {sc.impactIntroLines[6]}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sc.impactAreas.map((area, idx) => (
            <article key={idx} className="bg-white border border-[#DDE3EC] rounded-lg p-6 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-medium text-[#0B2545] leading-snug">
                  {area.title}
                </h3>
                <div className="mt-3 space-y-2 text-sm leading-relaxed text-[#475569]">
                  {area.body.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-[#DDE3EC]">
                <p className="text-sm font-medium italic text-[#0B2545]">“{area.quote}”</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5B6B82]">{area.closing}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Our Three Institutions — Official Logos */}
      <section className="pt-10 border-t border-[#DDE3EC] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#9A6F14] mb-1">One Vision. Three Institutions.</p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2545]">
              Our Ecosystem Institutions
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigatePublic('overview')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>Open ETON Africa Overview</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {visibleEntities.map((entity) => {
            const bgClass =
              entity.id === 'eton-united-fc'
                ? 'bg-black'
                : entity.id === 'eton-org'
                  ? 'bg-[#FBF6EE]'
                  : 'bg-white';
            return (
              <button
                key={entity.id}
                type="button"
                onClick={() => navigatePublic('overview')}
                className="group text-left bg-white border border-[#DDE3EC] hover:border-[#0B2545]/40 rounded-lg overflow-hidden flex flex-col transition-colors"
              >
                <div className={`h-48 w-full flex items-center justify-center p-4 border-b border-[#DDE3EC] ${bgClass}`}>
                  <ResilientImage
                    src={entity.logoUrl}
                    alt={`${entity.name} official logo`}
                    fallbackTitle={entity.shortName}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-medium text-[#0B2545] group-hover:underline underline-offset-4">
                      {entity.name}
                    </h3>
                    {entity.legalType && (
                      <p className="mt-0.5 text-xs text-[#5B6B82]">{entity.legalType}</p>
                    )}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#475569] line-clamp-2">
                    {entity.contribution || entity.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Core Page Directory */}
      <section className="pt-10 border-t border-[#DDE3EC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            page: 'overview' as PublicPage,
            title: 'ETON Africa Overview',
            desc: 'One Vision. Three Institutions: ETON Organization, ETON Social Enterprise Ltd, and ETON United FC.',
          },
          {
            page: 'programs' as PublicPage,
            title: 'Our Programs',
            desc: 'Five community-rooted programs spanning opportunity exploration, skills, discipleship, and partnerships.',
          },
          {
            page: 'updates' as PublicPage,
            title: 'Latest News & Projects',
            desc: 'Updates, photos, videos, and stories shared by ETON staff as transformation happens.',
          },
          {
            page: 'contact' as PublicPage,
            title: 'Contact ETON',
            desc: `${sc.contactLocation} · ${sc.contactPhone}`,
          },
        ].map((item) => (
          <button
            key={item.page}
            type="button"
            onClick={() => navigatePublic(item.page)}
            className="group text-left bg-white border border-[#DDE3EC] hover:border-[#0B2545]/40 rounded-lg p-5 flex flex-col justify-between transition-colors"
          >
            <div>
              <h2 className="font-display text-lg font-medium text-[#0B2545] group-hover:underline underline-offset-4">
                {item.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">{item.desc}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#166534]">
              <span>Open page</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
        ))}
      </section>
    </div>
  );

  /* ---------------- 2. ABOUT US PAGE (PDF pages 10–13) ---------------- */
  const renderAboutPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-14">
      {renderPageHeader(t('whoWeAre'), sc.aboutHeading, sc.aboutIntro)}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-10">
          <section>
            <h2 className="text-xs font-medium text-[#9A6F14] mb-3">Our Story</h2>
            <div className="space-y-4 text-[15px] leading-[1.75] text-[#132033]">
              {sc.aboutStory.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          <section className="pt-8 border-t border-[#DDE3EC]">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-3">Our Calling</h2>
            <p className="text-[15px] leading-[1.75] text-[#132033]">{sc.aboutCallingIntro}</p>
            <ul className="mt-4 space-y-2 text-[15px] text-[#0B2545] font-medium">
              {sc.aboutCallingLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>

          <section className="py-7 border-y border-[#DDE3EC] text-center bg-white rounded-lg px-6">
            <div className="space-y-1 font-display text-xl sm:text-2xl italic text-[#0B2545]">
              {sc.etonSongLines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            <p className="mt-4 text-xs font-medium text-[#9A6F14]">{sc.etonSongCredit}</p>
          </section>

          <section>
            <h2 className="text-xs font-medium text-[#9A6F14] mb-3">Our Objectives</h2>
            <p className="text-[15px] leading-[1.75] text-[#132033]">{sc.aboutObjectives}</p>
          </section>

          <section className="pt-8 border-t border-[#DDE3EC]">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-3">Organizational Philosophy</h2>
            <p className="text-[15px] leading-[1.75] text-[#132033]">{sc.aboutPhilosophy}</p>
          </section>
        </div>

        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#DDE3EC] rounded-lg p-6">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-2">Our Mission</h2>
            <p className="text-[15px] leading-[1.7] text-[#132033]">{sc.aboutMission}</p>
          </div>
          <div className="bg-white border border-[#DDE3EC] rounded-lg p-6">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-2">Our Vision</h2>
            <p className="text-[15px] leading-[1.7] text-[#132033]">{sc.aboutVision}</p>
          </div>
          <div className="bg-white border border-[#DDE3EC] rounded-lg p-6">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-2">Our Goal</h2>
            <p className="text-[15px] leading-[1.7] text-[#132033]">{sc.aboutGoal}</p>
          </div>
          <div className="bg-[#0B2545] text-white rounded-lg p-6">
            <h2 className="text-xs font-medium text-[#E5C267] mb-2">Our Motto</h2>
            <p className="text-[15px] leading-[1.7]">{sc.aboutMotto}</p>
          </div>

          <div className="pt-4">
            <h2 className="text-xs font-medium text-[#5B6B82] mb-3">{t('philosophyTitle')}</h2>
            <div className="divide-y divide-[#DDE3EC] border-y border-[#DDE3EC]">
              {PHILOSOPHY_PRINCIPLES.map((item) => (
                <div key={item.num} className="py-2.5 flex items-baseline gap-3">
                  <span className="font-mono text-xs text-[#9A6F14] tabular-nums shrink-0">{item.num}</span>
                  <span className="text-sm text-[#132033]">{lang === 'rw' ? item.rw : item.en}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#FCF6E8] border border-[#E8D6A8] rounded-lg p-6">
            <h2 className="font-display text-xl font-medium text-[#0B2545]">Be Part of the Transformation</h2>
            <p className="mt-2 text-sm text-[#475569]">
              Join us in empowering lives, inspiring change, and creating a new world that reflects God’s heart.
            </p>
            <button
              type="button"
              onClick={() => navigatePublic('get-involved')}
              className="mt-4 px-5 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium rounded-md transition-colors"
            >
              Be Part of the Transformation
            </button>
          </div>
        </aside>
      </div>
    </div>
  );

  /* ---------------- 3. OUR PROGRAMS PAGE (PDF pages 13–15) ---------------- */
  const renderProgramsPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-12">
      {renderPageHeader('Our Programs', 'Programs rooted in the heart of the community.', sc.programsIntro[0])}

      <div className="max-w-3xl space-y-2.5 text-[15px] leading-[1.7] text-[#475569]">
        {sc.programsIntro.slice(1).map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>

      <div className="divide-y divide-[#DDE3EC] border-y border-[#DDE3EC] max-w-4xl">
        {sc.programs.map((prog) => (
          <article key={prog.number} className="py-8 grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-1">
              <span className="font-mono text-sm font-medium text-[#9A6F14] tabular-nums">{prog.number}</span>
            </div>
            <div className="sm:col-span-11 space-y-2">
              <h2 className="font-display text-2xl font-medium text-[#0B2545]">{prog.title}</h2>
              {prog.lines.map((line, i) => (
                <p key={i} className="text-[15px] leading-[1.7] text-[#475569]">{line}</p>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-6">
          <h2 className="font-display text-xl font-medium text-[#0B2545]">Stay Connected</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            You can follow our specific and ongoing projects under Latest News &amp; Ongoing Projects, where we share regular updates, photos, and stories of transformation from the ground.
          </p>
          <button
            type="button"
            onClick={() => navigatePublic('updates')}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#0B2545] hover:underline underline-offset-4"
          >
            <span>Open Latest News &amp; Ongoing Projects</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#0B2545] text-white rounded-lg p-6">
          <h2 className="font-display text-xl font-medium">Join Us in Building a New Creation</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/85">
            Whether you want to volunteer, facilitate, donate, partner, or learn more about our initiatives — you are welcome to be part of this movement.
          </p>
          <button
            type="button"
            onClick={() => navigatePublic('get-involved')}
            className="mt-4 px-5 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium rounded-md transition-colors"
          >
            Join Us
          </button>
        </div>
      </div>
    </div>
  );

  /* ---------------- 4. ETON AFRICA OVERVIEW PAGE (PDF pages 16–18) ---------------- */
  const renderOverviewPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-12">
      {renderPageHeader('ETON Africa Overview', sc.overviewTagline, sc.overviewIntro)}

      <section className="max-w-3xl space-y-4">
        <h2 className="font-display text-2xl font-medium text-[#0B2545]">1. The Bigger Picture</h2>
        {sc.overviewBiggerPicture.map((p, i) => (
          <p key={i} className="text-[15px] leading-[1.75] text-[#475569]">{p}</p>
        ))}
      </section>

      <section className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-medium text-[#0B2545]">2. Why Three Institutions?</h2>
          <p className="mt-1 text-sm text-[#475569]">Each institution responds to a different dimension of the shared vision.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleEntities.map((entity) => {
            const bgClass =
              entity.id === 'eton-united-fc'
                ? 'bg-black'
                : entity.id === 'eton-org'
                  ? 'bg-[#FBF6EE]'
                  : 'bg-white';
            return (
              <article key={entity.id} className="bg-white border border-[#DDE3EC] rounded-lg overflow-hidden flex flex-col justify-between">
                <div>
                  {entity.logoUrl && (
                    <div className={`h-52 w-full flex items-center justify-center p-5 border-b border-[#DDE3EC] ${bgClass}`}>
                      <ResilientImage
                        src={entity.logoUrl}
                        alt={`${entity.name} official logo`}
                        fallbackTitle={entity.shortName}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="p-7">
                    <h3 className="font-display text-2xl font-medium text-[#0B2545]">{entity.name}</h3>
                    {(entity.legalType || entity.established) && (
                      <p className="mt-1 text-xs text-[#5B6B82]">
                        {[entity.legalType, entity.established ? `Est. ${entity.established}` : ''].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <div className="mt-5 space-y-4 text-sm leading-relaxed">
                      <div>
                        <p className="text-xs font-medium text-[#9A6F14] mb-1">Why it exists</p>
                        <p className="text-[#132033]">{entity.whyItExists || entity.description}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#166534] mb-1">Its contribution</p>
                        <p className="text-[#475569]">{entity.contribution || entity.tagline}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="px-7 py-4 border-t border-[#DDE3EC] text-xs text-[#5B6B82]">
                  {entity.focusAreas.join(' · ')}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-[#DDE3EC]">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-2xl font-medium text-[#0B2545]">3. The ETON Ecosystem Platform</h2>
          {sc.overviewPlatformNote.map((p, i) => (
            <p key={i} className="text-[15px] leading-[1.7] text-[#475569]">{p}</p>
          ))}
        </div>

        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl font-medium text-[#0B2545] mb-4">4. What Makes ETON Different?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {sc.whatMakesDifferent.map((item, i) => (
              <div key={i} className="bg-white border border-[#DDE3EC] rounded-lg p-5">
                <h3 className="font-medium text-[#0B2545]">{item.title}</h3>
                <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0B2545] text-white rounded-xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-medium">{sc.heroTitle}</h2>
          <p className="mt-2 text-sm text-white/85">{sc.heroSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => navigatePublic('get-involved')}
          className="px-6 py-3 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors"
        >
          Get Involved with ETON
        </button>
      </section>
    </div>
  );

  /* ---------------- 5. GET INVOLVED PAGE (PDF pages 19–22) ---------------- */
  const renderGetInvolvedPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-12">
      {renderPageHeader('Get Involved with ETON', 'How You Can Make a Difference', sc.getInvolvedIntro[0])}

      <div className="max-w-3xl space-y-2.5 text-[15px] leading-[1.7] text-[#475569]">
        {sc.getInvolvedIntro.slice(1).map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 divide-y divide-[#DDE3EC] border-y border-[#DDE3EC]">
          <section className="py-6 space-y-2">
            <h2 className="font-display text-2xl font-medium text-[#0B2545]">1. Pray with Us</h2>
            <p className="text-[15px] leading-relaxed text-[#475569]">
              Stand with us in prayer as we empower communities, nurture leaders, and strengthen the hearts of the youth. Your prayers are the foundation of every transformation.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="font-display text-2xl font-medium text-[#0B2545]">2. Volunteer Your Skills &amp; Time</h2>
            <p className="text-[15px] leading-relaxed text-[#475569]">
              Share your talents, knowledge, or expertise to support mentorship, training, community programs, or creative initiatives. Every act of service brings hope and helps build the new creation God desires.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="font-display text-2xl font-medium text-[#0B2545]">3. Partner with ETON</h2>
            <p className="text-[15px] leading-relaxed text-[#475569]">
              We collaborate with churches, institutions, NGOs, and local leaders to implement programs that empower people, promote unity, and create lasting impact. Together, we turn vision into reality.
            </p>
          </section>

          <section className="py-6 space-y-2">
            <h2 className="font-display text-2xl font-medium text-[#0B2545]">4. Invest in Sustainable Projects</h2>
            <p className="text-[15px] leading-relaxed text-[#475569]">
              Join us in creating jobs, strengthening local economies, and fostering ethical, faith-driven enterprises. Every investment builds self-reliance, dignity, and long-term community growth.
            </p>
          </section>

          <section className="py-6 space-y-3">
            <h2 className="font-display text-2xl font-medium text-[#0B2545]">Opportunities to Make a Difference</h2>
            <p className="text-sm text-[#475569]">By joining ETON, you create real opportunities for youth and communities facing:</p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-[#132033]">
              <li>Joblessness, hopelessness, and lack of direction</li>
              <li>Distraction and loss of potential</li>
              <li>Absence of mentorship and life skills</li>
            </ul>
            <p className="text-sm text-[#475569] pt-2">Through your involvement — as a volunteer, mentor, partner, or supporter — you help:</p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-[#132033]">
              <li>Guide youth to discover their God-given purpose</li>
              <li>Equip them with practical skills for work and leadership</li>
              <li>Inspire hope, responsibility, and vision</li>
              <li>Build stronger, unified, and empowered communities</li>
            </ul>
          </section>
        </div>

        <aside className="lg:col-span-5 space-y-5">
          {/* Official Bank & Phone Donation Card */}
          <div className="bg-[#0B2545] text-white rounded-xl p-7 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#E5C267]">Donate</p>
              <h2 className="mt-1 font-display text-2xl font-medium">Support Our Work</h2>
              <p className="mt-2 text-sm text-white/85 leading-relaxed">
                Your generosity fuels our programs in spiritual awakening, youth empowerment, leadership development, and community transformation. No contribution is too small — every gift multiplies hope and opportunity.
              </p>
            </div>

            <div className="pt-4 border-t border-white/15 space-y-3 text-sm">
              <div>
                <p className="text-xs text-white/65">Bank Transfer</p>
                <p className="mt-1 font-medium">{sc.bankAccountName}</p>
                <p className="text-white/85">{sc.bankName}</p>
                <div className="mt-2 flex items-center justify-between gap-2 bg-white/10 rounded-md px-3.5 py-2.5">
                  <span className="font-mono text-base font-medium tabular-nums">{sc.bankAccountNumber}</span>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#E5C267] hover:text-white whitespace-nowrap shrink-0"
                  >
                    {copiedAccount ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedAccount ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs text-white/65">Phone / Call / WhatsApp</p>
                <p className="mt-1 font-mono font-medium tabular-nums">{sc.donationPhone}</p>
                <p className="text-xs text-white/80">{sc.donationPhoneOwner}</p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigatePublic('contact')}
                className="px-4 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium rounded-md transition-colors"
              >
                Send Donation Note / Contact Us
              </button>
            </div>
          </div>

          <div className="bg-[#FCF6E8] border border-[#E8D6A8] rounded-lg p-6 space-y-3">
            <h3 className="font-display text-lg font-medium text-[#0B2545]">Our Transparency Promise</h3>
            <p className="text-sm italic text-[#132033]">“{sc.transparencyPromise}”</p>
            <p className="text-xs text-[#5B6B82] pt-2 border-t border-[#E8D6A8]">“{sc.whyGetInvolvedQuote}”</p>
          </div>

          {sc.whatsappCommunityUrl ? (
            <a
              href={sc.whatsappCommunityUrl}
              target="_blank"
              rel="noreferrer"
              className="block w-full text-center px-5 py-3 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium rounded-md transition-colors"
            >
              Join Our WhatsApp Community
            </a>
          ) : (
            <div className="bg-white border border-[#DDE3EC] rounded-lg p-5 text-xs text-[#5B6B82]">
              WhatsApp Community invite link has not been published yet. Reach us directly on{' '}
              <span className="font-mono text-[#132033]">{sc.contactPhone}</span> or via the Contact page.
            </div>
          )}
        </aside>
      </div>
    </div>
  );

  /* ---------------- 6. LATEST NEWS & ONGOING PROJECTS (PDF pages 22–23) ---------------- */
  const renderUpdatesPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
      {renderPageHeader(t('updatesEvents'), 'ETON in Action — Photos, Videos & Stories', sc.updatesIntro[0])}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {visibleNews.length === 0 ? (
            <div className="bg-white border border-[#DDE3EC] rounded-lg p-10 text-center max-w-2xl">
              <h2 className="font-display text-2xl font-medium text-[#0B2545]">No updates published yet</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                {sc.updatesIntro[1]} {sc.updatesIntro[2]}
              </p>
              {canEditCms && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('cms');
                    setViewMode('portal');
                  }}
                  className="mt-6 px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md transition-colors"
                >
                  Publish Update in CMS
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {visibleNews.map((item) => (
                <article key={item.id} className="bg-white border border-[#DDE3EC] rounded-lg overflow-hidden">
                  {item.mediaUrl && (
                    <div className="aspect-[16/9] border-b border-[#DDE3EC] overflow-hidden">
                      <ResilientImage
                        src={item.mediaUrl}
                        alt={item.title}
                        fallbackTitle={item.kind}
                        fallbackSubtitle={item.location}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <p className="text-xs text-[#5B6B82] tabular-nums">
                      {item.kind} · {item.date} · {item.location} · {getEntityName(item.entityId)}
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-medium text-[#0B2545]">{item.title}</h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{item.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-3">
            <h2 className="text-xs font-medium text-[#9A6F14]">Photo &amp; Video</h2>
            <p className="text-sm leading-relaxed text-[#475569]">{sc.updatesPhotoCaption}</p>
            <p className="text-sm italic text-[#0B2545] pt-2 border-t border-[#DDE3EC]">
              “{sc.updatesPhotoQuote}”
            </p>
          </div>

          <div className="bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-3">
            <h2 className="text-xs font-medium text-[#166534]">Transparency &amp; Stewardship</h2>
            {sc.updatesTransparency.map((p, i) => (
              <p key={i} className="text-sm leading-relaxed text-[#475569]">{p}</p>
            ))}
          </div>

          <div className="bg-[#0B2545] text-white rounded-lg p-6 space-y-3">
            <h2 className="font-display text-xl font-medium">Together, We Empower</h2>
            <p className="text-sm text-white/85 leading-relaxed">
              Your prayers, partnership, and generosity turn dreams into opportunities. Each act of giving uplifts a soul, every project rebuilds a future, and every connection brings Africa closer to God’s vision of unity, peace, and prosperity.
            </p>
            <button
              type="button"
              onClick={() => navigatePublic('get-involved')}
              className="px-4 py-2 bg-[#166534] hover:bg-[#14532D] text-white text-xs font-medium rounded-md transition-colors"
            >
              Donate or Invest with ETON
            </button>
          </div>
        </aside>
      </div>
    </div>
  );

  /* ---------------- 7. CONTACT ETON PAGE (PDF pages 24–25) ---------------- */
  const renderContactPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-12">
      {renderPageHeader(
        'Contact ETON',
        'We’d Love to Hear from You',
        'At the Empowerment Transformational Outreach Network (ETON), we believe strong relationships begin with communication. Whether you’re a potential partner, donor, volunteer, or someone inspired by our mission — we’re here to connect, listen, and collaborate with you.'
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#0B2545]">Get in Touch</h2>
            <div className="space-y-3 text-sm text-[#132033]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#9A6F14] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5B6B82]">Head Office</p>
                  <p>{sc.contactLocation}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#9A6F14] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5B6B82]">Email</p>
                  <p>{sc.contactEmail}</p>
                  {sc.secondaryEmail && sc.secondaryEmail !== sc.contactEmail && (
                    <p className="text-xs text-[#5B6B82] mt-0.5">{sc.secondaryEmail}</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#9A6F14] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5B6B82]">Call / WhatsApp</p>
                  <p className="font-mono tabular-nums">{sc.contactPhone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-[#9A6F14] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5B6B82]">Website</p>
                  <p>{sc.domain}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-3">
            <h2 className="font-display text-xl font-medium text-[#0B2545]">Connect with ETON Online</h2>
            <ul className="divide-y divide-[#DDE3EC] text-sm">
              {sc.socialLinks.map((sl) => (
                <li key={sl.platform} className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-[#5B6B82]">{sl.platform}</span>
                  {sl.url ? (
                    <a
                      href={sl.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#0B2545] hover:underline underline-offset-4 truncate"
                    >
                      {sl.handle}
                    </a>
                  ) : (
                    <span className="text-[#132033] font-medium truncate">{sl.handle}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FCF6E8] border border-[#E8D6A8] rounded-lg p-6">
            <h3 className="font-display text-lg font-medium text-[#0B2545]">We Value Relationships</h3>
            <p className="mt-2 text-sm text-[#475569] leading-relaxed">
              Every message, every prayer, and every partnership helps ETON move closer to its mission of creating a new creation that reflects God’s vision for the world. Your voice matters — let’s build a future of faith, unity, and empowerment together.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleContactSubmit} className="bg-white border border-[#DDE3EC] rounded-lg p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#0B2545]">Send Us a Message</h2>
              <p className="mt-1 text-sm text-[#475569]">If you prefer, you can also send us a direct message here.</p>
            </div>

            {contactSent && (
              <div className="p-3.5 rounded-md bg-[#ECFDF3] border border-[#BBF7D0] text-sm text-[#166534]">
                Thank you. Your message has been saved for the ETON team.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-name" className="block text-sm font-medium text-[#132033] mb-1.5">Your Name</label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded-md text-sm focus:outline-none focus:border-[#0B2545]"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="block text-sm font-medium text-[#132033] mb-1.5">Your Email</label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded-md text-sm focus:outline-none focus:border-[#0B2545]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="c-subject" className="block text-sm font-medium text-[#132033] mb-1.5">Subject</label>
              <input
                id="c-subject"
                type="text"
                value={contactSubject}
                onChange={(e) => setContactSubject(e.target.value)}
                placeholder="Volunteer, Partner, Donate, Investment, or General Inquiry"
                className="w-full h-11 px-3.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded-md text-sm focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="c-msg" className="block text-sm font-medium text-[#132033] mb-1.5">Message</label>
              <textarea
                id="c-msg"
                rows={5}
                required
                value={contactBody}
                onChange={(e) => setContactBody(e.target.value)}
                className="w-full p-3.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded-md text-sm focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md transition-colors"
            >
              <span>Send Message</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  /* ---------------- TEAM PAGE (empty until CEO publishes in CMS) ---------------- */
  const renderTeamPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      {renderPageHeader(
        t('leadershipTeam'),
        'Leadership & Team',
        'Official team profiles are managed and published directly by the Founder & CEO through the Website CMS.'
      )}

      {visibleTeam.length === 0 ? (
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-12 text-center max-w-2xl mx-auto">
          <h2 className="font-display text-2xl font-medium text-[#0B2545]">Team directory coming soon</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            No team profiles have been published yet. Once the Founder &amp; CEO adds verified leadership members inside the Website CMS, they will appear automatically on this page.
          </p>
          {canEditCms && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('cms');
                setViewMode('portal');
              }}
              className="mt-6 px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md transition-colors"
            >
              Add Team Profiles in CMS
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleTeam.map((member) => (
            <article key={member.id} className="flex flex-col">
              <div className="aspect-[3/4] rounded-lg overflow-hidden border border-[#DDE3EC] bg-[#EDF1F7]">
                <ResilientImage
                  src={member.imageUrl}
                  alt={member.name}
                  initials={member.initials}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="pt-4">
                <p className="text-xs text-[#5B6B82]">{getEntityName(member.entityId)}</p>
                <h2 className="mt-1 font-display text-xl font-medium text-[#0B2545]">{member.name}</h2>
                <p className="text-sm font-medium text-[#132033]">{member.role}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{member.bio}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );

  /* ---------------- COURSES PAGE (login-gated on click) ---------------- */
  const renderCoursesPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      {renderPageHeader(
        t('publicCourses'),
        'Learning & Practical Training',
        t('publicCoursesSubtitle')
      )}

      {visibleCourses.length === 0 ? (
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-12 text-center max-w-2xl mx-auto">
          <h2 className="font-display text-2xl font-medium text-[#0B2545]">Courses will be published here</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            No courses have been added yet. Sign in as Founder &amp; CEO to publish courses with YouTube video lessons, quizzes, and printable certificates. Visitors can also create a free learning account now.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {canEditCms ? (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('cms');
                  setViewMode('portal');
                }}
                className="px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md"
              >
                Add Courses in CMS
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="px-5 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium rounded-md"
              >
                {t('createAccount')}
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="mb-8 inline-flex flex-wrap items-center gap-1 p-1 bg-[#EDF1F7] rounded-md">
            <button
              type="button"
              onClick={() => setCourseFilter('all')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                courseFilter === 'all' ? 'bg-white text-[#0B2545] shadow-xs' : 'text-[#475569] hover:text-[#0B2545]'
              }`}
            >
              All Institutions
            </button>
            {visibleEntities.map((ent) => (
              <button
                key={ent.id}
                type="button"
                onClick={() => setCourseFilter(ent.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  courseFilter === ent.id ? 'bg-white text-[#0B2545] shadow-xs' : 'text-[#475569] hover:text-[#0B2545]'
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
                  className="group bg-white border border-[#DDE3EC] rounded-lg overflow-hidden flex flex-col cursor-pointer transition-colors hover:border-[#0B2545]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2545]"
                >
                  <div className="aspect-[4/3] overflow-hidden border-b border-[#DDE3EC]">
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
                      <p className="text-xs text-[#5B6B82]">
                        {getEntityName(course.entityId)} · {course.level} · {course.duration}
                      </p>
                      <h2 className="mt-2 font-display text-xl font-medium text-[#0B2545] group-hover:underline underline-offset-4">
                        {course.title}
                      </h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{course.description}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#DDE3EC] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyLink(`/courses/${encodeURIComponent(course.id)}`);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-[#5B6B82] hover:text-[#0B2545] whitespace-nowrap"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#166534] whitespace-nowrap shrink-0">
                        {!currentUser && <Lock className="w-3.5 h-3.5 text-[#9A6F14]" />}
                        <span>{currentUser ? (isEnrolled ? 'Continue' : t('openCourse')) : t('signInToEnroll')}</span>
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );

  /* ---------------- PUBLIC RESOURCES (Read & Feedback Only) ---------------- */
  const renderResourcesPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      {renderPageHeader(t('knowledgeLibrary'), 'Published Learning Resources', t('knowledgeLibraryNote'))}

      {feedbackMessage && (
        <div className="mb-6 p-3 rounded-md bg-[#ECFDF3] border border-[#BBF7D0] text-sm text-[#166534] max-w-3xl">
          {feedbackMessage}
        </div>
      )}

      {db.publications.length === 0 ? (
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-12 text-center max-w-2xl">
          <h2 className="font-display text-2xl font-medium text-[#0B2545]">No public resources published yet</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            Authorized internal members can publish videos, audio lessons, written articles, and visual materials inside the Knowledge Hub.
          </p>
        </div>
      ) : (
        <div className="max-w-3xl divide-y divide-[#DDE3EC] border-y border-[#DDE3EC]">
          {db.publications.map((pub) => {
            const isOpen = expandedPubId === pub.id;
            return (
              <article key={pub.id} className="py-7">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B6B82]">
                  <span>{pub.format}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getEntityName(pub.entityId)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{pub.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{pub.readTime}</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-medium text-[#0B2545]">{pub.title}</h2>
                <p className="mt-1 text-xs text-[#475569]">By {pub.authorName}, {pub.authorRole}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">{pub.summary}</p>
                <button
                  type="button"
                  onClick={() => setExpandedPubId(isOpen ? null : pub.id)}
                  className="mt-3 text-xs font-medium text-[#166534] hover:underline underline-offset-4"
                >
                  {isOpen ? 'Hide lesson & feedback' : `Read & leave feedback (${pub.comments.length})`}
                </button>

                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-[#DDE3EC] space-y-4">
                    <p className="text-sm leading-[1.7] text-[#132033]">{pub.body}</p>
                    <div className="space-y-3 pt-2">
                      {pub.comments.map((cmt) => (
                        <div key={cmt.id} className="p-3 bg-white rounded-md border border-[#DDE3EC]">
                          <p className="text-xs text-[#5B6B82]">
                            <span className="font-medium text-[#132033]">{cmt.authorName}</span> · {cmt.authorRole} ·{' '}
                            <span className="tabular-nums">{cmt.createdAt}</span>
                          </p>
                          <p className="mt-1 text-sm text-[#132033]">{cmt.text}</p>
                        </div>
                      ))}
                      <div className="pt-2 space-y-2.5">
                        {!currentUser && (
                          <input
                            type="text"
                            value={feedbackDraft.name}
                            onChange={(e) => setFeedbackDraft((d) => ({ ...d, name: e.target.value }))}
                            placeholder="Your name (optional)"
                            className="w-full sm:w-64 h-10 px-3 bg-white border border-[#C3CDDC] rounded-md text-sm"
                          />
                        )}
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={feedbackDraft.text}
                            onChange={(e) => setFeedbackDraft((d) => ({ ...d, text: e.target.value }))}
                            placeholder={t('leaveFeedback')}
                            className="flex-1 h-10 px-3 bg-white border border-[#C3CDDC] rounded-md text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => handleFeedbackSubmit(pub.id)}
                            className="h-10 px-4 bg-[#0B2545] hover:bg-[#081A32] text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0"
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
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#132033] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DDE3EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigatePublic('home')}
            className="font-display text-xl font-semibold tracking-tight text-[#0B2545] whitespace-nowrap shrink-0"
          >
            {t('brand')}
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]" aria-label="Primary">
            {navLinks.map((item) => {
              const active = publicPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => navigatePublic(item.page)}
                  className={`transition-colors whitespace-nowrap shrink-0 underline-offset-4 ${
                    active ? 'text-[#0B2545] underline decoration-[#C9972C] decoration-2' : 'hover:text-[#0B2545] hover:underline'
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
              className="px-4 py-2 text-sm font-medium text-white bg-[#0B2545] hover:bg-[#081A32] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {currentUser ? t('openPortal') : t('signIn')}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-md text-[#132033] hover:bg-[#EDF1F7]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#DDE3EC] bg-white px-5 py-4 flex flex-col gap-3 text-sm font-medium text-[#132033]">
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
            <div className="pt-2 border-t border-[#DDE3EC] flex flex-col gap-2.5 text-[#475569]">
              <button type="button" onClick={() => { navigatePublic('updates'); setMobileMenuOpen(false); }} className="text-left py-1">
                {t('navUpdates')}
              </button>
              <button type="button" onClick={() => { navigatePublic('team'); setMobileMenuOpen(false); }} className="text-left py-1">
                {t('navTeam')}
              </button>
              <button type="button" onClick={() => { navigatePublic('resources'); setMobileMenuOpen(false); }} className="text-left py-1">
                {t('knowledgeLibrary')}
              </button>
              <button type="button" onClick={() => { navigatePublic('contact'); setMobileMenuOpen(false); }} className="text-left py-1">
                {t('navContact')}
              </button>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {publicPage === 'home' && renderHomePage()}
        {publicPage === 'about' && renderAboutPage()}
        {publicPage === 'programs' && renderProgramsPage()}
        {publicPage === 'overview' && renderOverviewPage()}
        {publicPage === 'get-involved' && renderGetInvolvedPage()}
        {publicPage === 'updates' && renderUpdatesPage()}
        {publicPage === 'contact' && renderContactPage()}
        {publicPage === 'team' && renderTeamPage()}
        {publicPage === 'courses' && renderCoursesPage()}
        {publicPage === 'resources' && renderResourcesPage()}
      </main>

      {/* Authentic Footer (PDF pages 10, 13, 15, 18, 22, 23) */}
      <footer className="bg-[#0B2545] text-white mt-auto">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => navigatePublic('home')}
              className="font-display text-lg font-semibold text-white"
            >
              {t('brand')}
            </button>
            <p className="text-xs text-white/85">
              {sc.footerNote.replace(/©\s*\d{4}/, `© ${Math.max(2026, new Date().getFullYear())}`)}
            </p>
            <p className="text-xs text-white/75">{sc.contactLocation}</p>
            <p className="text-xs text-white/75">
              Email: {sc.contactEmail} · Phone: {sc.contactPhone}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-white/80">
            <button type="button" onClick={() => navigatePublic('updates')} className="hover:text-white">
              {t('navUpdates')}
            </button>
            <button type="button" onClick={() => navigatePublic('team')} className="hover:text-white">
              {t('navTeam')}
            </button>
            <button type="button" onClick={() => navigatePublic('resources')} className="hover:text-white">
              {t('knowledgeLibrary')}
            </button>
            <button type="button" onClick={() => navigatePublic('contact')} className="hover:text-white">
              {t('navContact')}
            </button>
            <button
              type="button"
              onClick={() => (currentUser ? setViewMode('portal') : openAuthModal('signup'))}
              className="font-medium text-[#E5C267] hover:text-white"
            >
              {currentUser ? t('openPortal') : t('createAccount')}
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'rw' : 'en')}
              className="inline-flex items-center gap-1.5 text-white/90 hover:text-white font-medium whitespace-nowrap"
              title="Switch language"
            >
              <Globe className="w-3.5 h-3.5 text-[#E5C267]" />
              <span>{lang === 'en' ? 'Kinyarwanda' : 'English'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
