import React, { useState } from 'react';
import { Trash2, Plus, CheckCircle2, ExternalLink, Upload } from 'lucide-react';
import { useEton } from '../../context/EtonContext';
import { Course, Entity, NewsEventItem, TeamMember } from '../../types/eton';
import { R2Folder, uploadImageToR2, uploadMediaToR2 } from '../../lib/r2Upload';

export const CmsEditorView: React.FC = () => {
  const {
    db,
    hasPermission,
    setViewMode,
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
  } = useEton();

  const [tab, setTab] = useState<'general' | 'entities' | 'team' | 'courses' | 'updates' | 'messages'>('general');
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [managingCourseId, setManagingCourseId] = useState<string | null>(null);
  const [lesTitle, setLesTitle] = useState('');
  const [lesDuration, setLesDuration] = useState('15 min');
  const [lesVideoUrl, setLesVideoUrl] = useState('');
  const [lesSummary, setLesSummary] = useState('');

  // General form state
  const [heroTitle, setHeroTitle] = useState(db.siteContent.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(db.siteContent.heroSubtitle);
  const [aboutHeading, setAboutHeading] = useState(db.siteContent.aboutHeading);
  const [aboutIntro, setAboutIntro] = useState(db.siteContent.aboutIntro);
  const [aboutMission, setAboutMission] = useState(db.siteContent.aboutMission);
  const [aboutVision, setAboutVision] = useState(db.siteContent.aboutVision);
  const [contactEmail, setContactEmail] = useState(db.siteContent.contactEmail);
  const [contactPhone, setContactPhone] = useState(db.siteContent.contactPhone);
  const [contactLocation, setContactLocation] = useState(db.siteContent.contactLocation);
  const [officeHours, setOfficeHours] = useState(db.siteContent.officeHours);
  const [heroImageUrl, setHeroImageUrl] = useState(db.siteContent.heroImageUrl);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  // New entity state
  const [entName, setEntName] = useState('');
  const [entShort, setEntShort] = useState('');
  const [entType, setEntType] = useState('Private Initiative');
  const [entTagline, setEntTagline] = useState('');
  const [entDesc, setEntDesc] = useState('');

  // New team state
  const [tmName, setTmName] = useState('');
  const [tmRole, setTmRole] = useState('');
  const [tmEntity, setTmEntity] = useState(db.entities[0]?.id || 'eton-org');
  const [tmBio, setTmBio] = useState('');
  const [tmImageUrl, setTmImageUrl] = useState('');

  // New course state
  const [cTitle, setCTitle] = useState('');
  const [cEntity, setCEntity] = useState(db.entities[0]?.id || 'eton-org');
  const [cCategory, setCCategory] = useState('Leadership');
  const [cDuration, setCDuration] = useState('4 Weeks');
  const [cInstructor, setCInstructor] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cImageUrl, setCImageUrl] = useState('');

  // New news/event state (supports Photo, Gallery, Video/YouTube, Audio)
  const [nTitle, setNTitle] = useState('');
  const [nKind, setNKind] = useState<NewsEventItem['kind']>('Project');
  const [nEntity, setNEntity] = useState(db.entities[0]?.id || 'eton-org');
  const [nDate, setNDate] = useState(new Date().toISOString().slice(0, 10));
  const [nLocation, setNLocation] = useState('Karengera Sector, Nyamasheke District, Rwanda');
  const [nSummary, setNSummary] = useState('');
  const [nMediaUrl, setNMediaUrl] = useState('');
  const [nGalleryUrls, setNGalleryUrls] = useState('');
  const [nVideoUrl, setNVideoUrl] = useState('');
  const [nAudioUrl, setNAudioUrl] = useState('');

  if (!hasPermission('cms_edit')) {
    return (
      <div className="bg-white border border-[#DDE3EC] rounded-lg p-8 text-sm text-[#475569]">
        Website CMS editing requires the Website CMS Editor permission from the Founder &amp; CEO.
      </div>
    );
  }

  const flash = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 3200);
  };

  const handleR2Upload = async (
    file: File | undefined,
    folder: R2Folder,
    onSuccess: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingSlot(folder);
    setUploadNotice(null);
    const res = await uploadImageToR2(file, folder);
    setUploadingSlot(null);
    if (res.ok && res.publicUrl) {
      onSuccess(res.publicUrl);
      flash('Uploaded image to Cloudflare R2.');
    } else {
      setUploadNotice(res.error || 'Unable to upload image right now.');
    }
  };

  const handleR2MediaUpload = async (
    file: File | undefined,
    folder: R2Folder,
    kind: 'image' | 'video' | 'audio',
    slotKey: string,
    onSuccess: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingSlot(slotKey);
    setUploadNotice(null);
    const res = await uploadMediaToR2(file, folder, kind);
    setUploadingSlot(null);
    if (res.ok && res.publicUrl) {
      onSuccess(res.publicUrl);
      flash(`Uploaded ${kind} to Cloudflare R2.`);
    } else {
      setUploadNotice(res.error || `Unable to upload ${kind} right now.`);
    }
  };

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent({
      heroTitle,
      heroSubtitle,
      heroImageUrl: heroImageUrl.trim() || db.siteContent.heroImageUrl,
      aboutHeading,
      aboutIntro,
      aboutMission,
      aboutVision,
      contactEmail,
      contactPhone,
      contactLocation,
      officeHours,
    });
    flash('Public website copy updated live.');
  };

  const handleAddEntity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entName.trim()) return;
    const entity: Entity = {
      id: `eton-${Date.now()}`,
      name: entName.trim(),
      shortName: entShort.trim() || entName.trim().slice(0, 14),
      legalType: entType.trim() || 'Affiliated Entity',
      tagline: entTagline.trim() || 'Independent ETON institution.',
      description: entDesc.trim() || 'Managed under unified digital identity with independent operations.',
      whyItExists: entDesc.trim() || 'Managed under unified digital identity with independent operations.',
      contribution: entTagline.trim() || 'Contributing to the shared ETON Africa vision.',
      focusAreas: ['Capacity Building'],
      location: 'Karengera Sector, Nyamasheke District, Western Province, Rwanda',
      established: '',
      visiblePublicly: true,
    };
    saveEntity(entity);
    setEntName(''); setEntShort(''); setEntTagline(''); setEntDesc('');
    flash('Affiliated entity added to live site.');
  };

  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tmName.trim() || !tmRole.trim()) return;
    const initials = tmName
      .trim()
      .split(/\s+/)
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const member: TeamMember = {
      id: `tm-${Date.now()}`,
      name: tmName.trim(),
      role: tmRole.trim(),
      entityId: tmEntity,
      bio: tmBio.trim() || 'Serving across the ETON Ecosystem.',
      imageUrl: tmImageUrl.trim() || undefined,
      initials,
      email: `${tmName.trim().toLowerCase().replace(/\s+/g, '.')}@etonafrica.org`,
      visiblePublicly: true,
    };
    saveTeamMember(member);
    setTmName(''); setTmRole(''); setTmBio(''); setTmImageUrl('');
    flash('Team member published to website.');
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    const course: Course = {
      id: `crs-${Date.now()}`,
      title: cTitle.trim(),
      entityId: cEntity,
      category: cCategory,
      level: 'Foundation',
      duration: cDuration,
      instructor: cInstructor.trim() || 'ETON Faculty',
      description: cDesc.trim() || 'Practical module-based training inside the ETON Ecosystem.',
      outcomes: ['Apply structured concepts in a real community or enterprise context'],
      imageUrl: cImageUrl.trim() || undefined,
      publiclyListed: true,
      enrollmentCount: 1,
      certificateTitle: `Certificate in ${cTitle.trim()}`,
      lessons: [
        {
          id: `les-${Date.now()}-1`,
          title: 'Introduction & Practical Objectives',
          format: 'Reading',
          duration: '15 min',
          summary: 'Overview of learning expectations and passport evidence requirements.',
          content: 'Welcome to this course. Review the practical outcomes and connect with peers inside your entity chat channel.',
        },
      ],
    };
    saveCourse(course);
    setCTitle(''); setCInstructor(''); setCDesc(''); setCImageUrl('');
    flash('Course published to public catalog (login required to open).');
  };

  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nTitle.trim()) return;
    const extraGallery = nGalleryUrls
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    const primaryImage = nMediaUrl.trim() || extraGallery[0] || undefined;
    const gallery = Array.from(new Set([primaryImage, ...extraGallery].filter(Boolean) as string[]));
    const video = nVideoUrl.trim() || undefined;
    const audio = nAudioUrl.trim() || undefined;
    const isYouTube = Boolean(video && /(youtube\.com|youtu\.be)/i.test(video));
    const mediaType: NewsEventItem['mediaType'] = video
      ? isYouTube
        ? 'youtube'
        : 'video'
      : audio
        ? 'audio'
        : primaryImage
          ? 'image'
          : undefined;
    const item: NewsEventItem = {
      id: `ne-${Date.now()}`,
      title: nTitle.trim(),
      kind: nKind,
      entityId: nEntity,
      date: nDate,
      location: nLocation.trim() || 'Karengera Sector, Nyamasheke District, Rwanda',
      summary: nSummary.trim(),
      mediaUrl: primaryImage,
      mediaUrls: gallery.length > 0 ? gallery : undefined,
      mediaType,
      videoUrl: video,
      audioUrl: audio,
      published: true,
    };
    saveNewsEvent(item);
    setNTitle('');
    setNSummary('');
    setNMediaUrl('');
    setNGalleryUrls('');
    setNVideoUrl('');
    setNAudioUrl('');
    flash('Update published to Latest News & Ongoing Projects.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#9A6F14]">Live Content Management</p>
          <h1 className="font-display text-3xl font-medium text-[#0B2545]">Website CMS</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Changes saved here immediately update the public landing page, entities, team directory, and public course catalog.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setViewMode('public')}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#C3CDDC] bg-white hover:bg-[#EDF1F7] text-xs font-medium text-[#0B2545] rounded-md self-start whitespace-nowrap shrink-0"
        >
          <span>Preview Public Site</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      {savedToast && (
        <div className="flex items-center gap-2 p-3 rounded-md bg-[#ECFDF3] border border-[#BBF7D0] text-sm text-[#0B2545]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      {uploadNotice && (
        <div className="p-3 rounded-md bg-[#FCF6E8] border border-[#E8D6A8] text-sm text-[#132033]">
          {uploadNotice}
        </div>
      )}

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EDF1F7] rounded-md">
        {(
          [
            ['general', 'Hero & About'],
            ['entities', `Institutions (${db.entities.length})`],
            ['team', `Team (${db.team.length})`],
            ['courses', `Courses (${db.courses.length})`],
            ['updates', `News & Projects (${db.newsEvents.length})`],
            ['messages', `Messages (${db.contactMessages.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 ${
              tab === id ? 'bg-white text-[#0B2545] shadow-xs' : 'text-[#475569]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <form onSubmit={handleSaveGeneral} className="bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Hero Headline</label>
              <input type="text" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Hero Subtitle</label>
              <textarea rows={2} value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} className="w-full p-3 border border-[#C3CDDC] rounded-md text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Hero Image URL (Cloudflare R2)</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={heroImageUrl}
                  onChange={(e) => setHeroImageUrl(e.target.value)}
                  placeholder="https://media.yourdomain.com/eton/hero/..."
                  className="flex-1 h-10 px-3 border border-[#C3CDDC] rounded-md text-sm font-mono"
                />
                <label className="h-10 px-4 inline-flex items-center justify-center gap-1.5 border border-[#C3CDDC] bg-[#F6F8FB] hover:bg-[#EDF1F7] rounded-md text-xs font-medium text-[#0B2545] cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingSlot === 'hero' ? 'Uploading…' : 'Upload to R2'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      void handleR2Upload(f, 'hero', setHeroImageUrl);
                    }}
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Who We Are Heading</label>
              <input type="text" value={aboutHeading} onChange={(e) => setAboutHeading(e.target.value)} className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Who We Are Intro</label>
              <textarea rows={2} value={aboutIntro} onChange={(e) => setAboutIntro(e.target.value)} className="w-full p-3 border border-[#C3CDDC] rounded-md text-sm" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">Mission</label>
                <textarea rows={2} value={aboutMission} onChange={(e) => setAboutMission(e.target.value)} className="w-full p-3 border border-[#C3CDDC] rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">Vision</label>
                <textarea rows={2} value={aboutVision} onChange={(e) => setAboutVision(e.target.value)} className="w-full p-3 border border-[#C3CDDC] rounded-md text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#DDE3EC]">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">Contact Email</label>
                <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">Contact Phone</label>
                <input type="text" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">Location</label>
                <input type="text" value={contactLocation} onChange={(e) => setContactLocation(e.target.value)} className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">Working Days / Office Hours</label>
                <input type="text" value={officeHours} onChange={(e) => setOfficeHours(e.target.value)} placeholder="Monday – Friday (5 working days per week)" className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              </div>
            </div>
          </div>
          <button type="submit" className="px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md">
            Save Public Website Copy
          </button>
        </form>
      )}

      {tab === 'entities' && (
        <div className="space-y-5">
          <form onSubmit={handleAddEntity} className="bg-white border border-[#DDE3EC] rounded-lg p-5 space-y-3">
            <h2 className="font-display text-lg font-medium text-[#0B2545]">Add Affiliated Company / Entity</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" required value={entName} onChange={(e) => setEntName(e.target.value)} placeholder="Legal entity name" className="h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              <input type="text" value={entShort} onChange={(e) => setEntShort(e.target.value)} placeholder="Short tab label" className="h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              <input type="text" value={entType} onChange={(e) => setEntType(e.target.value)} placeholder="Legal type" className="h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            </div>
            <input type="text" value={entTagline} onChange={(e) => setEntTagline(e.target.value)} placeholder="Short tagline" className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            <input type="text" value={entDesc} onChange={(e) => setEntDesc(e.target.value)} placeholder="Brief institutional description" className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B2545] text-white text-xs font-medium rounded-md">
              <Plus className="w-4 h-4" /> Add Entity
            </button>
          </form>

          <div className="bg-white border border-[#DDE3EC] rounded-lg divide-y divide-[#DDE3EC]">
            {db.entities.map((ent) => (
              <div key={ent.id} className="p-5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 min-w-0">
                  {ent.logoUrl && (
                    <div
                      className={`w-14 h-14 rounded-md border border-[#DDE3EC] shrink-0 overflow-hidden flex items-center justify-center p-1 ${
                        ent.id === 'eton-united-fc' ? 'bg-black' : ent.id === 'eton-org' ? 'bg-[#FBF6EE]' : 'bg-white'
                      }`}
                    >
                      <img src={ent.logoUrl} alt={ent.name} className="max-w-full max-h-full object-contain" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-[#0B2545]">{ent.name}</p>
                    <p className="text-xs text-[#5B6B82]">
                      {[ent.legalType, ent.location, ent.established ? `Est. ${ent.established}` : ''].filter(Boolean).join(' · ')}
                    </p>
                    <p className="text-sm text-[#475569] mt-1">{ent.tagline}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => saveEntity({ ...ent, visiblePublicly: !ent.visiblePublicly })}
                    className="px-3 py-1.5 border border-[#C3CDDC] rounded text-xs font-medium"
                  >
                    {ent.visiblePublicly ? 'Visible' : 'Hidden'}
                  </button>
                  {db.entities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteEntity(ent.id)}
                      aria-label={`Remove ${ent.name}`}
                      className="p-2 text-[#5B6B82] hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'team' && (
        <div className="space-y-5">
          <form onSubmit={handleAddTeam} className="bg-white border border-[#DDE3EC] rounded-lg p-5 space-y-3">
            <h2 className="font-display text-lg font-medium text-[#0B2545]">Add Team Member</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" required value={tmName} onChange={(e) => setTmName(e.target.value)} placeholder="Full name" className="h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              <input type="text" required value={tmRole} onChange={(e) => setTmRole(e.target.value)} placeholder="Role / Title" className="h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              <select value={tmEntity} onChange={(e) => setTmEntity(e.target.value)} className="h-10 px-3 bg-white border border-[#C3CDDC] rounded-md text-sm">
                {db.entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <input type="text" value={tmBio} onChange={(e) => setTmBio(e.target.value)} placeholder="Short leadership biography" className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={tmImageUrl}
                onChange={(e) => setTmImageUrl(e.target.value)}
                placeholder="Portrait URL (optional — Cloudflare R2)"
                className="flex-1 h-10 px-3 border border-[#C3CDDC] rounded-md text-sm font-mono"
              />
              <label className="h-10 px-4 inline-flex items-center justify-center gap-1.5 border border-[#C3CDDC] bg-[#F6F8FB] hover:bg-[#EDF1F7] rounded-md text-xs font-medium text-[#0B2545] cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingSlot === 'team' ? 'Uploading…' : 'Upload to R2'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    void handleR2Upload(f, 'team', setTmImageUrl);
                  }}
                />
              </label>
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B2545] text-white text-xs font-medium rounded-md">
              <Plus className="w-4 h-4" /> Add Member
            </button>
          </form>

          <div className="bg-white border border-[#DDE3EC] rounded-lg divide-y divide-[#DDE3EC]">
            {db.team.map((m) => (
              <div key={m.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-[#0B2545]">{m.name} — <span className="font-normal text-[#475569]">{m.role}</span></p>
                  <p className="text-sm text-[#475569] mt-1">{m.bio}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => saveTeamMember({ ...m, visiblePublicly: !m.visiblePublicly })}
                    className="px-3 py-1.5 border border-[#C3CDDC] rounded text-xs font-medium"
                  >
                    {m.visiblePublicly ? 'Visible' : 'Hidden'}
                  </button>
                  <button type="button" onClick={() => deleteTeamMember(m.id)} aria-label={`Remove ${m.name}`} className="p-2 text-[#5B6B82] hover:text-red-700">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div className="space-y-5">
          <form onSubmit={handleAddCourse} className="bg-white border border-[#DDE3EC] rounded-lg p-5 space-y-3">
            <h2 className="font-display text-lg font-medium text-[#0B2545]">Publish New Course</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input type="text" required value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Course title" className="sm:col-span-2 h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              <select value={cEntity} onChange={(e) => setCEntity(e.target.value)} className="h-10 px-3 bg-white border border-[#C3CDDC] rounded-md text-sm">
                {db.entities.map((e) => <option key={e.id} value={e.id}>{e.shortName}</option>)}
              </select>
              <input type="text" value={cDuration} onChange={(e) => setCDuration(e.target.value)} placeholder="Duration" className="h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" value={cCategory} onChange={(e) => setCCategory(e.target.value)} placeholder="Category" className="h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              <input type="text" value={cInstructor} onChange={(e) => setCInstructor(e.target.value)} placeholder="Instructor name" className="h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            </div>
            <input type="text" value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder="Course overview" className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={cImageUrl}
                onChange={(e) => setCImageUrl(e.target.value)}
                placeholder="Course cover URL (optional — Cloudflare R2)"
                className="flex-1 h-10 px-3 border border-[#C3CDDC] rounded-md text-sm font-mono"
              />
              <label className="h-10 px-4 inline-flex items-center justify-center gap-1.5 border border-[#C3CDDC] bg-[#F6F8FB] hover:bg-[#EDF1F7] rounded-md text-xs font-medium text-[#0B2545] cursor-pointer whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingSlot === 'courses' ? 'Uploading…' : 'Upload to R2'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    void handleR2Upload(f, 'courses', setCImageUrl);
                  }}
                />
              </label>
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B2545] text-white text-xs font-medium rounded-md">
              <Plus className="w-4 h-4" /> Publish Course
            </button>
          </form>

          <div className="bg-white border border-[#DDE3EC] rounded-lg divide-y divide-[#DDE3EC]">
            {db.courses.map((c) => {
              const isManaging = managingCourseId === c.id;
              return (
                <div key={c.id} className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-[#0B2545]">{c.title}</p>
                      <p className="text-xs text-[#5B6B82]">{c.category} · {c.level} · {c.duration} · {c.lessons.length} modules</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setManagingCourseId(isManaging ? null : c.id)}
                        className="px-3 py-1.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded text-xs font-medium text-[#0B2545]"
                      >
                        {isManaging ? 'Hide Lessons' : 'YouTube & Lessons'}
                      </button>
                      <button
                        type="button"
                        onClick={() => saveCourse({ ...c, publiclyListed: !c.publiclyListed })}
                        className="px-3 py-1.5 border border-[#C3CDDC] rounded text-xs font-medium"
                      >
                        {c.publiclyListed ? 'Listed Publicly' : 'Internal Only'}
                      </button>
                      <button type="button" onClick={() => deleteCourse(c.id)} aria-label={`Delete ${c.title}`} className="p-2 text-[#5B6B82] hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isManaging && (
                    <div className="pt-4 border-t border-[#DDE3EC] space-y-4">
                      <div className="divide-y divide-[#DDE3EC] border border-[#DDE3EC] rounded-md bg-[#F6F8FB]">
                        {c.lessons.map((les) => (
                          <div key={les.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div className="min-w-0">
                              <p className="font-medium text-[#132033] truncate">
                                {les.title} <span className="font-normal text-[#5B6B82]">({les.format} · {les.duration})</span>
                              </p>
                              {les.videoUrl && <p className="font-mono text-[11px] text-[#9A6F14] truncate">{les.videoUrl}</p>}
                            </div>
                            <button type="button" onClick={() => deleteCourseLesson(c.id, les.id)} className="text-[#5B6B82] hover:text-red-700 shrink-0" aria-label={`Remove ${les.title}`}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          value={lesTitle}
                          onChange={(e) => setLesTitle(e.target.value)}
                          placeholder="Lesson title"
                          className="h-9 px-3 border border-[#C3CDDC] rounded-md text-xs"
                        />
                        <input
                          type="text"
                          value={lesVideoUrl}
                          onChange={(e) => setLesVideoUrl(e.target.value)}
                          placeholder="YouTube URL (public or unlisted)"
                          className="h-9 px-3 border border-[#C3CDDC] rounded-md text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={lesDuration}
                          onChange={(e) => setLesDuration(e.target.value)}
                          placeholder="Duration (e.g. 14 min)"
                          className="h-9 px-3 border border-[#C3CDDC] rounded-md text-xs"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={lesSummary}
                          onChange={(e) => setLesSummary(e.target.value)}
                          placeholder="Short lesson summary / reflection prompt"
                          className="flex-1 h-9 px-3 border border-[#C3CDDC] rounded-md text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!lesTitle.trim()) return;
                            addCourseLesson(c.id, {
                              title: lesTitle.trim(),
                              format: lesVideoUrl.trim() ? 'Video' : 'Reading',
                              duration: lesDuration.trim() || '15 min',
                              summary: lesSummary.trim() || 'Watch the lesson and record your key takeaway.',
                              content: lesSummary.trim() || 'Review this module carefully before marking it complete.',
                              videoUrl: lesVideoUrl.trim() || undefined,
                            });
                            setLesTitle('');
                            setLesVideoUrl('');
                            setLesSummary('');
                            flash('Lesson added to course.');
                          }}
                          className="h-9 px-4 bg-[#0B2545] text-white text-xs font-medium rounded-md whitespace-nowrap"
                        >
                          Add Lesson
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'updates' && (
        <div className="space-y-5">
          <form onSubmit={handleAddNews} className="bg-white border border-[#DDE3EC] rounded-lg p-5 space-y-4">
            <div>
              <h2 className="font-display text-lg font-medium text-[#0B2545]">Post News, Project, Photo, Video, or Audio</h2>
              <p className="text-xs text-[#5B6B82] mt-0.5">
                Supports single or multi-photo galleries, YouTube or Cloudflare R2 videos, and MP3/M4A/OGG/WAV audio stories.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input type="text" required value={nTitle} onChange={(e) => setNTitle(e.target.value)} placeholder="Headline" className="sm:col-span-2 h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
              <select value={nKind} onChange={(e) => setNKind(e.target.value as NewsEventItem['kind'])} className="h-10 px-3 bg-white border border-[#C3CDDC] rounded-md text-sm">
                <option value="Project">Project</option>
                <option value="News">News</option>
                <option value="Photo">Photo</option>
                <option value="Video">Video</option>
                <option value="Audio">Audio</option>
                <option value="Update">Update</option>
              </select>
              <input type="date" value={nDate} onChange={(e) => setNDate(e.target.value)} className="h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={nEntity} onChange={(e) => setNEntity(e.target.value)} className="h-10 px-3 bg-white border border-[#C3CDDC] rounded-md text-sm">
                {db.entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <input type="text" value={nLocation} onChange={(e) => setNLocation(e.target.value)} placeholder="Location" className="sm:col-span-2 h-10 px-3 border border-[#C3CDDC] rounded-md text-sm" />
            </div>
            <textarea rows={2} required value={nSummary} onChange={(e) => setNSummary(e.target.value)} placeholder="Story, project summary, or reflection notes" className="w-full p-3 border border-[#C3CDDC] rounded-md text-sm" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[#DDE3EC]">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#475569]">Cover Photo URL (R2)</label>
                <div className="flex gap-2">
                  <input type="text" value={nMediaUrl} onChange={(e) => setNMediaUrl(e.target.value)} placeholder="https://media.../photo.jpg" className="flex-1 min-w-0 h-9 px-2.5 border border-[#C3CDDC] rounded-md text-xs font-mono" />
                  <label className="h-9 px-2.5 inline-flex items-center justify-center gap-1 border border-[#C3CDDC] bg-[#F6F8FB] hover:bg-[#EDF1F7] rounded-md text-xs font-medium text-[#0B2545] cursor-pointer whitespace-nowrap shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingSlot === 'upd-img' ? '…' : 'Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        void handleR2MediaUpload(f, 'updates', 'image', 'upd-img', setNMediaUrl);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#475569]">Video URL (YouTube or R2 MP4)</label>
                <div className="flex gap-2">
                  <input type="text" value={nVideoUrl} onChange={(e) => setNVideoUrl(e.target.value)} placeholder="YouTube or .mp4 URL" className="flex-1 min-w-0 h-9 px-2.5 border border-[#C3CDDC] rounded-md text-xs font-mono" />
                  <label className="h-9 px-2.5 inline-flex items-center justify-center gap-1 border border-[#C3CDDC] bg-[#F6F8FB] hover:bg-[#EDF1F7] rounded-md text-xs font-medium text-[#0B2545] cursor-pointer whitespace-nowrap shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingSlot === 'upd-vid' ? '…' : 'Video'}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        void handleR2MediaUpload(f, 'updates', 'video', 'upd-vid', setNVideoUrl);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#475569]">Audio URL (R2 MP3 / M4A / OGG)</label>
                <div className="flex gap-2">
                  <input type="text" value={nAudioUrl} onChange={(e) => setNAudioUrl(e.target.value)} placeholder="https://media.../story.mp3" className="flex-1 min-w-0 h-9 px-2.5 border border-[#C3CDDC] rounded-md text-xs font-mono" />
                  <label className="h-9 px-2.5 inline-flex items-center justify-center gap-1 border border-[#C3CDDC] bg-[#F6F8FB] hover:bg-[#EDF1F7] rounded-md text-xs font-medium text-[#0B2545] cursor-pointer whitespace-nowrap shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingSlot === 'upd-aud' ? '…' : 'Audio'}</span>
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/ogg,audio/wav,audio/webm"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        void handleR2MediaUpload(f, 'updates', 'audio', 'upd-aud', setNAudioUrl);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">Additional Gallery Photo URLs (optional, one per line)</label>
              <textarea rows={2} value={nGalleryUrls} onChange={(e) => setNGalleryUrls(e.target.value)} placeholder="https://media.../photo-2.jpg" className="w-full p-2.5 border border-[#C3CDDC] rounded-md text-xs font-mono" />
            </div>

            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#166534] hover:bg-[#14532D] text-white text-xs font-medium rounded-md">
              <Plus className="w-4 h-4" /> Publish Update
            </button>
          </form>

          <div className="bg-white border border-[#DDE3EC] rounded-lg divide-y divide-[#DDE3EC]">
            {db.newsEvents.length === 0 ? (
              <p className="p-6 text-sm text-[#5B6B82]">No news or project updates published yet. Use the form above to add photos, videos, or audio stories.</p>
            ) : db.newsEvents.map((item) => (
              <div key={item.id} className="p-5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-[#5B6B82]">
                    {[item.kind, item.mediaType ? item.mediaType.toUpperCase() : '', item.date, item.location].filter(Boolean).join(' · ')}
                  </p>
                  <p className="font-medium text-[#0B2545] mt-0.5">{item.title}</p>
                  <p className="text-sm text-[#475569] mt-1">{item.summary}</p>
                  <p className="text-[11px] font-mono text-[#5B6B82] mt-1">
                    {[
                      item.mediaUrls?.length ? `${item.mediaUrls.length} photo(s)` : item.mediaUrl ? '1 photo' : '',
                      item.videoUrl ? 'Video attached' : '',
                      item.audioUrl ? 'Audio attached' : '',
                    ].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <button type="button" onClick={() => deleteNewsEvent(item.id)} aria-label={`Delete ${item.title}`} className="p-2 text-[#5B6B82] hover:text-red-700 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <div className="bg-white border border-[#DDE3EC] rounded-lg divide-y divide-[#DDE3EC]">
          {db.contactMessages.length === 0 ? (
            <p className="p-8 text-sm text-[#5B6B82] text-center">No direct messages submitted from the Contact ETON page yet.</p>
          ) : db.contactMessages.map((msg) => (
            <div key={msg.id} className="p-5 space-y-1.5">
              <p className="text-xs text-[#5B6B82] font-mono tabular-nums">{msg.submittedAt} · {msg.email}</p>
              <p className="font-medium text-[#0B2545]">{msg.subject} <span className="font-normal text-[#475569]">— {msg.name}</span></p>
              <p className="text-sm text-[#132033] leading-relaxed">{msg.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
