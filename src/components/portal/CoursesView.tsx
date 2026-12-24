import React, { useState, useMemo } from 'react';
import { ArrowLeft, CheckCircle2, Circle, Award, PlayCircle, Headphones, BookOpen, Compass, Printer, X } from 'lucide-react';
import { useEton } from '../../context/EtonContext';
import { ResilientImage } from '../ResilientImage';
import { CourseLesson } from '../../types/eton';
import { getYouTubeEmbedUrl } from '../../lib/youtube';

function LessonIcon({ format }: { format: CourseLesson['format'] }) {
  if (format === 'Video') return <PlayCircle className="w-4 h-4 shrink-0" />;
  if (format === 'Audio') return <Headphones className="w-4 h-4 shrink-0" />;
  if (format === 'Practical') return <Compass className="w-4 h-4 shrink-0" />;
  return <BookOpen className="w-4 h-4 shrink-0" />;
}

export const CoursesView: React.FC = () => {
  const {
    db,
    currentUser,
    activeEntityFilter,
    selectedCourseId,
    setSelectedCourseId,
    getEntityName,
    enrollInCourse,
    toggleLessonComplete,
    hasPermission,
  } = useEton();

  const [scope, setScope] = useState<'enrolled' | 'catalog'>('catalog');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizError, setQuizError] = useState<string | null>(null);
  const [showCertModal, setShowCertModal] = useState(false);

  if (!currentUser) return null;

  const isFounder = hasPermission('founder_admin');

  const authorizedCourses = useMemo(() => {
    return db.courses.filter((c) => {
      const hasEntity = isFounder || currentUser.entityIds.includes(c.entityId) || currentUser.enrolledCourseIds.includes(c.id);
      if (!hasEntity) return false;
      if (activeEntityFilter !== 'all' && c.entityId !== activeEntityFilter) return false;
      return true;
    });
  }, [db.courses, currentUser, isFounder, activeEntityFilter]);

  const selectedCourse = selectedCourseId
    ? db.courses.find((c) => c.id === selectedCourseId) || null
    : null;

  if (selectedCourse) {
    const canAccess =
      isFounder ||
      currentUser.entityIds.includes(selectedCourse.entityId) ||
      currentUser.enrolledCourseIds.includes(selectedCourse.id);
    const isEnrolled = currentUser.enrolledCourseIds.includes(selectedCourse.id);
    const completedInCourse = selectedCourse.lessons.filter((l) =>
      currentUser.completedLessonIds.includes(l.id)
    ).length;
    const progressPct =
      selectedCourse.lessons.length > 0
        ? Math.round((completedInCourse / selectedCourse.lessons.length) * 100)
        : 0;
    const activeLesson =
      selectedCourse.lessons.find((l) => l.id === activeLessonId) || selectedCourse.lessons[0] || null;
    const earnedCert = currentUser.passport.certificates.find((c) => c.courseId === selectedCourse.id);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setSelectedCourseId(null);
              setActiveLessonId(null);
            }}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0B2545] hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Courses</span>
          </button>
          <span className="text-xs text-[#5B6B82]">
            {getEntityName(selectedCourse.entityId)} · {selectedCourse.level} · {selectedCourse.duration}
          </span>
        </div>

        <div className="bg-white border border-[#DDE3EC] rounded-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:min-h-[260px] border-b lg:border-b-0 lg:border-r border-[#DDE3EC]">
              <ResilientImage
                src={selectedCourse.imageUrl}
                alt={selectedCourse.title}
                fallbackTitle={selectedCourse.category}
                fallbackSubtitle={getEntityName(selectedCourse.entityId)}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#0B2545]">
                  {selectedCourse.title}
                </h1>
                <p className="mt-1 text-xs text-[#5B6B82]">
                  Facilitated by {selectedCourse.instructor} · Certificate: {selectedCourse.certificateTitle}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#475569]">
                  {selectedCourse.description}
                </p>

                <ul className="mt-5 space-y-1.5 text-sm text-[#132033]">
                  {selectedCourse.outcomes.map((o, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#9A6F14] font-mono text-xs mt-0.5 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-5 border-t border-[#DDE3EC] flex flex-wrap items-center justify-between gap-4">
                {canAccess ? (
                  <>
                    <div className="flex-1 min-w-[180px]">
                      <div className="flex items-center justify-between text-xs text-[#475569] mb-1.5 tabular-nums">
                        <span>Progress</span>
                        <span>
                          {completedInCourse}/{selectedCourse.lessons.length} modules ({progressPct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-[#EDF1F7] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0B2545] transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                    {!isEnrolled && (
                      <button
                        type="button"
                        onClick={() => enrollInCourse(selectedCourse.id)}
                        className="px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                      >
                        Enroll in Course
                      </button>
                    )}
                    {earnedCert && (
                      <button
                        type="button"
                        onClick={() => setShowCertModal(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#FCF6E8] border border-[#E8D6A8] text-xs font-medium text-[#132033] hover:bg-[#F7EBD0] whitespace-nowrap shrink-0"
                      >
                        <Award className="w-4 h-4 text-[#9A6F14]" />
                        <span>View Certificate ({earnedCert.credentialCode})</span>
                      </button>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-[#9A6F14]">
                    This course belongs to {getEntityName(selectedCourse.entityId)}. Ask the Founder &amp; CEO to add that entity permission to your identity.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {canAccess && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white border border-[#DDE3EC] rounded-lg overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#DDE3EC]">
                <h2 className="text-sm font-semibold text-[#132033]">Course Modules</h2>
              </div>
              <div className="divide-y divide-[#DDE3EC]">
                {selectedCourse.lessons.map((lesson) => {
                  const done = currentUser.completedLessonIds.includes(lesson.id);
                  const isActive = activeLesson?.id === lesson.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => setActiveLessonId(lesson.id)}
                      className={`w-full px-5 py-4 text-left flex items-start gap-3 transition-colors ${
                        isActive ? 'bg-[#EDF1F7]' : 'hover:bg-[#F6F8FB]'
                      }`}
                    >
                      <span className={`mt-0.5 ${done ? 'text-[#0B2545]' : 'text-[#94A3B8]'}`}>
                        {done ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#132033] leading-snug">
                          {lesson.title}
                        </p>
                        <p className="mt-1 text-xs text-[#5B6B82]">
                          {lesson.format} · {lesson.duration}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-8 bg-white border border-[#DDE3EC] rounded-lg p-6 sm:p-8 flex flex-col justify-between">
              {activeLesson ? (
                <>
                  <div className="space-y-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#9A6F14] font-medium">
                        <LessonIcon format={activeLesson.format} />
                        <span>
                          {activeLesson.format} · {activeLesson.duration}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-medium text-[#0B2545]">
                        {activeLesson.title}
                      </h3>
                      <p className="mt-1.5 text-sm font-medium text-[#475569]">
                        {activeLesson.summary}
                      </p>
                    </div>

                    {(() => {
                      const embedUrl = getYouTubeEmbedUrl(activeLesson.videoUrl);
                      if (!embedUrl) return null;
                      return (
                        <div className="aspect-video w-full overflow-hidden rounded-lg border border-[#DDE3EC] bg-[#132033]">
                          <iframe
                            src={embedUrl}
                            title={activeLesson.title}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allowFullScreen
                          />
                        </div>
                      );
                    })()}

                    <div className="p-5 bg-[#F6F8FB] border border-[#DDE3EC] rounded-md">
                      <p className="text-[15px] leading-[1.75] text-[#132033]">
                        {activeLesson.content}
                      </p>
                    </div>

                    {activeLesson.checkQuestion && (
                      <div className="p-5 bg-white border border-[#DDE3EC] rounded-md space-y-3">
                        <p className="text-xs font-medium text-[#9A6F14]">Lesson Check (Required to Verify Completion)</p>
                        <p className="text-sm font-medium text-[#132033]">{activeLesson.checkQuestion.prompt}</p>
                        <div className="space-y-2">
                          {activeLesson.checkQuestion.options.map((opt, idx) => (
                            <label
                              key={idx}
                              className={`flex items-start gap-2.5 p-2.5 rounded-md border text-sm cursor-pointer transition-colors ${
                                quizAnswers[activeLesson.id] === idx
                                  ? 'border-[#0B2545] bg-[#ECFDF3]/50'
                                  : 'border-[#DDE3EC] hover:bg-[#F6F8FB]'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`quiz-${activeLesson.id}`}
                                checked={quizAnswers[activeLesson.id] === idx}
                                onChange={() => {
                                  setQuizAnswers((prev) => ({ ...prev, [activeLesson.id]: idx }));
                                  setQuizError(null);
                                }}
                                className="mt-0.5 accent-[#0B2545]"
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                        {quizError && (
                          <p className="text-xs text-red-700">{quizError}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-8 pt-5 border-t border-[#DDE3EC] flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-[#5B6B82]">
                      Complete every module to automatically generate your verifiable certificate.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const alreadyDone = currentUser.completedLessonIds.includes(activeLesson.id);
                        if (!alreadyDone && activeLesson.checkQuestion) {
                          const chosen = quizAnswers[activeLesson.id];
                          if (chosen !== activeLesson.checkQuestion.correctIndex) {
                            setQuizError('Please select the correct answer to the Lesson Check before completing this module.');
                            return;
                          }
                        }
                        setQuizError(null);
                        toggleLessonComplete(selectedCourse.id, activeLesson.id);
                      }}
                      className={`px-5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        currentUser.completedLessonIds.includes(activeLesson.id)
                          ? 'bg-[#ECFDF3] text-[#0B2545] hover:bg-[#DCFCE7]'
                          : 'bg-[#0B2545] text-white hover:bg-[#081A32]'
                      }`}
                    >
                      {currentUser.completedLessonIds.includes(activeLesson.id)
                        ? 'Completed — Mark Incomplete'
                        : 'Complete Module'}
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#475569]">Select a module to begin.</p>
              )}
            </div>
          </div>
        )}

        {showCertModal && earnedCert && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowCertModal(false);
            }}
          >
            <div className="w-full max-w-2xl bg-[#F6F8FB] border-2 border-[#0B2545] rounded-lg p-8 sm:p-10 text-center space-y-5 relative shadow-2xl">
              <button
                type="button"
                onClick={() => setShowCertModal(false)}
                aria-label="Close certificate"
                className="absolute top-4 right-4 p-2 text-[#475569] hover:text-[#132033] print:hidden"
              >
                <X className="w-5 h-5" />
              </button>
              <p className="font-mono text-xs tracking-wider text-[#9A6F14] uppercase">
                ETON Ecosystem · Official Completion Record
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B2545]">
                {earnedCert.courseTitle}
              </h2>
              <p className="text-sm text-[#475569]">This certifies that</p>
              <p className="font-display text-2xl font-medium text-[#132033]">
                {currentUser.name}
              </p>
              <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
                has completed all required learning modules and verification checks under{' '}
                <span className="font-medium text-[#132033]">{getEntityName(earnedCert.entityId)}</span>.
              </p>
              <div className="pt-5 border-t border-[#DDE3EC] flex flex-wrap items-center justify-between gap-4 text-xs text-[#5B6B82] font-mono tabular-nums">
                <span>Issued: {earnedCert.issuedAt}</span>
                <span>Credential ID: {earnedCert.credentialCode}</span>
              </div>
              <div className="pt-2 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print or Save PDF</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const displayedCourses =
    scope === 'enrolled'
      ? authorizedCourses.filter((c) => currentUser.enrolledCourseIds.includes(c.id))
      : authorizedCourses;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#0B2545]">Courses &amp; Modules</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Showing courses authorized for your identity across {activeEntityFilter === 'all' ? 'your active entities' : getEntityName(activeEntityFilter)}.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#EDF1F7] rounded-md self-start">
          <button
            type="button"
            onClick={() => setScope('enrolled')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 ${
              scope === 'enrolled' ? 'bg-white text-[#0B2545] shadow-xs' : 'text-[#475569]'
            }`}
          >
            My Enrolled ({authorizedCourses.filter((c) => currentUser.enrolledCourseIds.includes(c.id)).length})
          </button>
          <button
            type="button"
            onClick={() => setScope('catalog')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 ${
              scope === 'catalog' ? 'bg-white text-[#0B2545] shadow-xs' : 'text-[#475569]'
            }`}
          >
            Authorized Catalog ({authorizedCourses.length})
          </button>
        </div>
      </div>

      {displayedCourses.length === 0 ? (
        <div className="bg-white border border-[#DDE3EC] rounded-lg p-10 text-center">
          <p className="font-display text-xl text-[#0B2545]">
            {authorizedCourses.length === 0 ? 'No courses published yet.' : 'No courses in this view yet.'}
          </p>
          <p className="mt-2 text-sm text-[#475569]">
            {authorizedCourses.length === 0
              ? 'Publish courses and YouTube video lessons inside the Website CMS tab to make them available here.'
              : 'Switch to the Authorized Catalog tab to enroll in a course and begin tracking progress.'}
          </p>
          {authorizedCourses.length > 0 && (
            <button
              type="button"
              onClick={() => setScope('catalog')}
              className="mt-5 px-5 py-2.5 bg-[#0B2545] text-white text-sm font-medium rounded-md"
            >
              Browse Authorized Catalog
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedCourses.map((course) => {
            const isEnrolled = currentUser.enrolledCourseIds.includes(course.id);
            const done = course.lessons.filter((l) => currentUser.completedLessonIds.includes(l.id)).length;
            const pct = course.lessons.length ? Math.round((done / course.lessons.length) * 100) : 0;
            return (
              <article
                key={course.id}
                className="bg-white border border-[#DDE3EC] rounded-lg overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] border-b border-[#DDE3EC] overflow-hidden">
                    <ResilientImage
                      src={course.imageUrl}
                      alt={course.title}
                      fallbackTitle={course.category}
                      fallbackSubtitle={getEntityName(course.entityId)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-[#5B6B82]">
                      {getEntityName(course.entityId)} · {course.duration}
                    </p>
                    <h2 className="mt-1.5 font-display text-xl font-medium text-[#0B2545]">
                      {course.title}
                    </h2>
                    <p className="mt-2 text-sm text-[#475569] line-clamp-2">{course.description}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#DDE3EC] space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#5B6B82] tabular-nums">
                    <span>{isEnrolled ? `${done}/${course.lessons.length} modules completed` : `${course.lessons.length} modules`}</span>
                    <span>{isEnrolled ? `${pct}%` : course.level}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isEnrolled) enrollInCourse(course.id);
                      setSelectedCourseId(course.id);
                    }}
                    className="w-full py-2 px-4 bg-[#0B2545] hover:bg-[#081A32] text-white text-xs font-medium rounded-md transition-colors"
                  >
                    {isEnrolled ? 'Continue Learning' : 'Enroll & Open Course'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
