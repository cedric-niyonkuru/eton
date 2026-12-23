import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Send, Plus } from 'lucide-react';
import { useEton } from '../../context/EtonContext';

export const ChatsView: React.FC = () => {
  const { db, currentUser, hasPermission, getEntityName, sendChatMessage, createChatChannel, activeEntityFilter } = useEton();
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [draft, setDraft] = useState('');
  const [showNewChannel, setShowNewChannel] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newEntity, setNewEntity] = useState(currentUser?.entityIds[0] || 'eton-academy');
  const endRef = useRef<HTMLDivElement>(null);

  if (!currentUser) return null;

  const isFounder = hasPermission('founder_admin');

  const authorizedChannels = useMemo(() => {
    return db.channels.filter((ch) => {
      if (ch.requiredPermission && !hasPermission(ch.requiredPermission)) return false;
      if (ch.entityId !== 'all') {
        const entityAllowed = isFounder || currentUser.entityIds.includes(ch.entityId);
        if (!entityAllowed) return false;
        if (activeEntityFilter !== 'all' && ch.entityId !== activeEntityFilter) return false;
      }
      if (ch.courseId && !isFounder && !currentUser.enrolledCourseIds.includes(ch.courseId)) {
        return false;
      }
      return true;
    });
  }, [db.channels, currentUser, isFounder, hasPermission, activeEntityFilter]);

  const activeChannel =
    authorizedChannels.find((c) => c.id === selectedChannelId) || authorizedChannels[0] || null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChannel?.messages.length]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannel || !draft.trim()) return;
    sendChatMessage(activeChannel.id, draft);
    setDraft('');
  };

  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createChatChannel(newName, newDesc || 'Entity discussion room', newEntity, 'Entity');
    setNewName('');
    setNewDesc('');
    setShowNewChannel(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#143227]">Chats &amp; Cohorts</h1>
          <p className="mt-1 text-sm text-[#525E58]">
            Channels are strictly isolated by entity permission and course enrollment.
          </p>
        </div>
        {(isFounder || hasPermission('mentor_staff')) && (
          <button
            type="button"
            onClick={() => setShowNewChannel((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#143227] hover:bg-[#0E251D] text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Channel</span>
          </button>
        )}
      </div>

      {showNewChannel && (
        <form onSubmit={handleCreateChannel} className="bg-white border border-[#E3DFD6] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Channel name"
            className="h-10 px-3 border border-[#CDC7BA] rounded-md text-sm"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short purpose"
            className="h-10 px-3 border border-[#CDC7BA] rounded-md text-sm"
          />
          <select
            value={newEntity}
            onChange={(e) => setNewEntity(e.target.value)}
            className="h-10 px-3 bg-white border border-[#CDC7BA] rounded-md text-sm"
          >
            {db.entities.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <button type="submit" className="h-10 px-4 bg-[#143227] text-white text-xs font-medium rounded-md">
            Create Channel
          </button>
        </form>
      )}

      <div className="bg-white border border-[#E3DFD6] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
        {/* Channel list */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E3DFD6] flex flex-col">
          <div className="px-4 py-3 border-b border-[#E3DFD6] text-xs font-medium text-[#6C7771]">
            Authorized Channels ({authorizedChannels.length})
          </div>
          <div className="divide-y divide-[#E3DFD6] overflow-y-auto">
            {authorizedChannels.map((ch) => {
              const isSelected = activeChannel?.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChannelId(ch.id)}
                  className={`w-full px-4 py-3.5 text-left transition-colors ${
                    isSelected ? 'bg-[#F2F0EA]' : 'hover:bg-[#FAF9F6]'
                  }`}
                >
                  <p className="text-sm font-medium text-[#143227] truncate">{ch.name}</p>
                  <p className="mt-0.5 text-xs text-[#6C7771]">
                    {ch.kind} · {ch.entityId === 'all' ? 'Staff & Leadership' : getEntityName(ch.entityId)} · {ch.messages.length} msgs
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active room */}
        <section className="lg:col-span-8 flex flex-col min-h-[420px]">
          {activeChannel ? (
            <>
              <div className="px-5 py-4 border-b border-[#E3DFD6]">
                <h2 className="font-display text-xl font-medium text-[#143227]">{activeChannel.name}</h2>
                <p className="text-xs text-[#6C7771]">{activeChannel.description}</p>
              </div>

              <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[420px] bg-[#FAF9F6]">
                {activeChannel.messages.map((msg) => {
                  const mine = msg.senderId === currentUser.id;
                  return (
                    <div key={msg.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                      <p className="text-xs text-[#6C7771] mb-1">
                        <span className="font-medium text-[#18221E]">{msg.senderName}</span> · {msg.senderRole} ·{' '}
                        <span className="font-mono tabular-nums">{msg.sentAt}</span>
                      </p>
                      <div
                        className={`max-w-[82%] px-4 py-2.5 rounded-lg text-sm leading-relaxed border ${
                          mine
                            ? 'bg-[#143227] text-white border-[#143227]'
                            : 'bg-white text-[#18221E] border-[#E3DFD6]'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 border-t border-[#E3DFD6] bg-white flex gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeChannel.name}...`}
                  className="flex-1 h-11 px-3.5 border border-[#CDC7BA] rounded-md text-sm focus:outline-none focus:border-[#143227]"
                />
                <button
                  type="submit"
                  className="h-11 px-5 inline-flex items-center gap-2 bg-[#143227] hover:bg-[#0E251D] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Send</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#525E58]">
              No chat channels match this entity filter.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
