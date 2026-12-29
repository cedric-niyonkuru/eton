import React, { useState } from 'react';
import {
  ArrowLeft,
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
  Clock,
  Copy,
  Send,
  MessageCircle,
  Image as ImageIcon,
  Video,
  Headphones,
} from 'lucide-react';
import { useEton, PublicPage } from '../context/EtonContext';
import { PHILOSOPHY_PRINCIPLES } from '../data/translations';
import { Entity, NewsEventItem } from '../types/eton';
import { getYouTubeEmbedUrl } from '../lib/youtube';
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

  // Page 5 (Get Involved) interactive action form state
  const [actionKind, setActionKind] = useState<string>('Volunteer Your Skills & Time');
  const [actionName, setActionName] = useState('');
  const [actionEmail, setActionEmail] = useState('');
  const [actionBody, setActionBody] = useState('');
  const [actionSent, setActionSent] = useState(false);

  // Page 6 (Latest News & Ongoing Projects) media filter & lightbox
  const [updatesFilter, setUpdatesFilter] = useState<'all' | 'photo' | 'video' | 'audio' | 'project'>('all');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const sc = db.siteContent;
  const todayIso = new Date().toISOString().slice(0, 10);
  const visibleEntities = db.entities.filter((e) => e.visiblePublicly);
  const visibleTeam = db.team.filter((m) => m.visiblePublicly);
  const visibleCourses = db.courses.filter((c) => c.publiclyListed);
  const filteredCourses =
    courseFilter === 'all' ? visibleCourses : visibleCourses.filter((c) => c.entityId === courseFilter);
  const visibleNews = db.newsEvents.filter((n) => n.published);
  const visibleResources = db.publications;
  const canEditCms = currentUser && hasPermission('cms_edit');

  const isFoundedVisible = (entity: Entity): boolean => {
    if (!entity.established) return false;
    if (!entity.foundedDate) return true;
    return entity.foundedDate <= todayIso;
  };

  const getEntitySubtitle = (entity: Entity): string =>
    [entity.legalType, isFoundedVisible(entity) ? `Founded ${entity.established}` : '']
      .filter(Boolean)
      .join(' · ');

  const whatsappDigits = sc.contactPhone.replace(/[^\d]/g, '');
  const whatsappHref =
    sc.whatsappCommunityUrl?.trim() ||
    `https://wa.me/${whatsappDigits}?text=${encodeURIComponent('Hello ETON Africa, I would like to connect and learn more.')}`;

  const activeSocialLinks = sc.socialLinks.filter((sl) => Boolean(sl.url && sl.url.trim()));

  const filteredNews = visibleNews.filter((item) => {
    if (updatesFilter === 'all') return true;
    if (updatesFilter === 'photo') return item.kind === 'Photo' || item.mediaType === 'image' || Boolean(item.mediaUrl || item.mediaUrls?.length);
    if (updatesFilter === 'video') return item.kind === 'Video' || item.mediaType === 'video' || item.mediaType === 'youtube' || Boolean(item.videoUrl);
    if (updatesFilter === 'audio') return item.kind === 'Audio' || item.mediaType === 'audio' || Boolean(item.audioUrl);
    if (updatesFilter === 'project') return item.kind === 'Project' || item.kind === 'News' || item.kind === 'Update';
    return true;
  });

  const coreFlowOrder: { page: PublicPage; label: string }[] = [
    { page: 'home', label: 'Home' },
    { page: 'about', label: t('navAbout') },
    { page: 'programs', label: t('navPrograms') },
    { page: 'overview', label: t('navOverview') },
    { page: 'get-involved', label: t('navGetInvolved') },
    { page: 'updates', label: t('navUpdates') },
    { page: 'contact', label: t('navContact') },
  ];

  // Top bar links including Home
  const navLinks: { page: PublicPage; label: string }[] = [
    { page: 'home', label: t('navHome') },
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

  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionName.trim() || !actionEmail.trim() || !actionBody.trim()) return;
    submitContactMessage({
      name: actionName,
      email: actionEmail,
      subject: actionKind,
      message: actionBody,
    });
    setActionName('');
    setActionEmail('');
    setActionBody('');
    setActionSent(true);
    setTimeout(() => setActionSent(false), 5500);
  };

  const jumpToActionForm = (kind: string) => {
    setActionKind(kind);
    const el = document.getElementById('get-involved-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const renderPageFlowNav = (current: PublicPage) => {
    const idx = coreFlowOrder.findIndex((p) => p.page === current);
    if (idx === -1) return null;
    const prev = idx > 0 ? coreFlowOrder[idx - 1] : null;
    const next = idx < coreFlowOrder.length - 1 ? coreFlowOrder[idx + 1] : null;
    return (
      <nav
        aria-label="Page sequence navigation"
        className="pt-8 mt-10 border-t border-[#DDE3EC] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
      >
        {prev ? (
          <button
            type="button"
            onClick={() => navigatePublic(prev.page)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-[#0B2545] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Previous: {prev.label}</span>
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button
            type="button"
            onClick={() => navigatePublic(next.page)}
            className="inline-flex items-center justify-end gap-2 px-5 py-2.5 bg-white hover:bg-[#EDF1F7] border border-[#C3CDDC] rounded-md text-sm font-medium text-[#0B2545] transition-colors"
          >
            <span>Next: {next.label}</span>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#166534]" />
          </button>
        )}
      </nav>
    );
  };

  const renderNewsMedia = (item: NewsEventItem) => {
    const ytEmbed = item.videoUrl ? getYouTubeEmbedUrl(item.videoUrl) : null;
    const isDirectVideo = Boolean(item.videoUrl && !ytEmbed);
    const photos =
      item.mediaUrls && item.mediaUrls.length > 0
        ? item.mediaUrls
        : item.mediaUrl
          ? [item.mediaUrl]
          : [];

    if (!ytEmbed && !isDirectVideo && photos.length === 0 && !item.audioUrl) return null;

    return (
      <div className="space-y-3 border-b border-[#DDE3EC] bg-[#F6F8FB]">
        {ytEmbed && (
          <div className="aspect-video w-full bg-black overflow-hidden">
            <iframe
              src={ytEmbed}
              title={item.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        {isDirectVideo && item.videoUrl && (
          <div className="aspect-video w-full bg-black overflow-hidden">
            <video
              src={item.videoUrl}
              poster={photos[0]}
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain"
            />
          </div>
        )}

        {photos.length > 0 && !isDirectVideo && (
          <div className={photos.length === 1 ? 'aspect-[16/9] overflow-hidden' : 'grid grid-cols-2 gap-1'}>
            {photos.map((url, idx) => (
              <button
                key={`${item.id}-p-${idx}`}
                type="button"
                onClick={() => setLightboxUrl(url)}
                className={`block w-full overflow-hidden focus:outline-none ${photos.length > 1 ? 'aspect-[4/3]' : 'h-full'}`}
                aria-label={`Open photo ${idx + 1} for ${item.title}`}
              >
                <ResilientImage
                  src={url}
                  alt={`${item.title} photo ${idx + 1}`}
                  fallbackTitle={item.kind}
                  fallbackSubtitle={item.location}
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                />
              </button>
            ))}
          </div>
        )}

        {item.audioUrl && (
          <div className="px-6 py-4 bg-[#FCF6E8] border-t border-[#E8D6A8]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#9A6F14] mb-2">
              <Headphones className="w-3.5 h-3.5" />
              <span>Audio Recording</span>
            </div>
            <audio src={item.audioUrl} controls preload="metadata" className="w-full" />
          </div>
        )}
      </div>
    );
  };

  const renderSectionNav = (items: { id: string; label: string }[]) => (
    <nav
      aria-label="On this page"
      className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3.5 px-4 bg-white border border-[#DDE3EC] rounded-lg text-xs"
    >
      <span className="font-medium text-[#9A6F14] shrink-0">On this page:</span>
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          onClick={(e) => {
            e.preventDefault();
            const el = document.getElementById(item.id);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className="text-[#475569] hover:text-[#0B2545] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );

  const renderPageHeader = (kicker: string, title: string, subtitle?: string) => (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-6 border-b border-[#DDE3EC]">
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
                <p className="mt-3 text-xs italic text-[#5B6B82]">
                  “{sc.heroSecondaryQuote}”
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

      {renderSectionNav([
        { id: 'home-welcome', label: 'Welcome Message' },
        { id: 'home-brief', label: 'About ETON in Brief' },
        { id: 'home-impact', label: 'Our Impact Areas' },
        { id: 'home-together', label: 'Together for Lasting Change' },
        { id: 'home-institutions', label: 'Our Institutions' },
        { id: 'home-pages', label: 'Core Pages' },
      ])}

      {/* Welcome & About ETON in Brief */}
      <section id="home-welcome" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 border-t border-[#DDE3EC]">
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
        <div id="home-brief" className="scroll-mt-24 lg:col-span-7 space-y-3 text-[15px] leading-[1.7] text-[#132033]">
          {sc.aboutBriefParagraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </section>

      {/* 3 Impact Areas (verbatim from PDF pages 8–9) */}
      <section id="home-impact" className="scroll-mt-24 pt-10 border-t border-[#DDE3EC] space-y-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#9A6F14] mb-2">Our Impact Areas</p>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2545]">
            {sc.impactIntroTitle}
          </h2>
          <div className="mt-4 space-y-2.5 text-[15px] leading-[1.7] text-[#475569]">
            {sc.impactIntroLines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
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

        {/* Together for Lasting Change (verbatim from PDF page 9) */}
        <div id="home-together" className="scroll-mt-24 bg-[#FCF6E8] border border-[#E8D6A8] rounded-xl p-7 sm:p-9 space-y-3 max-w-4xl">
          <p className="text-xs font-medium text-[#9A6F14]">Together for Lasting Change</p>
          {sc.togetherForLastingChange.map((para, i) => (
            <p key={i} className="text-[15px] leading-[1.75] text-[#132033]">{para}</p>
          ))}
          <div className="pt-3 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => navigatePublic('programs')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline underline-offset-4"
            >
              <span>Explore Our Programs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigatePublic('get-involved')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2545] hover:underline underline-offset-4"
            >
              <span>Join Us</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Our Three Institutions — Official Logos */}
      <section id="home-institutions" className="scroll-mt-24 pt-10 border-t border-[#DDE3EC] space-y-6">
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
                    {getEntitySubtitle(entity) && (
                      <p className="mt-0.5 text-xs text-[#5B6B82]">{getEntitySubtitle(entity)}</p>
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

      {/* Core Page Directory (Exact PDF order) */}
      <section id="home-pages" className="scroll-mt-24 pt-10 border-t border-[#DDE3EC] space-y-5">
        <div>
          <p className="text-xs font-medium text-[#9A6F14]">Explore ETON Africa</p>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2545]">Core Pages</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              page: 'home' as PublicPage,
              title: '1. Home Page',
              desc: 'Welcome message, About ETON in brief, our three impact areas, and how we empower communities.',
              actionLabel: 'Back to top',
            },
            {
              page: 'about' as PublicPage,
              title: '2. About Us',
              desc: 'Our story, calling, mission, vision, goal, motto, objectives, and organizational philosophy.',
              actionLabel: 'Open page',
            },
            {
              page: 'programs' as PublicPage,
              title: '3. Our Programs',
              desc: 'Five community-rooted programs spanning opportunity exploration, skills, discipleship, and partnerships.',
              actionLabel: 'Open page',
            },
            {
              page: 'overview' as PublicPage,
              title: '4. ETON Africa Overview',
              desc: 'One Vision. Different Institutions. Shared Transformation across ETON Organization, ETON Social Enterprise Ltd, and ETON United FC.',
              actionLabel: 'Open page',
            },
            {
              page: 'get-involved' as PublicPage,
              title: '5. Get Involved with ETON',
              desc: 'Pray with us, volunteer your skills and time, partner with ETON, invest in sustainable projects, or support our work.',
              actionLabel: 'Open page',
            },
            {
              page: 'updates' as PublicPage,
              title: '6. Latest News & Ongoing Projects',
              desc: 'Photos, videos, audio, and stories shared by ETON staff as transformation happens.',
              actionLabel: 'Open page',
            },
          ].map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={() => navigatePublic(item.page)}
              className="group text-left bg-white border border-[#DDE3EC] hover:border-[#0B2545]/40 rounded-lg p-5 flex flex-col justify-between transition-colors"
            >
              <div>
                <h3 className="font-display text-lg font-medium text-[#0B2545] group-hover:underline underline-offset-4">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">{item.desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#166534]">
                <span>{item.actionLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => navigatePublic('contact')}
            className="group sm:col-span-2 lg:col-span-3 text-left bg-white border border-[#DDE3EC] hover:border-[#0B2545]/40 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
          >
            <div>
              <h3 className="font-display text-lg font-medium text-[#0B2545] group-hover:underline underline-offset-4">
                7. Contact ETON
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                {sc.contactLocation} · {sc.officeHours} · {sc.contactEmail}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#166534] whitespace-nowrap shrink-0">
              <span>Open page</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>

      {renderPageFlowNav('home')}
    </div>
  );

  /* ---------------- 2. ABOUT US PAGE (PDF pages 10–13) ---------------- */
  const renderAboutPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
      <div>
        {renderPageHeader(t('whoWeAre'), sc.aboutHeading, sc.aboutIntro)}
        {renderSectionNav([
          { id: 'about-story', label: 'Our Story' },
          { id: 'about-calling', label: 'Our Calling' },
          { id: 'about-mission', label: 'Mission' },
          { id: 'about-vision', label: 'Vision' },
          { id: 'about-goal', label: 'Goal' },
          { id: 'about-motto', label: 'Motto' },
          { id: 'about-objectives', label: 'Our Objectives' },
          { id: 'about-philosophy', label: 'Organizational Philosophy' },
          { id: 'about-join', label: 'Be Part of the Transformation' },
        ])}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-10">
          <section id="about-story" className="scroll-mt-24">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-3">Our Story</h2>
            <div className="space-y-4 text-[15px] leading-[1.75] text-[#132033]">
              {sc.aboutStory.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          <section id="about-calling" className="scroll-mt-24 pt-8 border-t border-[#DDE3EC]">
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

          <section id="about-objectives" className="scroll-mt-24">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-3">Our Objectives</h2>
            <p className="text-[15px] leading-[1.75] text-[#132033]">{sc.aboutObjectives}</p>
          </section>

          <section id="about-philosophy" className="scroll-mt-24 pt-8 border-t border-[#DDE3EC]">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-3">Organizational Philosophy</h2>
            <p className="text-[15px] leading-[1.75] text-[#132033]">{sc.aboutPhilosophy}</p>
          </section>
        </div>

        <aside className="lg:col-span-5 space-y-5">
          <div id="about-mission" className="scroll-mt-24 bg-white border border-[#DDE3EC] rounded-lg p-6">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-2">Our Mission</h2>
            <p className="text-[15px] leading-[1.7] text-[#132033]">{sc.aboutMission}</p>
          </div>
          <div id="about-vision" className="scroll-mt-24 bg-white border border-[#DDE3EC] rounded-lg p-6">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-2">Our Vision</h2>
            <p className="text-[15px] leading-[1.7] text-[#132033]">{sc.aboutVision}</p>
          </div>
          <div id="about-goal" className="scroll-mt-24 bg-white border border-[#DDE3EC] rounded-lg p-6">
            <h2 className="text-xs font-medium text-[#9A6F14] mb-2">Our Goal</h2>
            <p className="text-[15px] leading-[1.7] text-[#132033]">{sc.aboutGoal}</p>
          </div>
          <div id="about-motto" className="scroll-mt-24 bg-[#0B2545] text-white rounded-lg p-6">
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

          <div id="about-join" className="scroll-mt-24 bg-[#FCF6E8] border border-[#E8D6A8] rounded-lg p-6">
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

      {renderPageFlowNav('about')}
    </div>
  );

  /* ---------------- 3. OUR PROGRAMS PAGE (PDF pages 13–15) ---------------- */
  const renderProgramsPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
      <div>
        {renderPageHeader('Our Programs', 'Programs rooted in the heart of the community.', sc.programsIntro[0])}
        {renderSectionNav([
          ...sc.programs.map((p) => ({ id: `prog-${p.number}`, label: `${p.number}. ${p.title}` })),
          { id: 'prog-stay-connected', label: 'Stay Connected' },
        ])}
      </div>

      <div className="max-w-3xl space-y-2.5 text-[15px] leading-[1.7] text-[#475569]">
        {sc.programsIntro.slice(1).map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>

      <div className="divide-y divide-[#DDE3EC] border-y border-[#DDE3EC] max-w-4xl">
        {sc.programs.map((prog) => (
          <article id={`prog-${prog.number}`} key={prog.number} className="scroll-mt-24 py-8 grid grid-cols-1 sm:grid-cols-12 gap-4">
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

      <div id="prog-stay-connected" className="scroll-mt-24 grid grid-cols-1 md:grid-cols-2 gap-6">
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

      {renderPageFlowNav('programs')}
    </div>
  );

  /* ---------------- 4. ETON AFRICA OVERVIEW PAGE (PDF pages 16–18) ---------------- */
  const renderOverviewPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
      <div>
        {renderPageHeader('ETON Africa Overview', sc.overviewTagline, sc.overviewIntro)}
        {renderSectionNav([
          { id: 'ov-bigger-picture', label: '1. The Bigger Picture' },
          { id: 'ov-institutions', label: '2. Why Three Institutions?' },
          { id: 'ov-platform', label: '3. The ETON Ecosystem Platform' },
          { id: 'ov-different', label: '4. What Makes ETON Different?' },
          { id: 'ov-join', label: '5. Be Part of the Africa We Want' },
        ])}
      </div>

      <section id="ov-bigger-picture" className="scroll-mt-24 max-w-3xl space-y-4">
        <h2 className="font-display text-2xl font-medium text-[#0B2545]">1. The Bigger Picture</h2>
        {sc.overviewBiggerPicture.map((p, i) => (
          <p key={i} className="text-[15px] leading-[1.75] text-[#475569]">{p}</p>
        ))}
      </section>

      <section id="ov-institutions" className="scroll-mt-24 space-y-6">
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
                    {getEntitySubtitle(entity) && (
                      <p className="mt-1 text-xs text-[#5B6B82]">{getEntitySubtitle(entity)}</p>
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
        <div id="ov-platform" className="scroll-mt-24 lg:col-span-5 space-y-3">
          <h2 className="font-display text-2xl font-medium text-[#0B2545]">3. The ETON Ecosystem Platform</h2>
          {sc.overviewPlatformNote.map((p, i) => (
            <p key={i} className="text-[15px] leading-[1.7] text-[#475569]">{p}</p>
          ))}
        </div>

        <div id="ov-different" className="scroll-mt-24 lg:col-span-7">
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

      <section id="ov-join" className="scroll-mt-24 bg-[#0B2545] text-white rounded-xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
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

      {renderPageFlowNav('overview')}
    </div>
  );

  /* ---------------- 5. GET INVOLVED PAGE (PDF pages 19–22) ---------------- */
  const renderGetInvolvedPage = () => {
    const featuredMedia = visibleNews.filter(
      (n) => Boolean(n.mediaUrl || n.mediaUrls?.length || n.videoUrl || n.audioUrl)
    ).slice(0, 3);

    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
        <div>
          {renderPageHeader('Get Involved with ETON', 'How You Can Make a Difference', sc.getInvolvedIntro[0])}
          {renderSectionNav([
            { id: 'gi-pray', label: '1. Pray with Us' },
            { id: 'gi-volunteer', label: '2. Volunteer' },
            { id: 'gi-partner', label: '3. Partner with ETON' },
            { id: 'gi-invest', label: '4. Invest in Sustainable Projects' },
            { id: 'gi-opportunities', label: 'Opportunities' },
            { id: 'gi-donate', label: 'Support / Donate' },
            { id: 'gi-transparency', label: 'Transparency Promise' },
            { id: 'get-involved-form', label: 'Participate' },
          ])}
        </div>

        <div className="max-w-3xl space-y-2.5 text-[15px] leading-[1.7] text-[#475569]">
          {sc.getInvolvedIntro.slice(1).map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            <div className="divide-y divide-[#DDE3EC] border-y border-[#DDE3EC]">
              <section id="gi-pray" className="scroll-mt-24 py-6 space-y-3">
                <h2 className="font-display text-2xl font-medium text-[#0B2545]">1. Pray with Us</h2>
                <p className="text-[15px] leading-relaxed text-[#475569]">
                  Stand with us in prayer as we empower communities, nurture leaders, and strengthen the hearts of the youth. Your prayers are the foundation of every transformation.
                </p>
                <div className="flex flex-wrap gap-4 pt-1">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] hover:underline underline-offset-4"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Connect on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => jumpToActionForm('Prayer Request')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B2545] hover:underline underline-offset-4"
                  >
                    <span>Share a prayer note</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>

              <section id="gi-volunteer" className="scroll-mt-24 py-6 space-y-3">
                <h2 className="font-display text-2xl font-medium text-[#0B2545]">2. Volunteer Your Skills &amp; Time</h2>
                <p className="text-[15px] leading-relaxed text-[#475569]">
                  Share your talents, knowledge, or expertise to support mentorship, training, community programs, or creative initiatives. Every act of service brings hope and helps build the new creation God desires.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => jumpToActionForm('Volunteer Your Skills & Time')}
                    className="px-4 py-2 bg-[#166534] hover:bg-[#14532D] text-white text-xs font-medium rounded-md transition-colors"
                  >
                    Volunteer With Us
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2545] hover:underline underline-offset-4 py-2"
                  >
                    <span>Message on WhatsApp</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </section>

              <section id="gi-partner" className="scroll-mt-24 py-6 space-y-3">
                <h2 className="font-display text-2xl font-medium text-[#0B2545]">3. Partner with ETON</h2>
                <p className="text-[15px] leading-relaxed text-[#475569]">
                  We collaborate with churches, institutions, NGOs, and local leaders to implement programs that empower people, promote unity, and create lasting impact. Together, we turn vision into reality.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => jumpToActionForm('Partner with ETON')}
                    className="px-4 py-2 bg-[#0B2545] hover:bg-[#081A32] text-white text-xs font-medium rounded-md transition-colors"
                  >
                    Start a Partnership
                  </button>
                  <button
                    type="button"
                    onClick={() => navigatePublic('overview')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] hover:text-[#0B2545] py-2"
                  >
                    <span>View our institutions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>

              <section id="gi-invest" className="scroll-mt-24 py-6 space-y-3">
                <h2 className="font-display text-2xl font-medium text-[#0B2545]">4. Invest in Sustainable Projects</h2>
                <p className="text-[15px] leading-relaxed text-[#475569]">
                  Join us in creating jobs, strengthening local economies, and fostering ethical, faith-driven enterprises. Every investment builds self-reliance, dignity, and long-term community growth.
                </p>
                <button
                  type="button"
                  onClick={() => jumpToActionForm('Invest in Sustainable Projects')}
                  className="px-4 py-2 border border-[#0B2545] text-[#0B2545] hover:bg-[#EDF1F7] text-xs font-medium rounded-md transition-colors"
                >
                  Invest with ETON
                </button>
              </section>

              <section id="gi-opportunities" className="scroll-mt-24 py-6 space-y-3">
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
                <p className="text-sm italic text-[#0B2545] pt-2">
                  “Every act of support transforms a life, uplifts a family, and strengthens a community — together we create hope where it’s needed most.”
                </p>
              </section>
            </div>

            {/* Interactive Participation & Partnership Form */}
            <form
              id="get-involved-form"
              onSubmit={handleActionSubmit}
              className="scroll-mt-24 bg-white border border-[#DDE3EC] rounded-xl p-6 sm:p-8 space-y-5"
            >
              <div>
                <p className="text-xs font-medium text-[#9A6F14]">Take Action</p>
                <h2 className="font-display text-2xl font-medium text-[#0B2545] mt-1">Connect with Our Team</h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Tell us how you would like to pray, volunteer, partner, invest, or support our work with ETON.
                </p>
              </div>

              {actionSent && (
                <div className="p-3.5 rounded-md bg-[#ECFDF3] border border-[#BBF7D0] text-sm text-[#166534]">
                  Thank you for reaching out. Your note has been received by the ETON team.
                </div>
              )}

              <div>
                <label htmlFor="gi-kind" className="block text-sm font-medium text-[#132033] mb-1.5">How would you like to get involved?</label>
                <select
                  id="gi-kind"
                  value={actionKind}
                  onChange={(e) => setActionKind(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded-md text-sm focus:outline-none focus:border-[#0B2545]"
                >
                  <option value="Prayer Request">Pray with Us</option>
                  <option value="Volunteer Your Skills & Time">Volunteer Your Skills &amp; Time</option>
                  <option value="Partner with ETON">Partner with ETON</option>
                  <option value="Invest in Sustainable Projects">Invest in Sustainable Projects</option>
                  <option value="Donation Note">Donate / Share Donation Purpose</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="gi-name" className="block text-sm font-medium text-[#132033] mb-1.5">Your Name</label>
                  <input
                    id="gi-name"
                    type="text"
                    required
                    value={actionName}
                    onChange={(e) => setActionName(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded-md text-sm focus:outline-none focus:border-[#0B2545]"
                  />
                </div>
                <div>
                  <label htmlFor="gi-email" className="block text-sm font-medium text-[#132033] mb-1.5">Your Email</label>
                  <input
                    id="gi-email"
                    type="email"
                    required
                    value={actionEmail}
                    onChange={(e) => setActionEmail(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded-md text-sm focus:outline-none focus:border-[#0B2545]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="gi-body" className="block text-sm font-medium text-[#132033] mb-1.5">
                  {actionKind === 'Donation Note'
                    ? 'What you wish your donation to support (optional)'
                    : actionKind === 'Invest in Sustainable Projects'
                      ? 'Description of the investment you intend'
                      : actionKind === 'Partner with ETON'
                        ? 'Why would you like to partner with ETON?'
                        : 'Share your message or how you would like to serve'}
                </label>
                <textarea
                  id="gi-body"
                  rows={4}
                  required
                  value={actionBody}
                  onChange={(e) => setActionBody(e.target.value)}
                  className="w-full p-3.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded-md text-sm focus:outline-none focus:border-[#0B2545]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium rounded-md transition-colors"
              >
                <span>Submit</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-[#0B2545] text-white rounded-xl p-6 space-y-3">
              <p className="text-xs font-medium text-[#E5C267]">Direct Engagement</p>
              <h2 className="font-display text-2xl font-medium">Why Get Involved?</h2>
              <p className="text-sm italic text-white/90 leading-relaxed">“{sc.whyGetInvolvedQuote}”</p>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center justify-center gap-2 w-full px-5 py-3 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Connect via WhatsApp</span>
              </a>
            </div>

            <div id="gi-transparency" className="scroll-mt-24 bg-[#FCF6E8] border border-[#E8D6A8] rounded-lg p-6 space-y-2.5">
              <h3 className="font-display text-lg font-medium text-[#0B2545]">Our Transparency Promise</h3>
              <p className="text-sm italic text-[#132033]">“{sc.transparencyPromise}”</p>
            </div>

            <div className="bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-2 text-sm text-[#475569]">
              <h3 className="text-xs font-medium text-[#9A6F14]">Working Days</h3>
              <p className="text-[#132033] font-medium">{sc.officeHours}</p>
              <p className="text-xs text-[#5B6B82]">{sc.contactLocation}</p>
              <p className="text-xs text-[#5B6B82] pt-1">
                <a href={`mailto:${sc.contactEmail}`} className="hover:text-[#0B2545] hover:underline">{sc.contactEmail}</a>
                {sc.secondaryEmail && (
                  <> · <a href={`mailto:${sc.secondaryEmail}`} className="hover:text-[#0B2545] hover:underline">{sc.secondaryEmail}</a></>
                )}
              </p>
            </div>

            {/* Restrained, balanced Donate / Support Reference Card */}
            <div id="gi-donate" className="scroll-mt-24 bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-[#5B6B82]">Optional Financial Support</p>
                <h2 className="mt-1 font-display text-xl font-medium text-[#0B2545]">Donate</h2>
                <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                  Your generosity fuels our programs in spiritual awakening, youth empowerment, leadership development, and community transformation. No contribution is too small — every gift multiplies hope and opportunity.
                </p>
              </div>

              <div className="pt-4 border-t border-[#DDE3EC] space-y-3 text-sm">
                <div>
                  <p className="text-xs text-[#5B6B82]">Bank Transfer</p>
                  <p className="mt-1 font-medium text-[#0B2545]">{sc.bankAccountName}</p>
                  <p className="text-[#475569]">{sc.bankName}</p>
                  <div className="mt-2 flex items-center justify-between gap-2 bg-[#F6F8FB] border border-[#DDE3EC] rounded-md px-3 py-2">
                    <span className="font-mono text-sm font-medium text-[#0B2545] tabular-nums">{sc.bankAccountNumber}</span>
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#166534] hover:underline whitespace-nowrap shrink-0"
                    >
                      {copiedAccount ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedAccount ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="mt-3 p-3 bg-[#F6F8FB] border border-[#DDE3EC] rounded-md space-y-2 text-xs leading-relaxed text-[#475569]">
                    <p>
                      <strong className="font-medium text-[#0B2545]">Why this account?</strong>{' '}
                      ETON Social Enterprise Ltd is currently the only legally registered entity within the ETON Africa ecosystem. To uphold proper stewardship, legality, and transparent financial accountability, all bank contributions are received through this registered account.
                    </p>
                    <p>
                      <strong className="font-medium text-[#0B2545]">Donation purpose (optional):</strong>{' '}
                      When sending a contribution, you are welcome to clarify what you wish it to be used for — either in your transfer reference or via the form below — so it can be appropriately directed and accounted for.
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-[#5B6B82]">Phone / Call / WhatsApp</p>
                  <a
                    href={`tel:${sc.donationPhone.replace(/\s+/g, '')}`}
                    className="mt-0.5 inline-block font-mono font-medium text-[#0B2545] tabular-nums hover:underline"
                  >
                    {sc.donationPhone}
                  </a>
                  <p className="text-xs text-[#5B6B82]">{sc.donationPhoneOwner}</p>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap gap-3 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => jumpToActionForm('Donation Note')}
                  className="text-[#166534] hover:underline underline-offset-4"
                >
                  Share donation purpose →
                </button>
                <a
                  href={`mailto:${sc.contactEmail}?subject=${encodeURIComponent('ETON Support Inquiry')}`}
                  className="text-[#0B2545] hover:underline underline-offset-4"
                >
                  Email us
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* Media Stories Highlight when available */}
        {featuredMedia.length > 0 && (
          <section className="pt-10 border-t border-[#DDE3EC] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#9A6F14]">Impact in Motion</p>
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2545]">Photos, Videos &amp; Audio from ETON</h2>
              </div>
              <button
                type="button"
                onClick={() => navigatePublic('updates')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534] hover:underline underline-offset-4"
              >
                <span>Open full feed</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredMedia.map((item) => (
                <article key={item.id} className="bg-white border border-[#DDE3EC] rounded-lg overflow-hidden flex flex-col">
                  {renderNewsMedia(item)}
                  <div className="p-5">
                    <p className="text-xs text-[#5B6B82]">{item.kind} · {item.date}</p>
                    <h3 className="mt-1 font-display text-lg font-medium text-[#0B2545]">{item.title}</h3>
                    <p className="mt-1.5 text-xs text-[#475569] line-clamp-2">{item.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {renderPageFlowNav('get-involved')}
      </div>
    );
  };

  /* ---------------- 6. LATEST NEWS & ONGOING PROJECTS (PDF pages 22–23) ---------------- */
  const renderUpdatesPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
      <div>
        {renderPageHeader(t('updatesEvents'), 'ETON in Action — Photos, Videos & Audio', sc.updatesIntro[0])}
        <div className="max-w-3xl space-y-1.5 text-[15px] leading-[1.7] text-[#475569] mb-6">
          {sc.updatesIntro.slice(1).map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
        {renderSectionNav([
          { id: 'up-feed', label: '1. ETON in Action' },
          { id: 'up-transparency', label: 'Transparency & Stewardship' },
          { id: 'up-together', label: 'Together, We Empower' },
        ])}
      </div>

      {/* Living Feed Media Filters */}
      <div id="up-feed" className="scroll-mt-24 flex flex-wrap items-center justify-between gap-4 border-b border-[#DDE3EC] pb-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EDF1F7] rounded-md">
          {(
            [
              { id: 'all', label: 'All Updates', icon: null },
              { id: 'photo', label: 'Photos', icon: ImageIcon },
              { id: 'video', label: 'Videos', icon: Video },
              { id: 'audio', label: 'Audio', icon: Headphones },
              { id: 'project', label: 'Projects', icon: null },
            ] as const
          ).map((f) => {
            const Icon = f.icon;
            const active = updatesFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setUpdatesFilter(f.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'bg-white text-[#0B2545] shadow-xs' : 'text-[#475569] hover:text-[#0B2545]'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>

        {canEditCms && (
          <button
            type="button"
            onClick={() => {
              setActiveTab('cms');
              setViewMode('portal');
            }}
            className="px-4 py-2 bg-[#0B2545] hover:bg-[#081A32] text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            Publish Media Post in CMS
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {filteredNews.length === 0 ? (
            <div className="space-y-6">
              <div className="bg-white border border-[#DDE3EC] rounded-xl p-8 space-y-4">
                <p className="text-xs font-medium text-[#9A6F14]">Transformation in Motion</p>
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2545]">
                  Stories from Nyamasheke &amp; Across ETON Africa
                </h2>
                <p className="text-[15px] leading-relaxed text-[#475569]">
                  {sc.updatesPhotoCaption}
                </p>
                <p className="text-sm italic text-[#0B2545] pt-2 border-t border-[#DDE3EC]">
                  “{sc.updatesPhotoQuote}”
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-[#DDE3EC] rounded-lg p-5 space-y-2">
                  <ImageIcon className="w-5 h-5 text-[#166534]" />
                  <h3 className="font-display text-lg font-medium text-[#0B2545]">Photos</h3>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    Field moments from fellowships, community projects, and leadership trainings across Rwanda.
                  </p>
                </div>
                <div className="bg-white border border-[#DDE3EC] rounded-lg p-5 space-y-2">
                  <Video className="w-5 h-5 text-[#9A6F14]" />
                  <h3 className="font-display text-lg font-medium text-[#0B2545]">Videos</h3>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    Watch teachings, event highlights, and community transformation stories directly inside this feed.
                  </p>
                </div>
                <div className="bg-white border border-[#DDE3EC] rounded-lg p-5 space-y-2">
                  <Headphones className="w-5 h-5 text-[#0B2545]" />
                  <h3 className="font-display text-lg font-medium text-[#0B2545]">Audio</h3>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    Listen to reflections, testimonies, and practical leadership conversations on any device.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                      className="text-left bg-white border border-[#DDE3EC] hover:border-[#0B2545]/40 rounded-lg overflow-hidden transition-colors"
                    >
                      <div className={`h-32 flex items-center justify-center p-3 border-b border-[#DDE3EC] ${bgClass}`}>
                        <ResilientImage
                          src={entity.logoUrl}
                          alt={entity.name}
                          fallbackTitle={entity.shortName}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="p-4">
                        <p className="font-display text-base font-medium text-[#0B2545]">{entity.name}</p>
                        <p className="mt-1 text-xs text-[#5B6B82] line-clamp-2">{entity.contribution}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredNews.map((item) => (
                <article key={item.id} className="bg-white border border-[#DDE3EC] rounded-xl overflow-hidden">
                  {renderNewsMedia(item)}
                  <div className="p-6">
                    <p className="text-xs text-[#5B6B82] tabular-nums">
                      {[item.kind, item.date, item.location, getEntityName(item.entityId)].filter(Boolean).join(' · ')}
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
          <div id="up-transparency" className="scroll-mt-24 bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-3">
            <h2 className="text-xs font-medium text-[#166534]">Transparency &amp; Stewardship</h2>
            {sc.updatesTransparency.map((p, i) => (
              <p key={i} className="text-sm leading-relaxed text-[#475569]">{p}</p>
            ))}
          </div>

          <div id="up-together" className="scroll-mt-24 bg-[#0B2545] text-white rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-medium">Together, We Empower</h2>
            <p className="text-sm text-white/85 leading-relaxed">
              Your prayers, partnership, and generosity turn dreams into opportunities. Each act of giving uplifts a soul, every project rebuilds a future, and every connection brings Africa closer to God’s vision of unity, peace, and prosperity.
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-xs font-medium rounded-md transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Join Our WhatsApp Community</span>
              </a>
              <button
                type="button"
                onClick={() => navigatePublic('get-involved')}
                className="px-4 py-2.5 bg-white/12 hover:bg-white/20 text-white text-xs font-medium rounded-md transition-colors"
              >
                Donate, Partner, or Invest
              </button>
            </div>
          </div>

          <div className="bg-[#FCF6E8] border border-[#E8D6A8] rounded-lg p-6 space-y-2">
            <p className="text-xs font-medium text-[#9A6F14]">Official Updates</p>
            <p className="text-sm text-[#475569]">
              Every post, photograph, video, and audio update published here is verified and shared directly by ETON staff.
            </p>
          </div>
        </aside>
      </div>

      {renderPageFlowNav('updates')}
    </div>
  );

  /* ---------------- 7. CONTACT ETON PAGE (PDF pages 24–25) ---------------- */
  const renderContactPage = () => (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
      <div>
        {renderPageHeader(
          'Contact ETON',
          'We’d Love to Hear from You',
          'At the Empowerment Transformational Outreach Network (ETON), we believe strong relationships begin with communication. Whether you’re a potential partner, donor, volunteer, or someone inspired by our mission — we’re here to connect, listen, and collaborate with you.'
        )}
        {renderSectionNav([
          { id: 'ct-touch', label: 'Get in Touch' },
          { id: 'ct-community', label: 'Join Our Community' },
          { id: 'ct-online', label: 'Connect Online' },
          { id: 'ct-message', label: 'Send Us a Message' },
          { id: 'ct-values', label: 'We Value Relationships' },
        ])}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div id="ct-touch" className="scroll-mt-24 bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#0B2545]">Get in Touch</h2>
            <div className="space-y-3 text-sm text-[#132033]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#9A6F14] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5B6B82]">Head Office</p>
                  <p>{sc.contactLocation}</p>
                </div>
              </div>
              {sc.officeHours && (
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#9A6F14] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#5B6B82]">Working Days</p>
                    <p>{sc.officeHours}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#9A6F14] mt-1 shrink-0" />
                <div className="space-y-0.5">
                  <p className="text-xs text-[#5B6B82]">Email</p>
                  <p>
                    <a href={`mailto:${sc.contactEmail}`} className="font-medium text-[#0B2545] hover:underline underline-offset-4">
                      {sc.contactEmail}
                    </a>
                  </p>
                  {sc.secondaryEmail && sc.secondaryEmail !== sc.contactEmail && (
                    <p>
                      <a href={`mailto:${sc.secondaryEmail}`} className="text-xs text-[#475569] hover:text-[#0B2545] hover:underline underline-offset-4">
                        {sc.secondaryEmail}
                      </a>
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#9A6F14] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-[#5B6B82]">Call / WhatsApp</p>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono tabular-nums text-[#0B2545] hover:underline underline-offset-4"
                  >
                    {sc.contactPhone}
                  </a>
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

          <div id="ct-community" className="scroll-mt-24 bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-3">
            <h2 className="font-display text-xl font-medium text-[#0B2545]">Join Our Community</h2>
            <p className="text-sm text-[#475569]">
              Stay connected with ETON members, partners, and community stories.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-xs font-medium rounded-md transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Connect on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => navigatePublic('get-involved')}
                className="px-4 py-2.5 border border-[#C3CDDC] hover:bg-[#EDF1F7] text-[#0B2545] text-xs font-medium rounded-md transition-colors"
              >
                Explore Ways to Get Involved
              </button>
            </div>
          </div>

          {activeSocialLinks.length > 0 && (
            <div id="ct-online" className="scroll-mt-24 bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-3">
              <h2 className="font-display text-xl font-medium text-[#0B2545]">Connect with ETON Online</h2>
              <ul className="divide-y divide-[#DDE3EC] text-sm">
                {activeSocialLinks.map((sl) => (
                  <li key={sl.platform} className="py-2.5 flex items-center justify-between gap-4">
                    <span className="text-[#5B6B82]">{sl.platform}</span>
                    <a
                      href={sl.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[#0B2545] hover:underline underline-offset-4 truncate"
                    >
                      {sl.handle}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div id="ct-values" className="scroll-mt-24 bg-[#FCF6E8] border border-[#E8D6A8] rounded-lg p-6">
            <h3 className="font-display text-lg font-medium text-[#0B2545]">We Value Relationships</h3>
            <p className="mt-2 text-sm text-[#475569] leading-relaxed">
              Every message, every prayer, and every partnership helps ETON move closer to its mission of creating a new creation that reflects God’s vision for the world. Your voice matters — let’s build a future of faith, unity, and empowerment together.
            </p>
          </div>
        </div>

        <div id="ct-message" className="scroll-mt-24 lg:col-span-7">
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

      {renderPageFlowNav('contact')}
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
          <h2 className="font-display text-2xl font-medium text-[#0B2545]">Leadership &amp; Team</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            Connect with the ETON team directly through our Contact page or WhatsApp community.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigatePublic('contact')}
              className="px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md transition-colors"
            >
              Contact ETON
            </button>
            {canEditCms && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('cms');
                  setViewMode('portal');
                }}
                className="px-5 py-2.5 border border-[#C3CDDC] bg-white hover:bg-[#EDF1F7] text-[#0B2545] text-sm font-medium rounded-md transition-colors"
              >
                Manage Team in CMS
              </button>
            )}
          </div>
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
        <div className="bg-white border border-[#DDE3EC] rounded-xl p-10 max-w-3xl mx-auto space-y-6">
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2545]">
              ETON Learning &amp; Personal Development
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] max-w-xl mx-auto">
              Create your lifelong ETON learning account to access discipleship, leadership, and entrepreneurship courses, track your progress, and build your Development Passport.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {sc.pillars.map((pillar) => (
              <div key={pillar.title} className="bg-[#F6F8FB] border border-[#DDE3EC] rounded-lg p-4">
                <h3 className="text-sm font-semibold text-[#0B2545]">{pillar.title.split('–')[0].trim()}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">{pillar.description}</p>
              </div>
            ))}
          </div>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            {currentUser ? (
              <button
                type="button"
                onClick={() => {
                  setActiveTab(canEditCms ? 'cms' : 'courses');
                  setViewMode('portal');
                }}
                className="px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md"
              >
                {canEditCms ? 'Manage Courses in CMS' : 'Open Learning Portal'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="px-5 py-2.5 bg-[#166534] hover:bg-[#14532D] text-white text-sm font-medium rounded-md"
                >
                  {t('createAccount')}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="px-5 py-2.5 border border-[#C3CDDC] bg-white hover:bg-[#EDF1F7] text-[#0B2545] text-sm font-medium rounded-md"
                >
                  {t('signIn')}
                </button>
              </>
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

      {visibleResources.length === 0 ? (
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-10 text-center max-w-2xl mx-auto">
          <h2 className="font-display text-2xl font-medium text-[#0B2545]">Explore ETON Programs</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            Discover our community programs, ongoing initiatives, and learning pathways across ETON Africa.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigatePublic('programs')}
              className="px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md"
            >
              Our Programs
            </button>
            <button
              type="button"
              onClick={() => navigatePublic('updates')}
              className="px-5 py-2.5 border border-[#C3CDDC] bg-white hover:bg-[#EDF1F7] text-[#0B2545] text-sm font-medium rounded-md"
            >
              Latest News &amp; Projects
            </button>
          </div>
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

          <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#475569]" aria-label="Primary">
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
              {visibleTeam.length > 0 && (
                <button type="button" onClick={() => { navigatePublic('team'); setMobileMenuOpen(false); }} className="text-left py-1">
                  {t('navTeam')}
                </button>
              )}
              {visibleResources.length > 0 && (
                <button type="button" onClick={() => { navigatePublic('resources'); setMobileMenuOpen(false); }} className="text-left py-1">
                  {t('knowledgeLibrary')}
                </button>
              )}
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
              Email:{' '}
              <a href={`mailto:${sc.contactEmail}`} className="hover:text-white underline-offset-2 hover:underline">
                {sc.contactEmail}
              </a>
              {sc.secondaryEmail && sc.secondaryEmail !== sc.contactEmail && (
                <>
                  {' '}·{' '}
                  <a href={`mailto:${sc.secondaryEmail}`} className="hover:text-white underline-offset-2 hover:underline">
                    {sc.secondaryEmail}
                  </a>
                </>
              )}
              {' '}· WhatsApp:{' '}
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="hover:text-white underline-offset-2 hover:underline">
                {sc.contactPhone}
              </a>
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/70">
              {sc.officeHours && <span>{sc.officeHours}</span>}
              {activeSocialLinks.map((sl) => (
                <a
                  key={sl.platform}
                  href={sl.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#E5C267] hover:text-white underline-offset-2 hover:underline"
                >
                  {sl.platform}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-white/80">
            <button type="button" onClick={() => navigatePublic('home')} className="hover:text-white">
              {t('navHome')}
            </button>
            <button type="button" onClick={() => navigatePublic('updates')} className="hover:text-white">
              {t('navUpdates')}
            </button>
            {visibleTeam.length > 0 && (
              <button type="button" onClick={() => navigatePublic('team')} className="hover:text-white">
                {t('navTeam')}
              </button>
            )}
            {visibleResources.length > 0 && (
              <button type="button" onClick={() => navigatePublic('resources')} className="hover:text-white">
                {t('knowledgeLibrary')}
              </button>
            )}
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

      {/* Photo Lightbox */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label="Close image preview"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full view"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] object-contain rounded-lg"
          />
        </div>
      )}
    </div>
  );
};
