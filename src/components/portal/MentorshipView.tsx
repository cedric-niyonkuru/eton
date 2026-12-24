import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useEton } from '../../context/EtonContext';
import { DevelopmentStage } from '../../types/eton';

const STAGES: DevelopmentStage[] = [
  'Stage 1',
  'Stage 2',
  'Stage 3',
  'Stage 4',
];

export const MentorshipView: React.FC = () => {
  const { db, currentUser, hasPermission, addFieldAssessment, getEntityName } = useEton();
  const [selectedUserId, setSelectedUserId] = useState<string>(db.users[0]?.id || '');
  const [visitType, setVisitType] = useState<'Field Visit' | 'Progress Review' | 'Practical Verification'>('Field Visit');
  const [observation, setObservation] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [newStage, setNewStage] = useState<DevelopmentStage | ''>('');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!currentUser) return null;

  const canMentor = hasPermission('mentor_staff') || hasPermission('field_verify');
  if (!canMentor) {
    return (
      <div className="bg-white border border-[#DDE3EC] rounded-lg p-8 text-sm text-[#475569]">
        Staff Mentorship &amp; Field Verification requires mentorship or field verification permissions from the Founder &amp; CEO.
      </div>
    );
  }

  const isFounder = hasPermission('founder_admin');
  const visibleMembers = db.users.filter((u) =>
    isFounder ? true : u.entityIds.some((id) => currentUser.entityIds.includes(id))
  );
  const targetUser = visibleMembers.find((u) => u.id === selectedUserId) || visibleMembers[0] || null;

  const handleRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUser || !observation.trim() || !recommendation.trim()) return;
    addFieldAssessment(
      targetUser.id,
      {
        entityId: targetUser.entityIds[0] || currentUser.entityIds[0] || 'eton-org',
        type: visitType,
        observation: observation.trim(),
        recommendation: recommendation.trim(),
        verified: visitType !== 'Progress Review',
      },
      newStage || undefined
    );
    setObservation('');
    setRecommendation('');
    setNewStage('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#0B2545]">Mentorship &amp; Field Visits</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Record observations, physical field verifications, and evidence-based stage recommendations directly onto members’ Development Passports.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 bg-white border border-[#DDE3EC] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#DDE3EC] text-xs font-medium text-[#5B6B82]">
            Authorized Members ({visibleMembers.length})
          </div>
          <div className="divide-y divide-[#DDE3EC]">
            {visibleMembers.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedUserId(u.id)}
                className={`w-full px-4 py-3.5 text-left transition-colors ${
                  targetUser?.id === u.id ? 'bg-[#EDF1F7]' : 'hover:bg-[#F6F8FB]'
                }`}
              >
                <p className="text-sm font-medium text-[#0B2545]">{u.name}</p>
                <p className="text-xs text-[#5B6B82]">{u.relationshipLabel} · {u.passport.currentStage}</p>
              </button>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-8 space-y-6">
          {targetUser && (
            <>
              <div className="bg-white border border-[#DDE3EC] rounded-lg p-6">
                <p className="font-mono text-xs text-[#5B6B82]">{targetUser.passport.passportCode} · {targetUser.identityCode}</p>
                <h2 className="mt-1 font-display text-2xl font-medium text-[#0B2545]">{targetUser.name}</h2>
                <p className="mt-1 text-sm text-[#475569]">
                  {targetUser.relationshipLabel} · Authorized in: {targetUser.entityIds.map(getEntityName).join(', ')}
                </p>
                <p className="mt-2 text-xs text-[#9A6F14] font-medium">
                  Current Stage: {targetUser.passport.currentStage} · {targetUser.completedLessonIds.length} modules completed · {targetUser.passport.certificates.length} certificates
                </p>
              </div>

              <form onSubmit={handleRecord} className="bg-white border border-[#DDE3EC] rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-xl font-medium text-[#0B2545]">Log Assessment or Field Verification</h3>
                  {savedNotice && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0B2545]">
                      <CheckCircle2 className="w-4 h-4" /> Recorded to Passport
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1">Verification Type</label>
                    <select
                      value={visitType}
                      onChange={(e) => setVisitType(e.target.value as typeof visitType)}
                      className="w-full h-10 px-3 bg-white border border-[#C3CDDC] rounded-md text-sm"
                    >
                      <option value="Field Visit">Physical Field Visit</option>
                      <option value="Progress Review">Progress Review</option>
                      <option value="Practical Verification">Practical Evidence Verification</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1">Update Development Stage (Optional)</label>
                    <select
                      value={newStage}
                      onChange={(e) => setNewStage(e.target.value as DevelopmentStage | '')}
                      className="w-full h-10 px-3 bg-white border border-[#C3CDDC] rounded-md text-sm"
                    >
                      <option value="">Keep current stage</option>
                      {STAGES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">Verified Observation</label>
                  <textarea
                    rows={3}
                    required
                    value={observation}
                    onChange={(e) => setObservation(e.target.value)}
                    placeholder="What practical application, behavior, or challenge did you observe?"
                    className="w-full p-3 border border-[#C3CDDC] rounded-md text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">Recommendation &amp; Next Support Step</label>
                  <input
                    type="text"
                    required
                    value={recommendation}
                    onChange={(e) => setRecommendation(e.target.value)}
                    placeholder="Concrete next course, mentorship action, or target milestone"
                    className="w-full h-10 px-3 border border-[#C3CDDC] rounded-md text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0B2545] hover:bg-[#081A32] text-white text-sm font-medium rounded-md transition-colors"
                >
                  Save to Development Passport
                </button>
              </form>

              <div className="bg-white border border-[#DDE3EC] rounded-lg p-6">
                <h3 className="font-display text-lg font-medium text-[#0B2545]">Recent Assessments</h3>
                <div className="mt-3 divide-y divide-[#DDE3EC] border-t border-[#DDE3EC]">
                  {targetUser.passport.assessments.length === 0 ? (
                    <p className="py-4 text-sm text-[#5B6B82]">No assessments recorded for this member yet.</p>
                  ) : (
                    targetUser.passport.assessments.map((a) => (
                      <div key={a.id} className="py-3.5 text-sm">
                        <p className="text-xs text-[#5B6B82]">
                          {a.type} · {a.date} · By {a.staffName}
                        </p>
                        <p className="mt-1 text-[#132033]">{a.observation}</p>
                        <p className="mt-1 text-xs text-[#0B2545]">Recommendation: {a.recommendation}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
