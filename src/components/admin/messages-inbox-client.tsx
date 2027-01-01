'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Mail,
  MailOpen,
  Trash2,
  Phone,
  Clock,
  Tag,
  Briefcase,
  Inbox,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/components/providers/app-providers';
import type { ContactMessage, MessageStatus } from '@/types/database';

type FilterType = 'all' | 'unread' | MessageStatus;

export function MessagesInboxClient({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const router = useRouter();
  const { lang } = useLanguage();

  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    initialMessages[0]?.id ?? null
  );
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      all: messages.length,
      unread: messages.filter((m) => !m.is_read).length,
      new: messages.filter((m) => m.status === 'new').length,
      in_progress: messages.filter((m) => m.status === 'in_progress').length,
      completed: messages.filter((m) => m.status === 'completed').length,
    };
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      const matchFilter =
        filter === 'all'
          ? true
          : filter === 'unread'
          ? !m.is_read
          : m.status === filter;

      const matchSearch =
        !q ||
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q);

      return matchFilter && matchSearch;
    });
  }, [messages, filter, search]);

  const selectedMessage = useMemo(
    () => messages.find((m) => m.id === selectedId) || null,
    [messages, selectedId]
  );

  const statusLabels: Record<MessageStatus, { ar: string; en: string; style: string }> = {
    new: {
      ar: 'جديدة',
      en: 'New',
      style: 'bg-violet-500/10 text-violet-600 dark:text-violet-300 border-violet-500/20',
    },
    in_progress: {
      ar: 'قيد المتابعة',
      en: 'In Progress',
      style: 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/20',
    },
    completed: {
      ar: 'مكتملة',
      en: 'Completed',
      style: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/20',
    },
  };

  const openMessage = async (msg: ContactMessage) => {
    setSelectedId(msg.id);
    if (!msg.is_read) {
      const supabase = createClient();
      const { error } = await supabase
        .from('contact_messages')
        .update({ is_read: true })
        .eq('id', msg.id);

      if (!error) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, is_read: true } : m))
        );
        router.refresh();
      }
    }
  };

  const toggleRead = async (msg: ContactMessage) => {
    setUpdatingId(msg.id);
    const nextRead = !msg.is_read;
    const supabase = createClient();
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: nextRead })
      .eq('id', msg.id);

    if (!error) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: nextRead } : m))
      );
      router.refresh();
    }
    setUpdatingId(null);
  };

  const updateStatus = async (msg: ContactMessage, status: MessageStatus) => {
    setUpdatingId(msg.id);
    const supabase = createClient();
    const { error } = await supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', msg.id);

    if (!error) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, status } : m))
      );
      router.refresh();
    }
    setUpdatingId(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase
      .from('contact_messages')
      .delete()
      .eq('id', deleteTarget.id);

    if (!error) {
      const nextList = messages.filter((m) => m.id !== deleteTarget.id);
      setMessages(nextList);
      if (selectedId === deleteTarget.id) {
        setSelectedId(nextList[0]?.id ?? null);
      }
      setDeleteTarget(null);
      router.refresh();
    }
    setDeleting(false);
  };

  const filterTabs: { key: FilterType; label: string; count: number }[] = [
    { key: 'all', label: lang === 'ar' ? 'الكل' : 'All', count: counts.all },
    { key: 'unread', label: lang === 'ar' ? 'غير مقروءة' : 'Unread', count: counts.unread },
    { key: 'new', label: lang === 'ar' ? 'جديدة' : 'New', count: counts.new },
    { key: 'in_progress', label: lang === 'ar' ? 'قيد المتابعة' : 'In Progress', count: counts.in_progress },
    { key: 'completed', label: lang === 'ar' ? 'مكتملة' : 'Completed', count: counts.completed },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
          {lang === 'ar' ? 'الرسائل والاستفسارات' : 'Messages & Inquiries'}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          {lang === 'ar'
            ? 'إدارة طلبات المشاريع وتحديث حالة التواصل مع العملاء.'
            : 'Manage incoming client inquiries and track follow-up statuses.'}
        </p>
      </div>

      {/* شريط الفلاتر والبحث */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                filter === tab.key
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  filter === tab.key
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--bg-muted)] text-[var(--text-primary)]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)] start-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === 'ar' ? 'ابحث بالاسم أو البريد أو الموضوع...' : 'Search by name, email, subject...'
            }
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2 ps-10 pe-4 text-xs text-[var(--text-primary)] outline-none focus:border-violet-500"
          />
        </div>
      </div>

      {/* تخطيط صندوق البريد المنقسم */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* قائمة الرسائل */}
        <div className="overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] lg:col-span-5">
          {filteredMessages.length === 0 ? (
            <div className="p-12 text-center">
              <Inbox className="mx-auto h-9 w-9 text-[var(--text-secondary)] opacity-40" />
              <p className="mt-3 text-xs text-[var(--text-secondary)]">
                {lang === 'ar' ? 'لا توجد رسائل مطابقة.' : 'No matching messages.'}
              </p>
            </div>
          ) : (
            <ul className="max-h-[650px] divide-y divide-[var(--border-color)] overflow-y-auto">
              {filteredMessages.map((msg) => {
                const isSelected = msg.id === selectedId;
                const badge = statusLabels[msg.status];

                return (
                  <li key={msg.id}>
                    <button
                      type="button"
                      onClick={() => openMessage(msg)}
                      className={`w-full p-4 text-start transition-colors ${
                        isSelected
                          ? 'bg-violet-600/10'
                          : 'hover:bg-[var(--bg-muted)]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            {!msg.is_read && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-violet-500" />
                            )}
                            <p
                              className={`truncate text-sm ${
                                !msg.is_read
                                  ? 'font-extrabold text-[var(--text-primary)]'
                                  : 'font-semibold text-[var(--text-primary)]'
                              }`}
                            >
                              {msg.full_name}
                            </p>
                          </div>
                          <p className="mt-1 truncate text-xs font-medium text-[var(--text-primary)]">
                            {msg.subject}
                          </p>
                          <p className="mt-1 truncate text-[11px] text-[var(--text-secondary)]">
                            {msg.email}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold ${badge.style}`}
                        >
                          {lang === 'ar' ? badge.ar : badge.en}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* تفاصيل الرسالة المحددة */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 lg:col-span-7">
          {!selectedMessage ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
              <MailOpen className="h-10 w-10 text-[var(--text-secondary)] opacity-40" />
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                {lang === 'ar'
                  ? 'اختر رسالة من القائمة لعرض تفاصيلها.'
                  : 'Select a message from the list to view details.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* رأس التفاصيل وأزرار الإجراءات */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-5">
                <div>
                  <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                    {selectedMessage.subject}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-violet-500">
                    {selectedMessage.full_name}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedMessage.status}
                    disabled={updatingId === selectedMessage.id}
                    onChange={(e) =>
                      updateStatus(selectedMessage, e.target.value as MessageStatus)
                    }
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold outline-none focus:border-violet-500"
                  >
                    <option value="new">{lang === 'ar' ? 'جديدة' : 'New'}</option>
                    <option value="in_progress">
                      {lang === 'ar' ? 'قيد المتابعة' : 'In Progress'}
                    </option>
                    <option value="completed">{lang === 'ar' ? 'مكتملة' : 'Completed'}</option>
                  </select>

                  <button
                    type="button"
                    disabled={updatingId === selectedMessage.id}
                    onClick={() => toggleRead(selectedMessage)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-muted)]"
                  >
                    {selectedMessage.is_read ? (
                      <>
                        <Mail className="h-3.5 w-3.5" />
                        <span>{lang === 'ar' ? 'تحديد كغير مقروءة' : 'Mark Unread'}</span>
                      </>
                    ) : (
                      <>
                        <MailOpen className="h-3.5 w-3.5" />
                        <span>{lang === 'ar' ? 'تحديد كمقروءة' : 'Mark Read'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selectedMessage)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-600 hover:text-white"
                    title={lang === 'ar' ? 'حذف' : 'Delete'}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* بيانات المرسل */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]/60 p-4 text-xs sm:grid-cols-2">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Mail className="h-4 w-4 text-violet-500" />
                  <a
                    href={`mailto:${selectedMessage.email}`}
                    className="font-semibold text-[var(--text-primary)] hover:underline"
                  >
                    {selectedMessage.email}
                  </a>
                </div>

                {selectedMessage.phone && (
                  <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <Phone className="h-4 w-4 text-cyan-500" />
                    <span dir="ltr" className="font-semibold text-[var(--text-primary)]">
                      {selectedMessage.phone}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Tag className="h-4 w-4 text-emerald-500" />
                  <span>{selectedMessage.inquiry_type}</span>
                </div>

                {selectedMessage.requested_service_name && (
                  <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <Briefcase className="h-4 w-4 text-amber-500" />
                    <span>{selectedMessage.requested_service_name}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 text-[var(--text-secondary)] sm:col-span-2">
                  <Clock className="h-4 w-4" />
                  <span dir="ltr">
                    {new Date(selectedMessage.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* نص الرسالة */}
              <div>
                <h3 className="mb-2 text-xs font-bold text-[var(--text-secondary)]">
                  {lang === 'ar' ? 'تفاصيل الرسالة' : 'Message Content'}
                </h3>
                <div className="whitespace-pre-line rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]/40 p-5 text-sm leading-7 text-[var(--text-primary)]">
                  {selectedMessage.message}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* تأكيد حذف الرسالة */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <h3 className="text-base font-extrabold">
              {lang === 'ar' ? 'تأكيد حذف الرسالة' : 'Confirm Message Deletion'}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {lang === 'ar'
                ? `هل أنت متأكد من حذف رسالة "${deleteTarget.full_name}" نهائياً؟`
                : `Permanently delete message from "${deleteTarget.full_name}"?`}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[var(--border-color)] px-4 py-2 text-xs font-semibold"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                {deleting ? 'جاري الحذف...' : 'حذف'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}