import React, { useState, useEffect } from 'react';
import { X, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { useEton } from '../context/EtonContext';
import { PendingRequest } from '../types/eton';

export const AuthModal: React.FC = () => {
  const {
    db,
    authModalOpen,
    authModalMode,
    authModalReason,
    closeAuthModal,
    login,
    loginAsUserId,
    submitAccountRequest,
  } = useEton();

  const [mode, setMode] = useState<'login' | 'request'>(authModalMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqEntity, setReqEntity] = useState(db.entities[0]?.id || 'eton-academy');
  const [reqRole, setReqRole] = useState<PendingRequest['requestedRole']>('Student');
  const [reqMotivation, setReqMotivation] = useState('');
  const [reqSubmitted, setReqSubmitted] = useState(false);

  useEffect(() => {
    setMode(authModalMode);
    setError(null);
    setReqSubmitted(false);
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(email, password);
    if (!res.ok) setError(res.error || 'Unable to sign in.');
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!reqName.trim() || !reqEmail.includes('@') || !reqMotivation.trim()) {
      setError('Please complete your name, a valid email address, and a brief note.');
      return;
    }
    submitAccountRequest({
      name: reqName,
      email: reqEmail,
      requestedEntityId: reqEntity,
      requestedRole: reqRole,
      motivation: reqMotivation,
    });
    setReqSubmitted(true);
    setReqName('');
    setReqEmail('');
    setReqMotivation('');
  };

  const quickUsers = [
    { id: 'usr-founder', hint: 'Full Governance, CMS & Approvals' },
    { id: 'usr-aline', hint: 'Mentor, Courses, Field Visits & CMS' },
    { id: 'usr-jeanpaul', hint: 'Student promoted to Employee (same ID)' },
    { id: 'usr-claudine', hint: 'Former Employee kept active to learn' },
    { id: 'usr-samuel', hint: 'Cohort Student · ETON Academy only' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201B]/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div className="relative w-full max-w-xl bg-[#FAF9F6] border border-[#E3DFD6] rounded-lg shadow-xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3DFD6] bg-white">
          <div>
            <p className="font-mono text-xs text-[#6C7771]">ETON Single Identity</p>
            <h2 id="auth-modal-title" className="font-display text-2xl font-medium text-[#18221E] leading-tight">
              {mode === 'login' ? 'Sign in to the Portal' : 'Request an Identity'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign in dialog"
            className="w-10 h-10 flex items-center justify-center rounded-md text-[#525E58] hover:text-[#18221E] hover:bg-[#F2F0EA] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {authModalReason && (
            <div className="mb-5 flex items-start gap-3 p-3.5 bg-[#F5EFE4] border border-[#E3D5BD] rounded-md text-sm text-[#543A16]">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#8E6126]" />
              <p className="leading-relaxed">{authModalReason}</p>
            </div>
          )}

          <div className="inline-flex items-center gap-1 p-1 mb-6 bg-[#EFECE5] rounded-md">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`px-4 py-1.5 text-sm font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                mode === 'login' ? 'bg-white text-[#18221E] shadow-xs' : 'text-[#525E58] hover:text-[#18221E]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('request');
                setError(null);
                setReqSubmitted(false);
              }}
              className={`px-4 py-1.5 text-sm font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                mode === 'request' ? 'bg-white text-[#18221E] shadow-xs' : 'text-[#525E58] hover:text-[#18221E]'
              }`}
            >
              Request Account
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <>
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="eton-login-email" className="block text-sm font-medium text-[#18221E] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="eton-login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="founder@eton.rw"
                    className="w-full h-11 px-3.5 bg-white border border-[#CDC7BA] rounded-md text-sm text-[#18221E] focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                  />
                </div>
                <div>
                  <label htmlFor="eton-login-password" className="block text-sm font-medium text-[#18221E] mb-1.5">
                    Password
                  </label>
                  <input
                    id="eton-login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (demo: eton)"
                    className="w-full h-11 px-3.5 bg-white border border-[#CDC7BA] rounded-md text-sm text-[#18221E] focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors"
                >
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-7 pt-5 border-t border-[#E3DFD6]">
                <p className="text-xs font-medium text-[#525E58] mb-3">
                  Explore a lifelong identity directly (password for all accounts: <span className="font-mono text-[#18221E]">eton</span>):
                </p>
                <div className="divide-y divide-[#E3DFD6] border border-[#E3DFD6] rounded-md bg-white overflow-hidden">
                  {quickUsers.map(({ id, hint }) => {
                    const u = db.users.find((x) => x.id === id);
                    if (!u) return null;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => loginAsUserId(u.id)}
                        className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-[#F5F3EE] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#18221E] truncate">
                            {u.name}
                            <span className="ml-2 text-xs font-normal text-[#6C7771]">
                              {u.relationshipLabel}
                            </span>
                          </p>
                          <p className="text-xs text-[#6C7771] truncate">{hint}</p>
                        </div>
                        <span className="text-xs font-medium text-[#143227] whitespace-nowrap shrink-0">
                          Enter →
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : reqSubmitted ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#143227] mx-auto" />
              <h3 className="font-display text-xl font-medium text-[#18221E]">
                Request Received
              </h3>
              <p className="text-sm text-[#525E58] max-w-md mx-auto leading-relaxed">
                Your request is now queued inside the Founder &amp; CEO approval console. Once approved, you receive one lifelong ETON identity scoped to your authorized entity.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setReqSubmitted(false);
                  }}
                  className="px-5 py-2.5 bg-[#143227] text-white text-sm font-medium rounded-md hover:bg-[#0E251D] transition-colors"
                >
                  Sign In as Founder to Approve
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRequestSubmit} className="space-y-4">
              <p className="text-sm text-[#525E58] leading-relaxed">
                New accounts are reviewed and approved by the Founder &amp; CEO so each person holds one verified account across ETON entities.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="req-name" className="block text-sm font-medium text-[#18221E] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="req-name"
                    type="text"
                    required
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full h-11 px-3.5 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                  />
                </div>
                <div>
                  <label htmlFor="req-email" className="block text-sm font-medium text-[#18221E] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="req-email"
                    type="email"
                    required
                    value={reqEmail}
                    onChange={(e) => setReqEmail(e.target.value)}
                    placeholder="you@example.rw"
                    className="w-full h-11 px-3.5 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="req-entity" className="block text-sm font-medium text-[#18221E] mb-1.5">
                    Primary Entity
                  </label>
                  <select
                    id="req-entity"
                    value={reqEntity}
                    onChange={(e) => setReqEntity(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                  >
                    {db.entities.map((ent) => (
                      <option key={ent.id} value={ent.id}>
                        {ent.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="req-role" className="block text-sm font-medium text-[#18221E] mb-1.5">
                    Relationship
                  </label>
                  <select
                    id="req-role"
                    value={reqRole}
                    onChange={(e) => setReqRole(e.target.value as PendingRequest['requestedRole'])}
                    className="w-full h-11 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                  >
                    <option value="Student">Student / Learner</option>
                    <option value="Employee">Staff / Employee</option>
                    <option value="Partner">Ecosystem Partner</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="req-motivation" className="block text-sm font-medium text-[#18221E] mb-1.5">
                  Brief Note on Your Goal
                </label>
                <textarea
                  id="req-motivation"
                  rows={3}
                  required
                  value={reqMotivation}
                  onChange={(e) => setReqMotivation(e.target.value)}
                  placeholder="Which courses, programs, or entity activities are you joining?"
                  className="w-full p-3.5 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors"
              >
                <span>Submit Request for Approval</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
