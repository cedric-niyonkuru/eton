import React, { useState, useEffect } from 'react';
import { X, ArrowRight, Lock } from 'lucide-react';
import { useEton } from '../context/EtonContext';

export const AuthModal: React.FC = () => {
  const {
    db,
    authModalOpen,
    authModalMode,
    authModalReason,
    closeAuthModal,
    login,
    registerAccount,
    loginAsUserId,
  } = useEton();

  const [mode, setMode] = useState<'login' | 'signup'>(authModalMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [primaryEntity, setPrimaryEntity] = useState(db.entities[0]?.id || 'eton-academy');

  useEffect(() => {
    setMode(authModalMode);
    setError(null);
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(email, password);
    if (!res.ok) setError(res.error || 'Unable to sign in.');
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = registerAccount({
      name: fullName,
      email: signupEmail,
      password: signupPassword,
      primaryEntityId: primaryEntity,
    });
    if (!res.ok) setError(res.error || 'Unable to create account.');
  };

  const quickUsers = [
    { id: 'usr-founder', hint: 'CEO · Permissions, Team CMS & Course Video Editor' },
    { id: 'usr-aline', hint: 'Mentor · Courses, Field Visits & CMS' },
    { id: 'usr-jeanpaul', hint: 'Student promoted to Employee (same account)' },
    { id: 'usr-claudine', hint: 'Former Employee kept active for learning' },
    { id: 'usr-samuel', hint: 'Learner · ETON Academy' },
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
      <div className="relative w-full max-w-lg bg-[#FAF9F6] border border-[#E3DFD6] rounded-lg shadow-xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3DFD6] bg-white">
          <div>
            <p className="font-mono text-xs text-[#6C7771]">ETON Single Identity</p>
            <h2 id="auth-modal-title" className="font-display text-2xl font-medium text-[#18221E] leading-tight">
              {mode === 'login' ? 'Sign In' : 'Create Your Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close dialog"
            className="w-10 h-10 flex items-center justify-center rounded-md text-[#525E58] hover:text-[#18221E] hover:bg-[#F2F0EA] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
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
                setMode('signup');
                setError(null);
              }}
              className={`px-4 py-1.5 text-sm font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                mode === 'signup' ? 'bg-white text-[#18221E] shadow-xs' : 'text-[#525E58] hover:text-[#18221E]'
              }`}
            >
              Create Account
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
                    Email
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
                    placeholder="Enter password"
                    className="w-full h-11 px-3.5 bg-white border border-[#CDC7BA] rounded-md text-sm text-[#18221E] focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="mt-4 text-center text-xs text-[#525E58]">
                New to ETON?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="font-medium text-[#143227] underline underline-offset-4"
                >
                  Create a free learning account
                </button>
              </p>

              <div className="mt-6 pt-5 border-t border-[#E3DFD6]">
                <p className="text-xs font-medium text-[#525E58] mb-3">
                  Demo identities (password: <span className="font-mono text-[#18221E]">eton</span>):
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
                        className="w-full flex items-center justify-between gap-4 px-4 py-2.5 text-left hover:bg-[#F5F3EE] transition-colors"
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
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <p className="text-sm text-[#525E58] leading-relaxed">
                Start learning immediately with one lifelong ETON account. If you later join staff or another ETON entity, the CEO updates permissions on this same account — no duplicate signups needed.
              </p>
              <div>
                <label htmlFor="signup-name" className="block text-sm font-medium text-[#18221E] mb-1.5">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-11 px-3.5 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                />
              </div>
              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-[#18221E] mb-1.5">
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                />
              </div>
              <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-[#18221E] mb-1.5">
                  Create Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={4}
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="At least 4 characters"
                  className="w-full h-11 px-3.5 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                />
              </div>
              <div>
                <label htmlFor="signup-entity" className="block text-sm font-medium text-[#18221E] mb-1.5">
                  Primary Learning Track
                </label>
                <select
                  id="signup-entity"
                  value={primaryEntity}
                  onChange={(e) => setPrimaryEntity(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#143227]/30 focus:border-[#143227]"
                >
                  {db.entities.map((ent) => (
                    <option key={ent.id} value={ent.id}>
                      {ent.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors"
              >
                <span>Create Account &amp; Start Learning</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-center text-xs text-[#525E58]">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="font-medium text-[#143227] underline underline-offset-4"
                >
                  Sign in
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
