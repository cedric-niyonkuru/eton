import React, { useState } from 'react';
import { Check, X, RotateCcw, UserPlus, CheckCircle2 } from 'lucide-react';
import { useEton } from '../../context/EtonContext';
import { DevelopmentStage, Permission, RelationshipLabel, UserAccount } from '../../types/eton';
import { PERMISSION_LABELS } from '../../data/translations';

const ALL_PERMISSIONS: Permission[] = [
  'learn',
  'chat',
  'publish_content',
  'mentor_staff',
  'field_verify',
  'manage_courses',
  'cms_edit',
  'founder_admin',
];

const ROLE_LABELS: RelationshipLabel[] = [
  'Student',
  'Employee',
  'Former Employee · Active Learner',
  'Mentor',
  'Partner',
  'Founder & CEO',
];

const STAGES: DevelopmentStage[] = [
  'Stage 1 · Foundation',
  'Stage 2 · Applied Practice',
  'Stage 3 · Leadership & Enterprise',
  'Stage 4 · Community Stewardship',
];

export const FounderConsoleView: React.FC = () => {
  const {
    db,
    hasPermission,
    getEntityName,
    approveRequest,
    declineRequest,
    updateUserGovernance,
    createDirectAccount,
    resetDemoData,
  } = useEton();

  const [section, setSection] = useState<'identities' | 'approvals' | 'create' | 'audit'>('identities');
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);

  // Edit governance state
  const [editLabel, setEditLabel] = useState<RelationshipLabel>('Student');
  const [editEntities, setEditEntities] = useState<string[]>([]);
  const [editPerms, setEditPerms] = useState<Permission[]>([]);
  const [editNote, setEditNote] = useState('');
  const [editStage, setEditStage] = useState<DevelopmentStage>('Stage 1 · Foundation');
  const [transitionNote, setTransitionNote] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Create direct account state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('eton');
  const [newLabel, setNewLabel] = useState<RelationshipLabel>('Student');
  const [newEntities, setNewEntities] = useState<string[]>(['eton-academy']);
  const [newPerms, setNewPerms] = useState<Permission[]>(['learn', 'chat']);
  const [newNote, setNewNote] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  if (!hasPermission('founder_admin')) {
    return (
      <div className="bg-white border border-[#E3DFD6] rounded-lg p-8 text-sm text-[#525E58]">
        This governance console is restricted exclusively to the Founder &amp; CEO identity.
      </div>
    );
  }

  const pendingRequests = db.pendingRequests.filter((r) => r.status === 'pending');

  const startEdit = (user: UserAccount) => {
    setEditingUser(user);
    setEditLabel(user.relationshipLabel);
    setEditEntities([...user.entityIds]);
    setEditPerms([...user.permissions]);
    setEditNote(user.employmentNote);
    setEditStage(user.passport.currentStage);
    setTransitionNote('');
  };

  const toggleArr = <T,>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const handleSaveGovernance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (editEntities.length === 0) {
      setFeedbackBanner('Select at least one authorized entity so the account remains connected.');
      return;
    }
    updateUserGovernance(editingUser.id, {
      relationshipLabel: editLabel,
      entityIds: editEntities,
      permissions: editPerms,
      employmentNote: editNote,
      stage: editStage,
      transitionNote:
        transitionNote ||
        `Updated relationship to ${editLabel}. Account kept active for lifelong learning.`,
    });
    setFeedbackBanner(`Updated ${editingUser.name} (${editingUser.identityCode}) without deactivating their account.`);
    setEditingUser(null);
    setTimeout(() => setFeedbackBanner(null), 4500);
  };

  const applyPreset = (preset: 'promote_employee' | 'former_employee_learner' | 'student') => {
    if (preset === 'promote_employee') {
      setEditLabel('Employee');
      setEditPerms(['learn', 'chat', 'publish_content', 'field_verify', 'mentor_staff']);
      setTransitionNote('Student promoted to staff role on existing single identity.');
    } else if (preset === 'former_employee_learner') {
      setEditLabel('Former Employee · Active Learner');
      setEditPerms(['learn', 'chat']);
      setEditEntities(['eton-academy']);
      setTransitionNote('Employment ended; staff permissions removed while keeping lifelong learning account active.');
    } else {
      setEditLabel('Student');
      setEditPerms(['learn', 'chat']);
      setTransitionNote('Scoped as active learner.');
    }
  };

  const handleCreateDirect = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    const res = createDirectAccount({
      name: newName,
      email: newEmail,
      password: newPassword,
      relationshipLabel: newLabel,
      entityIds: newEntities,
      permissions: newPerms,
      employmentNote: newNote,
    });
    if (!res.ok) {
      setCreateError(res.error || 'Could not create identity.');
      return;
    }
    setNewName('');
    setNewEmail('');
    setNewNote('');
    setFeedbackBanner('New lifelong identity issued.');
    setSection('identities');
    setTimeout(() => setFeedbackBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#8E6126]">Founder &amp; CEO Governance</p>
          <h1 className="font-display text-3xl font-medium text-[#143227]">
            Identities, Approvals &amp; Permissions
          </h1>
          <p className="mt-1 text-sm text-[#525E58] max-w-2xl">
            Approve accounts once and adjust permissions whenever someone transitions between student, employee, mentor, or alumni — without creating duplicate accounts or deactivating their learning history.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetDemoData();
            setFeedbackBanner('Demo ecosystem records restored to initial seed state.');
            setTimeout(() => setFeedbackBanner(null), 3500);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#CDC7BA] bg-white hover:bg-[#F2F0EA] text-xs font-medium text-[#18221E] rounded-md self-start whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      {feedbackBanner && (
        <div className="flex items-center gap-2 p-3.5 rounded-md bg-[#E9EFEA] border border-[#C6D5CA] text-sm text-[#143227]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* Section tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE5] rounded-md">
        <button
          type="button"
          onClick={() => setSection('identities')}
          className={`px-4 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 ${
            section === 'identities' ? 'bg-white text-[#143227] shadow-xs' : 'text-[#525E58]'
          }`}
        >
          Active Identities ({db.users.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('approvals')}
          className={`px-4 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 ${
            section === 'approvals' ? 'bg-white text-[#143227] shadow-xs' : 'text-[#525E58]'
          }`}
        >
          Pending Approvals ({pendingRequests.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('create')}
          className={`px-4 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 ${
            section === 'create' ? 'bg-white text-[#143227] shadow-xs' : 'text-[#525E58]'
          }`}
        >
          Issue New Account
        </button>
        <button
          type="button"
          onClick={() => setSection('audit')}
          className={`px-4 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 ${
            section === 'audit' ? 'bg-white text-[#143227] shadow-xs' : 'text-[#525E58]'
          }`}
        >
          Governance Log ({db.auditLog.length})
        </button>
      </div>

      {/* Active Identities & Permission Editor */}
      {section === 'identities' && (
        <div className="space-y-6">
          {editingUser && (
            <form onSubmit={handleSaveGovernance} className="bg-white border border-[#143227] rounded-lg p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E3DFD6] pb-4">
                <div>
                  <p className="font-mono text-xs text-[#8E6126]">{editingUser.identityCode} · Never Deactivated</p>
                  <h2 className="font-display text-2xl font-medium text-[#143227]">
                    Edit Permissions: {editingUser.name}
                  </h2>
                  <p className="text-xs text-[#525E58]">{editingUser.email}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => applyPreset('promote_employee')}
                    className="px-3 py-1.5 text-xs font-medium border border-[#CDC7BA] rounded hover:bg-[#F2F0EA]"
                  >
                    Preset: Student → Employee
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('former_employee_learner')}
                    className="px-3 py-1.5 text-xs font-medium border border-[#CDC7BA] rounded hover:bg-[#F2F0EA]"
                  >
                    Preset: Former Employee (Keep Learning)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#525E58] mb-1">Current Relationship Label</label>
                  <select
                    value={editLabel}
                    onChange={(e) => setEditLabel(e.target.value as RelationshipLabel)}
                    className="w-full h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm"
                  >
                    {ROLE_LABELS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525E58] mb-1">Development Stage</label>
                  <select
                    value={editStage}
                    onChange={(e) => setEditStage(e.target.value as DevelopmentStage)}
                    className="w-full h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#525E58] mb-2">Authorized ETON Entities</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {db.entities.map((ent) => (
                    <label key={ent.id} className="flex items-center gap-2.5 p-2.5 border border-[#E3DFD6] rounded-md text-sm cursor-pointer hover:bg-[#FAF9F6]">
                      <input
                        type="checkbox"
                        checked={editEntities.includes(ent.id)}
                        onChange={() => setEditEntities((arr) => toggleArr(arr, ent.id))}
                        className="accent-[#143227]"
                      />
                      <span>{ent.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#525E58] mb-2">
                  Active Permissions (Learning &amp; Courses always stays enabled so accounts never lose study access)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ALL_PERMISSIONS.map((perm) => {
                    const locked = perm === 'learn';
                    const meta = PERMISSION_LABELS[perm];
                    return (
                      <label
                        key={perm}
                        className={`flex items-start gap-2.5 p-3 border border-[#E3DFD6] rounded-md ${
                          locked ? 'bg-[#F2F0EA]' : 'cursor-pointer hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={locked}
                          checked={locked || editPerms.includes(perm)}
                          onChange={() => setEditPerms((arr) => toggleArr(arr, perm))}
                          className="mt-1 accent-[#143227]"
                        />
                        <span>
                          <span className="block text-sm font-medium text-[#18221E]">{meta.label}</span>
                          <span className="block text-xs text-[#6C7771]">{meta.description}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#525E58] mb-1">Account Status / Employment Note</label>
                  <input
                    type="text"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    className="w-full h-10 px-3 border border-[#CDC7BA] rounded-md text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525E58] mb-1">Reason Logged on Role History</label>
                  <input
                    type="text"
                    value={transitionNote}
                    onChange={(e) => setTransitionNote(e.target.value)}
                    placeholder="e.g., Promoted to staff; kept original learning ID"
                    className="w-full h-10 px-3 border border-[#CDC7BA] rounded-md text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md"
                >
                  Save Permissions &amp; Log Transition
                </button>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-5 py-2.5 border border-[#CDC7BA] text-sm font-medium text-[#18221E] rounded-md hover:bg-[#F2F0EA]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#E3DFD6] rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#E3DFD6] text-xs font-medium text-[#6C7771]">
                  <th className="py-3.5 px-5">Identity</th>
                  <th className="py-3.5 px-4">Relationship</th>
                  <th className="py-3.5 px-4">Authorized Entities</th>
                  <th className="py-3.5 px-4">Permissions</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3DFD6] text-sm">
                {db.users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-4 px-5">
                      <p className="font-medium text-[#143227]">{u.name}</p>
                      <p className="text-xs text-[#6C7771] font-mono tabular-nums">{u.identityCode} · {u.email}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-[#18221E]">{u.relationshipLabel}</p>
                      <p className="text-xs text-[#6C7771] tabular-nums">{u.roleHistory.length} role record{u.roleHistory.length === 1 ? '' : 's'}</p>
                    </td>
                    <td className="py-4 px-4 text-xs text-[#525E58]">
                      {u.entityIds.map((id) => db.entities.find((e) => e.id === id)?.shortName || id).join(' · ')}
                    </td>
                    <td className="py-4 px-4 text-xs text-[#525E58] tabular-nums">
                      {u.permissions.length} active · learn always on
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => startEdit(u)}
                        className="px-3.5 py-1.5 text-xs font-medium text-[#143227] border border-[#CDC7BA] rounded hover:bg-[#F2F0EA] whitespace-nowrap"
                      >
                        Edit Permissions
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pending Approvals Queue */}
      {section === 'approvals' && (
        <div className="space-y-4">
          {pendingRequests.length === 0 ? (
            <div className="bg-white border border-[#E3DFD6] rounded-lg p-10 text-center text-sm text-[#525E58]">
              No pending account requests right now. New requests submitted on the public site appear here automatically.
            </div>
          ) : (
            pendingRequests.map((req) => (
              <article key={req.id} className="bg-white border border-[#E3DFD6] rounded-lg p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-1.5">
                  <p className="text-xs text-[#6C7771] tabular-nums">
                    Submitted {req.submittedAt} · Requesting {req.requestedRole} · {getEntityName(req.requestedEntityId)}
                  </p>
                  <h3 className="font-display text-xl font-medium text-[#143227]">{req.name}</h3>
                  <p className="text-xs text-[#525E58]">{req.email}</p>
                  <p className="text-sm text-[#18221E] max-w-2xl">{req.motivation}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const perms: Permission[] =
                        req.requestedRole === 'Employee'
                          ? ['learn', 'chat', 'publish_content', 'mentor_staff', 'field_verify']
                          : ['learn', 'chat'];
                      approveRequest(req.id, [req.requestedEntityId], perms, req.requestedRole);
                      setFeedbackBanner(`Approved ${req.name} as ${req.requestedRole} (temp password: eton).`);
                      setTimeout(() => setFeedbackBanner(null), 4000);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#143227] hover:bg-[#0E251D] text-white text-xs font-medium rounded-md whitespace-nowrap"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve Identity</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => declineRequest(req.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#CDC7BA] hover:bg-[#F2F0EA] text-xs font-medium text-[#525E58] rounded-md whitespace-nowrap"
                  >
                    <X className="w-4 h-4" />
                    <span>Decline</span>
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* Create Direct Account */}
      {section === 'create' && (
        <form onSubmit={handleCreateDirect} className="bg-white border border-[#E3DFD6] rounded-lg p-6 space-y-5 max-w-3xl">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#143227]" />
            <h2 className="font-display text-xl font-medium text-[#143227]">Issue a New Single Identity</h2>
          </div>
          {createError && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3">{createError}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#525E58] mb-1">Full Name</label>
              <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full h-10 px-3 border border-[#CDC7BA] rounded-md text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525E58] mb-1">Email Address</label>
              <input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="w-full h-10 px-3 border border-[#CDC7BA] rounded-md text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525E58] mb-1">Initial Relationship</label>
              <select value={newLabel} onChange={(e) => setNewLabel(e.target.value as RelationshipLabel)} className="w-full h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm">
                {ROLE_LABELS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525E58] mb-1">Temporary Password</label>
              <input type="text" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full h-10 px-3 border border-[#CDC7BA] rounded-md text-sm font-mono" />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#525E58] mb-2">Initial Entities</p>
            <div className="flex flex-wrap gap-3">
              {db.entities.map((ent) => (
                <label key={ent.id} className="inline-flex items-center gap-2 px-3 py-2 border border-[#E3DFD6] rounded-md text-sm cursor-pointer">
                  <input type="checkbox" checked={newEntities.includes(ent.id)} onChange={() => setNewEntities((a) => toggleArr(a, ent.id))} className="accent-[#143227]" />
                  <span>{ent.shortName}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#525E58] mb-2">Initial Permissions</p>
            <div className="flex flex-wrap gap-3">
              {ALL_PERMISSIONS.filter((p) => p !== 'founder_admin').map((perm) => (
                <label key={perm} className="inline-flex items-center gap-2 px-3 py-2 border border-[#E3DFD6] rounded-md text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={perm === 'learn'}
                    checked={perm === 'learn' || newPerms.includes(perm)}
                    onChange={() => setNewPerms((a) => toggleArr(a, perm))}
                    className="accent-[#143227]"
                  />
                  <span>{PERMISSION_LABELS[perm].label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525E58] mb-1">Onboarding Note</label>
            <input type="text" value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="e.g., Cohort 06 scholarship recipient" className="w-full h-10 px-3 border border-[#CDC7BA] rounded-md text-sm" />
          </div>

          <button type="submit" className="px-5 py-2.5 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md">
            Create Lifelong Identity
          </button>
        </form>
      )}

      {/* Governance Audit Log */}
      {section === 'audit' && (
        <div className="bg-white border border-[#E3DFD6] rounded-lg divide-y divide-[#E3DFD6]">
          {db.auditLog.map((entry) => (
            <div key={entry.id} className="p-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-[#18221E]">
                  {entry.action} — <span className="text-[#143227]">{entry.targetName}</span>
                </p>
                <p className="text-xs text-[#525E58] mt-0.5">{entry.details}</p>
              </div>
              <p className="text-xs font-mono text-[#6C7771] tabular-nums whitespace-nowrap shrink-0">
                {entry.timestamp} · {entry.actorName}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
