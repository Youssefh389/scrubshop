import { useEffect, useRef, useState } from 'react';
import type { SupportConversation, SupportMessage } from '../../lib/types';
import {
  adminFetchConversations, adminFetchMessages, adminSendReply, adminCloseConversation,
  subscribeToNewConversationActivity,
} from '../../lib/adminApi';
import { useAuth } from '../../lib/auth';

const SENDER_LABEL: Record<SupportMessage['sender_type'], string> = {
  user: 'العميل', ai: 'المساعد الذكي', agent: 'الإدارة', system: 'النظام',
};

export default function AdminChat() {
  const { admin } = useAuth();
  const [conversations, setConversations] = useState<SupportConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConversations = async () => setConversations(await adminFetchConversations());
  const loadMessages = async (id: string) => setMessages(await adminFetchMessages(id));

  useEffect(() => {
    loadConversations();
    const unsubscribe = subscribeToNewConversationActivity(() => {
      loadConversations();
      if (activeId) loadMessages(activeId);
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeId) loadMessages(activeId);
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!reply.trim() || !activeId) return;
    setSending(true);
    try {
      await adminSendReply(activeId, reply.trim(), admin?.name || 'الإدارة');
      setReply('');
      await loadMessages(activeId);
      await loadConversations();
    } finally {
      setSending(false);
    }
  };

  const close = async (id: string) => {
    await adminCloseConversation(id);
    if (activeId === id) setActiveId(null);
    loadConversations();
  };

  return (
    <div className="grid sm:grid-cols-3 gap-4 h-[70vh]">
      <div className="glass-card rounded-2xl p-3 overflow-y-auto">
        <h2 className="font-display font-bold text-beige-900 px-2 mb-2">محادثات العملاء ({conversations.length})</h2>
        {conversations.length === 0 && <p className="text-sm text-beige-500 px-2">مفيش محادثات محتاجة رد دلوقتي.</p>}
        {conversations.map(c => (
          <button
            key={c.id}
            onClick={() => setActiveId(c.id)}
            className={`w-full text-right px-3 py-2.5 rounded-xl mb-1 transition-colors ${
              activeId === c.id ? 'bg-lavender-100' : 'hover:bg-white/60'
            }`}
          >
            <p className="text-sm font-bold text-beige-900">{c.summary_ar || 'عميل يحتاج مساعدة'}</p>
            <span className={`text-[11px] font-bold ${c.status === 'queued' ? 'text-amber-600' : 'text-green-600'}`}>
              {c.status === 'queued' ? '● في الانتظار' : '● جاري الرد'}
            </span>
          </button>
        ))}
      </div>

      <div className="sm:col-span-2 glass-card rounded-2xl flex flex-col overflow-hidden">
        {!activeId ? (
          <div className="flex-1 flex items-center justify-center text-beige-400 text-sm">اختر محادثة من القائمة</div>
        ) : (
          <>
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/50">
              <p className="font-bold text-beige-900 text-sm">المحادثة</p>
              <button onClick={() => close(activeId)} className="text-xs font-bold text-red-600 hover:underline">
                إغلاق المحادثة
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map(m => (
                <div key={m.id} className={`flex ${m.sender_type === 'agent' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                    m.sender_type === 'agent' ? 'bg-lavender-400 text-white' : 'bg-white/70 text-beige-900'
                  }`}>
                    <p className="text-[10px] opacity-70 mb-0.5">{SENDER_LABEL[m.sender_type]}</p>
                    {m.content_ar}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
            <div className="p-3 border-t border-white/50 flex gap-2">
              <input
                value={reply}
                onChange={e => setReply(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="اكتب ردك..."
                className="flex-1 px-4 py-2.5 rounded-full bg-white/60 border border-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-lavender-300"
              />
              <button
                onClick={send}
                disabled={sending}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-blush-400 to-lavender-400 text-white text-sm font-bold disabled:opacity-60"
              >
                إرسال
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
