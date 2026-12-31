'use client';

import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Headphones,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { VerticalFolderTabsCard } from '@/components/ui/sliding-tabs';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { FOCUS_VENUE_META } from '@/components/character/focus-venue-scene';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

type FriendsTab = 'friends' | 'requests' | 'privacy';

export default function FriendsPage() {
  const { locale } = useI18n();
  const {
    authUser,
    friends,
    friendRequests,
    pendingIncomingCount,
    activeActorId,
    setActiveActorId,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    toggleFavoriteFriend,
    updatePrivacy,
    regenerateFriendCode,
    openComposerFor,
    openStarJarTab,
    toggleInviteFriend,
    setFocusViewMode,
  } = useCompanion();

  const [tab, setTab] = useState<FriendsTab>('friends');
  const [query, setQuery] = useState('');
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    void navigator.clipboard?.writeText(authUser.friendCode).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleSendReq = (e: React.FormEvent) => {
    e.preventDefault();
    const res = sendFriendRequest(query, note);
    if (res.ok) {
      setFeedback({
        ok: true,
        msg:
          locale === 'en'
            ? 'Friend request sent!'
            : 'Đã gửi lời mời kết bạn!',
      });
      setQuery('');
      setNote('');
    } else {
      setFeedback({ ok: false, msg: res.error ?? 'Error' });
    }
  };

  const tabItems = [
    {
      value: 'friends' as const,
      label: locale === 'en' ? 'Friends list' : 'Danh sách bạn bè',
      count: friends.length,
      group: locale === 'en' ? 'Social' : 'Kết nối',
      icon: <Users className="h-4 w-4" />,
    },
    {
      value: 'requests' as const,
      label: locale === 'en' ? 'Add & Requests' : 'Kết bạn & Lời mời',
      count: pendingIncomingCount > 0 ? pendingIncomingCount : undefined,
      group: locale === 'en' ? 'Social' : 'Kết nối',
      icon: <UserPlus className="h-4 w-4" />,
    },
    {
      value: 'privacy' as const,
      label: locale === 'en' ? 'Privacy & Free/Busy' : 'Quyền riêng tư',
      group: locale === 'en' ? 'Account' : 'Tài khoản',
      icon: <ShieldCheck className="h-4 w-4" />,
    },
  ];

  return (
    <div className="page-enter flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<Users className="h-4 w-4" />}
        title={locale === 'en' ? 'Friends' : 'Bạn bè'}
        badge={
          <span className="rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[0.65rem] font-medium text-muted-foreground">
            @{authUser.username} · {authUser.friendCode}
          </span>
        }
      />

      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6">
        <VerticalFolderTabsCard
          items={tabItems}
          value={tab}
          onChange={setTab}
          ariaLabel={locale === 'en' ? 'Friends sections' : 'Danh mục Bạn bè'}
          cardClassName="p-5 sm:p-6"
        >
          {tab === 'friends' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div>
                  <h2 className="m-0 text-sm font-semibold text-foreground">
                    {locale === 'en' ? 'Your close circle' : 'Danh sách bạn bè của bạn'}
                  </h2>
                  <p className="m-0 text-xs text-muted-foreground">
                    {locale === 'en'
                      ? 'Send peeking reminders, share Focus rooms, or exchange Time Capsules.'
                      : 'Gửi nhân vật ngó màn hình, rủ ngồi Focus chung hoặc thả sao kỷ niệm.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('requests')}
                  className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  {locale === 'en' ? 'Add friend' : 'Thêm bạn'}
                </button>
              </div>

              {friends.length === 0 ? (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  {locale === 'en' ? 'No friends yet. Share your code!' : 'Chưa có bạn bè. Chia sẻ mã kết bạn nhé!'}
                </p>
              ) : (
                <div className="grid gap-3">
                  {friends.map((f) => (
                    <div
                      key={f.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-background/60 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative shrink-0">
                          <CharacterAvatar config={f.avatar} size={46} showBackdrop />
                          <span
                            className={cn(
                              'absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-card',
                              f.status === 'focusing'
                                ? 'bg-amber-500'
                                : f.status === 'online'
                                  ? 'bg-emerald-500'
                                  : 'bg-slate-400',
                            )}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-foreground">
                              {f.name}
                            </span>
                            <span className="font-mono text-[0.65rem] text-muted-foreground">
                              @{f.username}
                            </span>
                          </div>
                          <p className="m-0 truncate text-xs text-muted-foreground">
                            {f.status === 'focusing' && f.focusVenue
                              ? `${locale === 'en' ? FOCUS_VENUE_META[f.focusVenue].labelEn : FOCUS_VENUE_META[f.focusVenue].labelVi} · ${f.focusTask ?? ''}`
                              : f.tagline}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openComposerFor(f.id)}
                          className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 text-[0.7rem] font-semibold text-primary-foreground hover:bg-primary-hover"
                        >
                          <Send className="h-3 w-3" />
                          {locale === 'en' ? 'Peek' : 'Gõ kính'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleInviteFriend(f.id);
                            setFocusViewMode('fullscreen');
                          }}
                          className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-2.5 text-[0.7rem] font-medium text-foreground hover:border-primary/40"
                        >
                          <Headphones className="h-3 w-3 text-primary" />
                          Focus
                        </button>
                        <button
                          type="button"
                          onClick={() => openStarJarTab('capsule')}
                          title={locale === 'en' ? 'Send Time Capsule' : 'Gửi hộp thư tương lai'}
                          className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-primary"
                        >
                          <Mail className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveActorId(activeActorId === f.id ? 'self' : f.id)}
                          title={locale === 'en' ? 'Preview as this friend' : 'Đóng vai test ngó màn hình'}
                          className={cn(
                            'btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border',
                            activeActorId === f.id
                              ? 'border-primary bg-accent text-primary'
                              : 'border-border bg-card text-muted-foreground hover:text-foreground',
                          )}
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavoriteFriend(f.id)}
                          aria-label="Favorite"
                          className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-amber-500"
                        >
                          <Star className={cn('h-3.5 w-3.5', f.favorite && 'fill-amber-400 text-amber-500')} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFriend(f.id)}
                          aria-label="Remove"
                          className="btn-soft inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'requests' && (
            <div className="space-y-5">
              {/* My Friend Code */}
              <div className="sky-window-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 p-4">
                <div>
                  <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-slate-700">
                    {locale === 'en' ? 'Your Friend Code' : 'Mã kết bạn của bạn'}
                  </div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-slate-900">
                    {authUser.friendCode}
                  </div>
                  <div className="text-xs text-slate-700">@{authUser.username}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-semibold text-slate-900 shadow-sm"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? (locale === 'en' ? 'Copied' : 'Đã chép') : (locale === 'en' ? 'Copy code' : 'Chép mã')}
                  </button>
                  <button
                    type="button"
                    onClick={regenerateFriendCode}
                    title={locale === 'en' ? 'Reset code' : 'Đổi mã mới'}
                    className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/85 text-slate-800 shadow-sm"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Add friend form */}
              <form onSubmit={handleSendReq} className="space-y-2.5 rounded-2xl border border-border bg-background/60 p-4">
                <div className="text-xs font-semibold text-foreground">
                  {locale === 'en' ? 'Find by @username or 6-char code' : 'Kết bạn qua @username hoặc mã 6 ký tự'}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setFeedback(null);
                    }}
                    placeholder="@ban.moi hoặc LF-1234"
                    className="h-10 rounded-xl border border-input bg-card px-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                  />
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={locale === 'en' ? 'Short greeting (optional)' : 'Lời chào ngắn (tuỳ chọn)'}
                    className="h-10 rounded-xl border border-input bg-card px-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                  />
                  <button
                    type="submit"
                    className="btn-soft inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {locale === 'en' ? 'Send' : 'Gửi lời mời'}
                  </button>
                </div>
                {feedback && (
                  <p className={cn('m-0 text-xs font-medium', feedback.ok ? 'text-primary' : 'text-rose-600')}>
                    {feedback.msg}
                  </p>
                )}
              </form>

              {/* Pending list */}
              <div className="space-y-2.5">
                {friendRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background/60 p-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <CharacterAvatar config={req.avatar} size={40} showBackdrop />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                          <span>{req.name}</span>
                          <span className="font-mono text-[0.65rem] text-muted-foreground">@{req.username}</span>
                          <span className="rounded-full bg-accent px-2 py-0.5 text-[0.6rem] text-primary">
                            {req.direction === 'incoming'
                              ? locale === 'en'
                                ? 'Incoming'
                                : 'Lời mời đến'
                              : locale === 'en'
                                ? 'Sent'
                                : 'Đã gửi'}
                          </span>
                        </div>
                        {req.note && (
                          <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{req.note}</p>
                        )}
                      </div>
                    </div>

                    {req.direction === 'incoming' ? (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => acceptFriendRequest(req.id)}
                          className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {locale === 'en' ? 'Accept' : 'Đồng ý'}
                        </button>
                        <button
                          type="button"
                          onClick={() => declineFriendRequest(req.id)}
                          className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-3 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <X className="h-3.5 w-3.5" />
                          {locale === 'en' ? 'Decline' : 'Từ chối'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => declineFriendRequest(req.id)}
                        className="btn-soft cursor-pointer rounded-full border border-border bg-card px-3 py-1 text-[0.68rem] text-muted-foreground hover:text-rose-600"
                      >
                        {locale === 'en' ? 'Cancel' : 'Hủy'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-4">
              <div>
                <h2 className="m-0 text-sm font-semibold text-foreground">
                  {locale === 'en' ? 'Open Auth Privacy Controls' : 'Cài đặt riêng tư tài khoản mở'}
                </h2>
                <p className="m-0 text-xs text-muted-foreground">
                  {locale === 'en'
                    ? 'Decide who can reach you, peek onto your screen, or view free/busy blocks.'
                    : 'Chủ động kiểm soát ai được gửi lời mời, cho nhân vật ngó màn hình và xem giờ rảnh.'}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background/60 p-4">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      {locale === 'en' ? 'Who can send friend requests' : 'Ai được gửi lời mời kết bạn'}
                    </div>
                    <div className="text-[0.7rem] text-muted-foreground">
                      {locale === 'en' ? 'Filter by username or friend code only.' : 'Có thể giới hạn chỉ nhận qua mã 6 ký tự.'}
                    </div>
                  </div>
                  <select
                    value={authUser.privacy.friendRequests}
                    onChange={(e) =>
                      updatePrivacy({
                        friendRequests: e.target.value as 'EVERYONE' | 'CODE_ONLY' | 'NOBODY',
                      })
                    }
                    className="h-9 rounded-xl border border-input bg-card px-3 text-xs text-foreground"
                  >
                    <option value="EVERYONE">{locale === 'en' ? 'Everyone' : 'Mọi người'}</option>
                    <option value="CODE_ONLY">{locale === 'en' ? 'Friend code only' : 'Chỉ qua mã 6 ký tự'}</option>
                    <option value="NOBODY">{locale === 'en' ? 'Nobody' : 'Tạm tắt'}</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background/60 p-4">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      {locale === 'en' ? 'Who can peek onto your screen' : 'Ai được cho nhân vật ngó màn hình'}
                    </div>
                    <div className="text-[0.7rem] text-muted-foreground">
                      {locale === 'en' ? 'Protect focus time by allowing favorites only.' : 'Có thể chỉ bật cho bạn thân (gắn sao).'}
                    </div>
                  </div>
                  <select
                    value={authUser.privacy.peekingReminders}
                    onChange={(e) =>
                      updatePrivacy({
                        peekingReminders: e.target.value as 'FRIENDS_ONLY' | 'FAVORITES_ONLY' | 'NOBODY',
                      })
                    }
                    className="h-9 rounded-xl border border-input bg-card px-3 text-xs text-foreground"
                  >
                    <option value="FRIENDS_ONLY">{locale === 'en' ? 'All friends' : 'Tất cả bạn bè'}</option>
                    <option value="FAVORITES_ONLY">{locale === 'en' ? 'Favorites only' : 'Chỉ bạn thân'}</option>
                    <option value="NOBODY">{locale === 'en' ? 'Quiet (Nobody)' : 'Tạm tắt hết'}</option>
                  </select>
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border bg-background/60 p-4">
                  <div>
                    <div className="text-xs font-semibold text-foreground">
                      {locale === 'en' ? 'Share Free/Busy availability (Opt-in)' : 'Chia sẻ lịch Rảnh/Bận với bạn bè (Opt-in)'}
                    </div>
                    <div className="text-[0.7rem] text-muted-foreground">
                      {locale === 'en'
                        ? 'Strips 100% of personal event titles and notes.'
                        : 'Ẩn tuyệt đối 100% tiêu đề và chi tiết sự kiện cá nhân (ADR-006).'}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={authUser.privacy.shareFreeBusy}
                    onChange={(e) => updatePrivacy({ shareFreeBusy: e.target.checked })}
                    className="h-5 w-5 accent-[var(--primary)]"
                  />
                </label>
              </div>
            </div>
          )}
        </VerticalFolderTabsCard>
      </div>
    </div>
  );
}
