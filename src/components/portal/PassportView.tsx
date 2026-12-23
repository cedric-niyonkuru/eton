import React, { useState } from 'react';
import { Award, ShieldCheck, Plus } from 'lucide-react';
import { useEton } from '../../context/EtonContext';

export const PassportView: React.FC = () => {
  const { currentUser, getEntityName, addPassportNote, db } = useEton();
  const [skillInput, setSkillInput] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [evidenceTitle, setEvidenceTitle] = useState('');
  const [evidenceDetail, setEvidenceDetail] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [projectRole, setProjectRole] = useState('');
  const [projectOutcome, setProjectOutcome] = useState('');

  if (!currentUser) return null;

  const p = currentUser.passport;
  const enrolledCourses = db.courses.filter((c) => currentUser.enrolledCourseIds.includes(c.id));

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E3DFD6] rounded-lg p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="font-mono text-xs text-[#8E6126]">
            {p.passportCode} · Identity {currentUser.identityCode}
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-[#143227]">
            ETON Individual Development Passport
          </h1>
          <p className="mt-2 text-sm text-[#525E58]">
            {currentUser.name} · {currentUser.relationshipLabel} · {p.currentStage}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-[#143227]">
          <ShieldCheck className="w-5 h-5 text-[#8E6126]" />
          <span>{p.verifiedIdentity ? 'Verified Lifelong Identity' : 'Pending Verification'}</span>
        </div>
      </div>

      {/* Role & Relationship Continuity Timeline */}
      <section className="bg-white border border-[#E3DFD6] rounded-lg p-6">
        <h2 className="font-display text-xl font-medium text-[#143227]">
          Lifelong Identity &amp; Role History
        </h2>
        <p className="mt-1 text-xs text-[#6C7771]">
          Accounts are never duplicated or deactivated when roles change. Students become staff, and former staff retain access to learn.
        </p>
        <div className="mt-5 divide-y divide-[#E3DFD6] border-t border-[#E3DFD6]">
          {currentUser.roleHistory.map((rh) => (
            <div key={rh.id} className="py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-[#18221E]">{rh.label}</p>
                <p className="text-xs text-[#525E58]">{rh.note}</p>
                <p className="text-xs text-[#6C7771] mt-0.5">
                  Entities: {rh.entityIds.map(getEntityName).join(', ')}
                </p>
              </div>
              <p className="text-xs font-mono text-[#6C7771] tabular-nums whitespace-nowrap shrink-0">
                {rh.date} · by {rh.changedBy}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Personal Information & 2. Education/Skills */}
        <section className="bg-white border border-[#E3DFD6] rounded-lg p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-medium text-[#143227]">01. Personal Information</h2>
            <dl className="mt-3 divide-y divide-[#E3DFD6] text-sm border-t border-[#E3DFD6]">
              <div className="py-2 flex justify-between gap-4"><dt className="text-[#6C7771]">Full Name</dt><dd>{currentUser.name}</dd></div>
              <div className="py-2 flex justify-between gap-4"><dt className="text-[#6C7771]">Email</dt><dd>{currentUser.email}</dd></div>
              <div className="py-2 flex justify-between gap-4"><dt className="text-[#6C7771]">Location</dt><dd>{p.location}</dd></div>
              <div className="py-2 flex justify-between gap-4"><dt className="text-[#6C7771]">Member Since</dt><dd className="font-mono tabular-nums">{currentUser.joinedAt}</dd></div>
            </dl>
          </div>

          <div className="pt-4 border-t border-[#E3DFD6]">
            <h2 className="font-display text-lg font-medium text-[#143227]">02. Education &amp; Practical Skills</h2>
            <p className="mt-1 text-sm text-[#525E58]">{p.education}</p>
            <p className="mt-3 text-sm text-[#18221E]">
              {p.practicalSkills.length ? p.practicalSkills.join(' · ') : 'No practical skills added yet.'}
            </p>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add a verified skill..."
                className="flex-1 h-9 px-3 border border-[#CDC7BA] rounded-md text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  addPassportNote(currentUser.id, 'skill', { title: skillInput });
                  setSkillInput('');
                }}
                className="h-9 px-3 bg-[#143227] text-white text-xs font-medium rounded-md inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>
        </section>

        {/* 3. Learning History & 4. Training Participation & Certificates */}
        <section className="bg-white border border-[#E3DFD6] rounded-lg p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-medium text-[#143227]">03. Learning History &amp; Certificates</h2>
            <div className="mt-3 divide-y divide-[#E3DFD6] border-t border-[#E3DFD6] text-sm">
              {enrolledCourses.length === 0 ? (
                <p className="py-3 text-[#6C7771]">No enrolled courses recorded yet.</p>
              ) : (
                enrolledCourses.map((c) => {
                  const done = c.lessons.filter((l) => currentUser.completedLessonIds.includes(l.id)).length;
                  return (
                    <div key={c.id} className="py-2.5 flex justify-between gap-4">
                      <span>{c.title}</span>
                      <span className="font-mono text-xs text-[#6C7771] tabular-nums whitespace-nowrap">
                        {done}/{c.lessons.length} modules
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {p.certificates.length > 0 && (
              <div className="mt-4 pt-3 border-t border-[#E3DFD6] space-y-2">
                {p.certificates.map((cert) => (
                  <div key={cert.id} className="flex items-start gap-2.5 p-3 rounded-md bg-[#F5EFE4] text-sm text-[#18221E]">
                    <Award className="w-4 h-4 text-[#8E6126] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">{cert.courseTitle}</p>
                      <p className="text-xs font-mono text-[#6C7771] tabular-nums">
                        {cert.credentialCode} · {cert.issuedAt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#E3DFD6]">
            <h2 className="font-display text-lg font-medium text-[#143227]">04. Training Participation</h2>
            <div className="mt-2 divide-y divide-[#E3DFD6] text-sm">
              {p.trainingHistory.map((tr, i) => (
                <div key={i} className="py-2 flex justify-between gap-4">
                  <span>{tr.title}</span>
                  <span className="font-mono text-xs text-[#6C7771] tabular-nums">{tr.date}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Projects & 6. Leadership */}
        <section className="bg-white border border-[#E3DFD6] rounded-lg p-6 space-y-4">
          <h2 className="font-display text-lg font-medium text-[#143227]">05. Projects &amp; Initiatives</h2>
          <div className="divide-y divide-[#E3DFD6] border-t border-[#E3DFD6]">
            {p.projects.length === 0 ? (
              <p className="py-3 text-sm text-[#6C7771]">Log a community project or venture initiative below.</p>
            ) : (
              p.projects.map((pj) => (
                <div key={pj.id} className="py-3">
                  <p className="text-sm font-medium text-[#18221E]">
                    {pj.title} · <span className="font-normal text-[#6C7771]">{pj.role} ({pj.status})</span>
                  </p>
                  <p className="mt-1 text-xs text-[#525E58]">{pj.outcome}</p>
                </div>
              ))
            )}
          </div>
          <div className="pt-2 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input type="text" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="Project title" className="h-9 px-3 border border-[#CDC7BA] rounded-md text-xs" />
              <input type="text" value={projectRole} onChange={(e) => setProjectRole(e.target.value)} placeholder="Your role" className="h-9 px-3 border border-[#CDC7BA] rounded-md text-xs" />
            </div>
            <div className="flex gap-2">
              <input type="text" value={projectOutcome} onChange={(e) => setProjectOutcome(e.target.value)} placeholder="Verified outcome or milestone" className="flex-1 h-9 px-3 border border-[#CDC7BA] rounded-md text-xs" />
              <button
                type="button"
                onClick={() => {
                  addPassportNote(currentUser.id, 'project', { title: projectTitle, role: projectRole, detail: projectOutcome });
                  setProjectTitle(''); setProjectRole(''); setProjectOutcome('');
                }}
                className="h-9 px-3 bg-[#143227] text-white text-xs font-medium rounded-md"
              >
                Add Project
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E3DFD6]">
            <h2 className="font-display text-lg font-medium text-[#143227]">06. Leadership &amp; Entrepreneurial Record</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-[#525E58]">
              {p.leadershipRecord.length === 0 ? (
                <li>No leadership appointments recorded yet.</li>
              ) : (
                p.leadershipRecord.map((item, i) => <li key={i}>{item}</li>)
              )}
            </ul>
          </div>
        </section>

        {/* 7. Practical Evidence & 8. Staff Assessments & 9/10. Stage & Targets */}
        <section className="bg-white border border-[#E3DFD6] rounded-lg p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-medium text-[#143227]">07. Practical Achievements &amp; Evidence</h2>
            <div className="mt-2 divide-y divide-[#E3DFD6] border-t border-[#E3DFD6]">
              {p.practicalEvidence.length === 0 ? (
                <p className="py-3 text-sm text-[#6C7771]">No practical evidence logged yet.</p>
              ) : (
                p.practicalEvidence.map((ev, i) => (
                  <div key={i} className="py-2.5">
                    <p className="text-sm font-medium text-[#18221E]">{ev.title} <span className="font-mono text-xs text-[#6C7771]">· {ev.date}</span></p>
                    <p className="text-xs text-[#525E58]">{ev.detail}</p>
                  </div>
                ))
              )}
            </div>
            <div className="mt-2 flex flex-col sm:flex-row gap-2">
              <input type="text" value={evidenceTitle} onChange={(e) => setEvidenceTitle(e.target.value)} placeholder="Achievement title" className="flex-1 h-9 px-3 border border-[#CDC7BA] rounded-md text-xs" />
              <input type="text" value={evidenceDetail} onChange={(e) => setEvidenceDetail(e.target.value)} placeholder="Short proof note" className="flex-1 h-9 px-3 border border-[#CDC7BA] rounded-md text-xs" />
              <button
                type="button"
                onClick={() => {
                  addPassportNote(currentUser.id, 'evidence', { title: evidenceTitle, detail: evidenceDetail });
                  setEvidenceTitle(''); setEvidenceDetail('');
                }}
                className="h-9 px-3 bg-[#143227] text-white text-xs font-medium rounded-md whitespace-nowrap"
              >
                Log Evidence
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E3DFD6]">
            <h2 className="font-display text-lg font-medium text-[#143227]">08. Staff Assessments &amp; Field Visits</h2>
            <div className="mt-2 space-y-2.5">
              {p.assessments.length === 0 ? (
                <p className="text-sm text-[#6C7771]">No staff assessments recorded yet.</p>
              ) : (
                p.assessments.map((a) => (
                  <div key={a.id} className="p-3 bg-[#FAF9F6] border border-[#E3DFD6] rounded-md text-sm">
                    <p className="text-xs text-[#6C7771]">
                      {a.type} · {a.date} · By {a.staffName} · {a.verified ? 'Field Verified' : 'Review Logged'}
                    </p>
                    <p className="mt-1 text-[#18221E]">{a.observation}</p>
                    <p className="mt-1 text-xs text-[#143227]">Recommendation: {a.recommendation}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E3DFD6]">
            <h2 className="font-display text-lg font-medium text-[#143227]">09 &amp; 10. Current Stage &amp; Next Targets</h2>
            <p className="mt-1 text-sm font-medium text-[#8E6126]">{p.currentStage}</p>
            <ul className="mt-2 space-y-1 text-sm text-[#18221E]">
              {p.nextTargets.map((t, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-xs text-[#6C7771] mt-0.5 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                placeholder="Add next development target..."
                className="flex-1 h-9 px-3 border border-[#CDC7BA] rounded-md text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  addPassportNote(currentUser.id, 'target', { title: targetInput });
                  setTargetInput('');
                }}
                className="h-9 px-3 bg-[#143227] text-white text-xs font-medium rounded-md"
              >
                Add Target
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
