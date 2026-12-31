'use client';

import React from 'react';
import { Plus, Sparkles } from 'lucide-react';
import type {
  AvatarConfig,
  FocusActivity,
  FocusVenue,
  FriendProfile,
} from '@lifune/shared';
import { CharacterAvatar, SKIN_TONE_HEX } from '@/components/character/character-avatar';
import {
  TabletopPropSvg,
  VENUE_DESK_THEME,
  VenueChairBackSvg,
} from '@/components/character/focus-venue-scene';
import { cn } from '@/lib/utils';

type SeatEntry =
  | { kind: 'empty'; key: string }
  | { kind: 'self'; key: 'self'; name: string; avatar: AvatarConfig; activity: FocusActivity }
  | { kind: 'friend'; key: string; friend: FriendProfile; activity: FocusActivity; cheered: boolean };

const ACTIVITY_LABELS_VI: Record<FocusActivity, string> = {
  typing: 'Gõ phím',
  reading: 'Đọc sách',
  lofi: 'Nghe lo-fi',
  sketching: 'Vẽ vời',
};

const ACTIVITY_LABELS_EN: Record<FocusActivity, string> = {
  typing: 'Typing',
  reading: 'Reading',
  lofi: 'Lo-fi',
  sketching: 'Sketching',
};

/**
 * Computes balanced centered seats behind the Focus table:
 * - Solo (or 0 friends): 3 chairs -> [empty, YOU, empty] (dead center!)
 * - 2 people (YOU + 1):  4 chairs -> [empty, YOU, Friend1, empty]
 * - 3 people (YOU + 2):  4 chairs -> [Friend1, YOU, Friend2, empty]
 * - 4 people (YOU + 3):  4 chairs -> [Friend1, YOU, Friend2, Friend3]
 */
function buildBalancedSeats({
  selfName,
  selfAvatar,
  selfActivity,
  mode,
  invitedFriends,
  cheeredFriendId,
}: {
  selfName: string;
  selfAvatar: AvatarConfig;
  selfActivity: FocusActivity;
  mode: 'solo' | 'friends';
  invitedFriends: FriendProfile[];
  cheeredFriendId: string | null;
}): SeatEntry[] {
  const selfSeat: SeatEntry = {
    kind: 'self',
    key: 'self',
    name: selfName,
    avatar: selfAvatar,
    activity: selfActivity,
  };

  if (mode === 'solo' || invitedFriends.length === 0) {
    return [
      { kind: 'empty', key: 'empty-l' },
      selfSeat,
      { kind: 'empty', key: 'empty-r' },
    ];
  }

  const friendActivity = (idx: number): FocusActivity =>
    idx === 0 ? 'reading' : idx === 1 ? 'lofi' : 'sketching';

  const toFriendSeat = (f: FriendProfile, idx: number): SeatEntry => ({
    kind: 'friend',
    key: f.id,
    friend: f,
    activity: friendActivity(idx),
    cheered: cheeredFriendId === f.id,
  });

  if (invitedFriends.length === 1) {
    return [
      { kind: 'empty', key: 'empty-l' },
      selfSeat,
      toFriendSeat(invitedFriends[0], 0),
      { kind: 'empty', key: 'empty-r' },
    ];
  }

  if (invitedFriends.length === 2) {
    return [
      toFriendSeat(invitedFriends[0], 0),
      selfSeat,
      toFriendSeat(invitedFriends[1], 1),
      { kind: 'empty', key: 'empty-r' },
    ];
  }

  return [
    toFriendSeat(invitedFriends[0], 0),
    selfSeat,
    toFriendSeat(invitedFriends[1], 1),
    toFriendSeat(invitedFriends[2], 2),
  ];
}

export function FocusDeskStage({
  venue,
  size,
  running,
  locale,
  selfName,
  selfAvatar,
  selfActivity,
  mode,
  invitedFriends,
  cheeredFriendId,
  onCycleSelfActivity,
  onCheerFriend,
  onEmptySeatClick,
}: {
  venue: FocusVenue;
  size: 'fullscreen' | 'card';
  running: boolean;
  locale: 'vi' | 'en';
  selfName: string;
  selfAvatar: AvatarConfig;
  selfActivity: FocusActivity;
  mode: 'solo' | 'friends';
  invitedFriends: FriendProfile[];
  cheeredFriendId: string | null;
  onCycleSelfActivity?: () => void;
  onCheerFriend?: (friendId: string) => void;
  onEmptySeatClick?: () => void;
}) {
  const th = VENUE_DESK_THEME[venue];
  const isCard = size === 'card';
  const seats = buildBalancedSeats({
    selfName,
    selfAvatar,
    selfActivity,
    mode,
    invitedFriends,
    cheeredFriendId,
  });

  const avatarSize = isCard ? 46 : seats.length === 3 ? 116 : 104;
  const chairHeightClass = isCard ? 'h-14 w-12' : 'h-32 w-28 sm:h-36 sm:w-32';
  const actLabels = locale === 'en' ? ACTIVITY_LABELS_EN : ACTIVITY_LABELS_VI;

  return (
    <div className={cn('relative w-full select-none', isCard ? 'h-full flex flex-col justify-end' : '')}>
      {/* Layers 2 & 3: Chairs behind desk + Seated characters tucked behind tabletop */}
      <div
        className={cn(
          'relative z-20 mx-auto flex w-full items-end justify-center',
          isCard ? 'max-w-[20rem] gap-2 px-2 -mb-2.5' : 'max-w-5xl gap-2 px-3 sm:gap-5 sm:px-6 -mb-5',
        )}
      >
        {seats.map((seat, idx) => {
          const seatWidthClass = isCard
            ? 'w-14'
            : seats.length === 3
              ? 'w-[7.5rem] sm:w-[9.5rem]'
              : 'w-[5.75rem] sm:w-[8.75rem]';

          if (seat.kind === 'empty') {
            return (
              <div key={seat.key} className={cn('relative flex flex-col items-center justify-end', seatWidthClass)}>
                {isCard ? (
                  <VenueChairBackSvg venue={venue} empty className={chairHeightClass} />
                ) : (
                  <button
                    type="button"
                    onClick={onEmptySeatClick}
                    title={locale === 'en' ? 'Click to invite a friend' : 'Bấm để rủ bạn ngồi cùng'}
                    className="group relative flex cursor-pointer flex-col items-center justify-end focus-visible:outline-none"
                  >
                    <VenueChairBackSvg
                      venue={venue}
                      empty
                      className={cn(chairHeightClass, 'transition-transform duration-200 group-hover:-translate-y-1')}
                    />
                    <span className="absolute top-6 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/55 px-2 py-0.5 text-[0.62rem] font-semibold text-white/90 opacity-75 transition-all group-hover:scale-105 group-hover:opacity-100">
                      <Plus className="h-3 w-3" />
                      <span className="hidden sm:inline">{locale === 'en' ? 'Invite' : 'Rủ bạn'}</span>
                    </span>
                  </button>
                )}
              </div>
            );
          }

          const isSelf = seat.kind === 'self';
          const avatarCfg = isSelf ? seat.avatar : seat.friend.avatar;
          const isCheered = seat.kind === 'friend' && seat.cheered;
          const exp = isCheered ? 'happy' : isSelf ? (running ? 'calm' : 'happy') : 'calm';

          return (
            <div key={seat.key} className={cn('relative flex flex-col items-center justify-end', seatWidthClass)}>
              {/* Layer 2: Chair back behind character */}
              <div className="pointer-events-none absolute inset-x-0 bottom-1 flex justify-center">
                <VenueChairBackSvg venue={venue} className={chairHeightClass} />
              </div>

              {/* Layer 3: Seated character rising above chair & tucked behind desk edge */}
              {isCard ? (
                <div className="relative z-10 translate-y-1">
                  <CharacterAvatar config={avatarCfg} expression={exp} size={avatarSize} />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (isSelf) onCycleSelfActivity?.();
                    else onCheerFriend?.(seat.friend.id);
                  }}
                  title={
                    isSelf
                      ? locale === 'en'
                        ? 'Click to switch activity'
                        : 'Bấm để đổi hoạt động trên bàn'
                      : locale === 'en'
                        ? `Cheer ${seat.friend.name}`
                        : `Gửi cổ vũ tới ${seat.friend.name}`
                  }
                  className={cn(
                    'group relative z-10 cursor-pointer translate-y-3 transition-transform duration-200 hover:translate-y-2 focus-visible:outline-none',
                    isCheered ? 'char-knock' : running && 'char-bob',
                  )}
                  style={!isCheered && running ? { animationDelay: `${idx * 0.4}s` } : undefined}
                >
                  <CharacterAvatar
                    config={avatarCfg}
                    expression={exp}
                    cheered={isCheered}
                    size={avatarSize}
                  />
                  {!isSelf && isCheered && (
                    <span className="hud-enter pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-amber-300 px-2 py-0.5 text-[0.62rem] font-bold text-slate-900 shadow-sm">
                      <Sparkles className="mr-0.5 inline h-2.5 w-2.5" />
                      Yay!
                    </span>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Layer 4: Foreground Wooden Desk Tabletop + Props & Hands + Nameplates */}
      <div
        className={cn('relative z-30 w-full border-t-2', isCard ? 'h-8' : 'min-h-[6.5rem] sm:min-h-[7.25rem]')}
        style={{
          background: `linear-gradient(180deg, ${th.deskTopFrom} 0%, ${th.deskTopTo} 58%, ${th.deskFront} 58%, ${th.deskFront} 100%)`,
          borderColor: th.deskEdge,
          boxShadow: `inset 0 2px 0 ${th.lightSpill}, 0 -8px 24px rgba(0,0,0,0.22)`,
        }}
      >
        {/* Soft window/lamp light spill sheen across tabletop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
          style={{
            background: `radial-gradient(ellipse 60% 100% at 50% 0%, ${th.lightSpill}, transparent 75%)`,
          }}
        />

        {/* Tabletop edge bevel line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[58%] h-px opacity-75"
          style={{ backgroundColor: th.deskBorder }}
        />

        {/* Props + Hands resting directly on tabletop surface */}
        <div
          className={cn(
            'relative z-10 mx-auto flex w-full items-start justify-center',
            isCard ? 'max-w-[20rem] gap-2 px-2 -mt-2' : 'max-w-5xl gap-2 px-3 sm:gap-5 sm:px-6 -mt-5 sm:-mt-6',
          )}
        >
          {seats.map((seat) => {
            const seatWidthClass = isCard
              ? 'w-14'
              : seats.length === 3
                ? 'w-[7.5rem] sm:w-[9.5rem]'
                : 'w-[5.75rem] sm:w-[8.75rem]';

            if (seat.kind === 'empty') {
              return <div key={seat.key} className={seatWidthClass} />;
            }

            const isSelf = seat.kind === 'self';
            const avatarCfg = isSelf ? seat.avatar : seat.friend.avatar;
            const skinHex = SKIN_TONE_HEX[avatarCfg.skinTone]?.fill ?? '#fbd6be';

            return (
              <div key={seat.key} className={cn('flex flex-col items-center', seatWidthClass)}>
                <TabletopPropSvg
                  activity={seat.activity}
                  skinHex={skinHex}
                  running={running}
                  className={isCard ? 'h-6 w-12' : 'h-12 w-24 sm:h-14 sm:w-32'}
                />

                {!isCard && (
                  <div className="mt-2 flex items-center justify-center gap-1">
                    {isSelf ? (
                      <button
                        type="button"
                        onClick={onCycleSelfActivity}
                        className="btn-soft cursor-pointer rounded-full px-2.5 py-0.5 text-[0.65rem] font-semibold shadow-xs"
                        style={{ backgroundColor: th.badgeBg, color: th.badgeText }}
                      >
                        {seat.name} ({locale === 'en' ? 'You' : 'Bạn'}) ·{' '}
                        <span className="opacity-80">{actLabels[seat.activity]}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCheerFriend?.(seat.friend.id)}
                        className="btn-soft inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.65rem] font-semibold shadow-xs"
                        style={{ backgroundColor: th.badgeBg, color: th.badgeText }}
                      >
                        <span>{seat.friend.name}</span>
                        <Sparkles className="h-2.5 w-2.5 text-amber-300" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
