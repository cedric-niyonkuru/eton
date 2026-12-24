import React, { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Library,
  MessageSquare,
  FileBadge2,
  ClipboardCheck,
  Shield,
  SlidersHorizontal,
  Globe,
  LogOut,
  Menu,
  X,
  ArrowRight,
} from 'lucide-react';
import { useEton, WorkspaceTab } from '../../context/EtonContext';
import { CoursesView } from './CoursesView';
import { LibraryView } from './LibraryView';
import { ChatsView } from './ChatsView';
import { PassportView } from './PassportView';
import { MentorshipView } from './MentorshipView';
import { FounderConsoleView } from './FounderConsoleView';
import { CmsEditorView } from './CmsEditorView';

export const PortalLayout: React.FC = () => {
  const {
    db,
    lang,
    setLang,
    t,
    currentUser,
    activeTab,
    setActiveTab,
    activeEntityFilter,
    setActiveEntityFilter,
    setSelectedCourseId,
    setViewMode,
    logout,
    hasPermission,
    getEntityName,
  } = useEton();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (!currentUser) return null;

  const isFounder = hasPermission('founder_admin');
  const canMentor = hasPermission('mentor_staff') || hasPermission('field_verify');
  const canCms = hasPermission('cms_edit');

  const pendingCount = db.pendingRequests.filter((r) => r.status === 'pending').length;

  const allNavItems: { id: WorkspaceTab; label: string; icon: React.ReactNode; show: boolean; badge?: number }[] = [
    { id: 'overview', label: t('workspaceDashboard'), icon: <LayoutDashboard className="w-4 h-4 shrink-0" />, show: true },
    { id: 'courses', label: t('workspaceCourses'), icon: <BookOpen className="w-4 h-4 shrink-0" />, show: true },
    { id: 'library', label: t('workspaceLibrary'), icon: <Library className="w-4 h-4 shrink-0" />, show: true },
    { id: 'chats', label: t('workspaceChats'), icon: <MessageSquare className="w-4 h-4 shrink-0" />, show: hasPermission('chat') },
    { id: 'passport', label: t('workspacePassport'), icon: <FileBadge2 className="w-4 h-4 shrink-0" />, show: true },
    { id: 'mentorship', label: t('workspaceMentorship'), icon: <ClipboardCheck className="w-4 h-4 shrink-0" />, show: canMentor },
    { id: 'founder', label: t('workspaceFounder'), icon: <Shield className="w-4 h-4 shrink-0" />, show: isFounder, badge: pendingCount },
    { id: 'cms', label: t('workspaceCms'), icon: <SlidersHorizontal className="w-4 h-4 shrink-0" />, show: canCms },
  ];
  const navItems = allNavItems.filter((item) => item.show);

  const authorizedEntities = isFounder
    ? db.entities
    : db.entities.filter((e) => currentUser.entityIds.includes(e.id));

  const enrolledCourses = db.courses.filter((c) => currentUser.enrolledCourseIds.includes(c.id));
  const totalLessons = enrolledCourses.reduce((acc, c) => acc + c.lessons.length, 0);
  const doneLessons = enrolledCourses.reduce(
    (acc, c) => acc + c.lessons.filter((l) => currentUser.completedLessonIds.includes(l.id)).length,
    0
  );

  const renderOverview = () => (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DDE3EC] pb-6">
        <div>
          <p className="font-mono text-xs text-[#9A6F14]">
            {currentUser.identityCode} · {currentUser.relationshipLabel}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[#0B2545]">
            Welcome back, {currentUser.name === 'Founder & CEO' ? 'Founder & CEO' : currentUser.name.split(' ')[0]}
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">{currentUser.employmentNote}</p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('passport')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#C3CDDC] hover:bg-[#EDF1F7] text-sm font-medium text-[#0B2545] rounded-md self-start whitespace-nowrap shrink-0"
        >
          <span>Open Development Passport</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Measured KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-5">
          <p className="text-xs text-[#5B6B82]">Current Stage</p>
          <p className="mt-2 font-display text-lg font-medium text-[#0B2545] leading-snug">
            {currentUser.passport.currentStage}
          </p>
        </div>
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-5">
          <p className="text-xs text-[#5B6B82]">Modules Completed</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#0B2545] tabular-nums">
            {doneLessons} / {totalLessons}
          </p>
        </div>
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-5">
          <p className="text-xs text-[#5B6B82]">Authorized Entities</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#0B2545] tabular-nums">
            {authorizedEntities.length}
          </p>
        </div>
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-5">
          <p className="text-xs text-[#5B6B82]">Certificates Earned</p>
          <p className="mt-2 font-mono text-2xl font-medium text-[#0B2545] tabular-nums">
            {currentUser.passport.certificates.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Enrolled Courses */}
        <section className="lg:col-span-7 bg-white border border-[#DDE3EC] rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-xl font-medium text-[#0B2545]">My Active Courses</h2>
            <button
              type="button"
              onClick={() => {
                setSelectedCourseId(null);
                setActiveTab('courses');
              }}
              className="text-xs font-medium text-[#0B2545] hover:underline underline-offset-4"
            >
              View all courses
            </button>
          </div>
          {enrolledCourses.length === 0 ? (
            <p className="text-sm text-[#475569] py-4">
              You are not enrolled in any courses yet. Browse your authorized entity catalog to start learning.
            </p>
          ) : (
            <div className="divide-y divide-[#DDE3EC] border-t border-[#DDE3EC]">
              {enrolledCourses.map((c) => {
                const done = c.lessons.filter((l) => currentUser.completedLessonIds.includes(l.id)).length;
                return (
                  <div key={c.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0B2545] truncate">{c.title}</p>
                      <p className="text-xs text-[#5B6B82]">
                        {getEntityName(c.entityId)} · {done}/{c.lessons.length} modules done
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourseId(c.id);
                        setActiveTab('courses');
                      }}
                      className="px-3.5 py-1.5 text-xs font-medium bg-[#0B2545] text-white rounded-md whitespace-nowrap shrink-0"
                    >
                      Open
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Next Targets & Role Governance Shortcut */}
        <section className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#DDE3EC] rounded-lg p-6">
            <h2 className="font-display text-xl font-medium text-[#0B2545]">Next Development Targets</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#132033]">
              {currentUser.passport.nextTargets.map((target, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-[#9A6F14] mt-0.5 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{target}</span>
                </li>
              ))}
            </ul>
          </div>

          {isFounder && (
            <div className="bg-[#0B2545] text-white rounded-lg p-6">
              <p className="font-mono text-xs text-[#E5C267]">Founder &amp; CEO Action Queue</p>
              <p className="mt-2 font-display text-xl font-medium">
                {pendingCount} pending account {pendingCount === 1 ? 'request' : 'requests'}
              </p>
              <p className="mt-1.5 text-xs text-white/80 leading-relaxed">
                Approve new members, promote students to staff, or edit live public website CMS content.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('founder')}
                  className="px-4 py-2 bg-white text-[#0B2545] text-xs font-medium rounded-md whitespace-nowrap"
                >
                  Open Founder Console
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('cms')}
                  className="px-4 py-2 border border-white/30 text-white text-xs font-medium rounded-md hover:bg-white/10 whitespace-nowrap"
                >
                  Edit Website CMS
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#DDE3EC]">
      <div className="px-5 h-16 flex items-center justify-between border-b border-[#DDE3EC]">
        <button
          type="button"
          onClick={() => setViewMode('public')}
          className="font-display text-lg font-semibold text-[#0B2545] whitespace-nowrap"
        >
          {t('brand')}
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 text-[#475569]"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Entity Scope Switcher */}
      <div className="px-4 py-4 border-b border-[#DDE3EC]">
        <label htmlFor="entity-scope" className="block text-xs font-medium text-[#5B6B82] mb-1.5">
          {t('entityScope')}
        </label>
        <select
          id="entity-scope"
          value={activeEntityFilter}
          onChange={(e) => setActiveEntityFilter(e.target.value)}
          className="w-full h-9 px-2.5 bg-[#F6F8FB] border border-[#C3CDDC] rounded-md text-xs font-medium text-[#132033]"
        >
          <option value="all">{t('allAuthorizedEntities')} ({authorizedEntities.length})</option>
          {authorizedEntities.map((ent) => (
            <option key={ent.id} value={ent.id}>{ent.name}</option>
          ))}
        </select>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Workspace">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                if (item.id !== 'courses') setSelectedCourseId(null);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive ? 'bg-[#0B2545] text-white' : 'text-[#475569] hover:bg-[#EDF1F7] hover:text-[#132033]'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`font-mono text-xs tabular-nums ${isActive ? 'text-white' : 'text-[#9A6F14]'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom controls */}
      <div className="p-4 border-t border-[#DDE3EC] space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#5B6B82]">{t('languageLabel')}</span>
          <div className="inline-flex p-0.5 bg-[#EDF1F7] rounded">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-0.5 rounded font-medium ${lang === 'en' ? 'bg-white text-[#0B2545]' : 'text-[#475569]'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('rw')}
              className={`px-2 py-0.5 rounded font-medium ${lang === 'rw' ? 'bg-white text-[#0B2545]' : 'text-[#475569]'}`}
            >
              RW
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setViewMode('public')}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#132033] border border-[#C3CDDC] rounded-md hover:bg-[#EDF1F7]"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{t('backToWebsite')}</span>
        </button>

        <div className="pt-2 border-t border-[#DDE3EC] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#132033] truncate">{currentUser.name}</p>
            <p className="text-[11px] text-[#5B6B82] truncate">{currentUser.relationshipLabel}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label={t('signOut')}
            title={t('signOut')}
            className="p-2 rounded-md text-[#475569] hover:text-[#132033] hover:bg-[#EDF1F7] shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close navigation"
            className="flex-1 bg-black/40"
            onClick={() => setMobileNavOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-[#DDE3EC] px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="p-2 -ml-2 text-[#132033]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display text-base font-semibold text-[#0B2545] truncate">
              {t('brand')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setViewMode('public')}
            className="text-xs font-medium text-[#0B2545] whitespace-nowrap shrink-0"
          >
            {t('backToWebsite')}
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'courses' && <CoursesView />}
          {activeTab === 'library' && <LibraryView />}
          {activeTab === 'chats' && <ChatsView />}
          {activeTab === 'passport' && <PassportView />}
          {activeTab === 'mentorship' && <MentorshipView />}
          {activeTab === 'founder' && <FounderConsoleView />}
          {activeTab === 'cms' && <CmsEditorView />}
        </main>
      </div>
    </div>
  );
};
