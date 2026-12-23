import React, { useState } from 'react';
import { useEton } from '../../context/EtonContext';
import { Publication } from '../../types/eton';

export const LibraryView: React.FC = () => {
  const { db, currentUser, hasPermission, publishResource, addPublicationFeedback, getEntityName } = useEton();
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState<Publication['format']>('Article');
  const [entityId, setEntityId] = useState(currentUser?.entityIds[0] || db.entities[0]?.id || 'eton-academy');
  const [readTime, setReadTime] = useState('4 min read');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [publishedToast, setPublishedToast] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  if (!currentUser) return null;

  const canPublish = hasPermission('publish_content');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !body.trim()) return;
    publishResource({ title, entityId, format, summary, body, readTime });
    setTitle('');
    setSummary('');
    setBody('');
    setPublishedToast(true);
    setTimeout(() => setPublishedToast(false), 3500);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-medium text-[#143227]">Knowledge Hub</h1>
        <p className="mt-1 text-sm text-[#525E58]">
          Educational videos, audio recordings, written guides, and visual notes shared by authorized members. Everything published here is visible read-only on the public site.
        </p>
      </div>

      {canPublish ? (
        <form onSubmit={handlePublish} className="bg-white border border-[#E3DFD6] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-medium text-[#143227]">Publish New Educational Resource</h2>
            {publishedToast && (
              <span className="text-xs font-medium text-[#143227]">Published to Knowledge Hub &amp; Public Site</span>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-xs font-medium text-[#525E58] mb-1">Entity</label>
              <select
                value={entityId}
                onChange={(e) => setEntityId(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm"
              >
                {db.entities
                  .filter((e) => hasPermission('founder_admin') || currentUser.entityIds.includes(e.id))
                  .map((e) => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525E58] mb-1">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as Publication['format'])}
                className="w-full h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm"
              >
                <option value="Article">Article / Written Guide</option>
                <option value="Video">Educational Video Note</option>
                <option value="Audio">Audio Lesson</option>
                <option value="Visual Guide">Visual Guide</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525E58] mb-1">Duration / Read Time</label>
              <input
                type="text"
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                className="w-full h-10 px-3 border border-[#CDC7BA] rounded-md text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E58] mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Practical Bookkeeping Checklist for Rural Cooperatives"
              className="w-full h-10 px-3 border border-[#CDC7BA] rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E58] mb-1">Short Summary</label>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-sentence takeaway for public readers and cohorts"
              className="w-full h-10 px-3 border border-[#CDC7BA] rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525E58] mb-1">Lesson Content</label>
            <textarea
              rows={3}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share practical steps, observations, or links..."
              className="w-full p-3 border border-[#CDC7BA] rounded-md text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors"
          >
            Publish Resource
          </button>
        </form>
      ) : (
        <div className="p-4 bg-[#F5EFE4] border border-[#E3D5BD] rounded-md text-sm text-[#543A16]">
          Your identity currently has read-and-feedback access in the Knowledge Hub. To publish independent resources, ask the Founder &amp; CEO to enable the <strong>Publish Educational Content</strong> permission.
        </div>
      )}

      <div className="divide-y divide-[#E3DFD6] border border-[#E3DFD6] rounded-lg bg-white overflow-hidden">
        {db.publications.map((pub) => (
          <article key={pub.id} className="p-6 space-y-3">
            <p className="text-xs text-[#6C7771]">
              {pub.format} · {getEntityName(pub.entityId)} · {pub.publishedAt} · {pub.readTime}
            </p>
            <h3 className="font-display text-xl font-medium text-[#143227]">{pub.title}</h3>
            <p className="text-xs text-[#525E58]">By {pub.authorName}, {pub.authorRole}</p>
            <p className="text-sm leading-relaxed text-[#18221E]">{pub.body}</p>

            <div className="pt-3 border-t border-[#E3DFD6] space-y-2.5">
              {pub.comments.map((cmt) => (
                <div key={cmt.id} className="p-3 bg-[#FAF9F6] rounded-md text-sm">
                  <p className="text-xs text-[#6C7771]">
                    <span className="font-medium text-[#18221E]">{cmt.authorName}</span> · {cmt.authorRole} · {cmt.createdAt}
                  </p>
                  <p className="mt-1 text-[#18221E]">{cmt.text}</p>
                </div>
              ))}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={commentDrafts[pub.id] || ''}
                  onChange={(e) => setCommentDrafts((d) => ({ ...d, [pub.id]: e.target.value }))}
                  placeholder="Add constructive peer feedback..."
                  className="flex-1 h-10 px-3 border border-[#CDC7BA] rounded-md text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const txt = commentDrafts[pub.id] || '';
                    if (!txt.trim()) return;
                    addPublicationFeedback(pub.id, currentUser.name, currentUser.relationshipLabel, txt);
                    setCommentDrafts((d) => ({ ...d, [pub.id]: '' }));
                  }}
                  className="h-10 px-4 bg-[#143227] text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0"
                >
                  Post Feedback
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
