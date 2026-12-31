'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_AVATAR_COMPANION,
  DEFAULT_AVATAR_FOURTH,
  DEFAULT_AVATAR_PRIMARY,
  DEFAULT_AVATAR_THIRD,
  type AvatarConfig,
  type AvatarExpression,
  type CharacterMemberProfile,
  type FocusActivity,
  type FocusAmbience,
  type FocusTaskItem,
  type FocusVenue,
  type FocusViewMode,
  type FriendProfile,
  type FriendRequest,
  type PeekReminder,
  type PeekReminderTone,
  type StarJarColor,
  type StarJarEntry,
  type StarJarSource,
  type TimeCapsule,
  type TransactionType,
  type UserPrivacySettings,
} from '@lifune/shared';
import type { CharacterReactionProp } from '@/components/character/character-avatar';
import {
  focusAmbience,
  playBubblePopSfx,
  playCelebrateSfx,
  playCheerSfx,
  playKnockSfx,
  playStarChimeSfx,
} from '@/lib/companion-audio';
import { useTheme } from '@/providers/theme-provider';

const STORAGE_KEY = 'lifune.companion.v2';

export const VENUE_DEFAULT_AMBIENCE: Record<FocusVenue, FocusAmbience> = {
  'coffee-shop': 'cafe',
  'sunset-library': 'library',
  'starry-window': 'brown-noise',
  'pine-cabin': 'forest',
};

export interface AuthUserProfile {
  isAuthenticated: boolean;
  isDemoMode: boolean;
  email: string;
  username: string;
  friendCode: string;
  name: string;
  tagline: string;
  avatar: AvatarConfig;
  privacy: UserPrivacySettings;
}

export interface DemoTaskItem {
  id: string;
  title: string;
  tag: string;
  dueLabel: string;
  priority: 'high' | 'normal' | 'low';
  done: boolean;
}

export interface DemoHabitItem {
  id: string;
  title: string;
  targetDays: number;
  days: boolean[];
}

export interface DemoMealItem {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
}

export interface DemoTransactionItem {
  id: string;
  title: string;
  type: TransactionType;
  amountVnd: number;
  category: string;
  dateLabel: string;
}

export interface LivingMetrics {
  waterCups: number;
  mealsLogged: number;
  budgetLimitVnd: number;
  budgetPercent: number;
  habitStreakDays: number;
  tasksDoneToday: number;
}

export interface LivingReaction {
  expression: AvatarExpression;
  prop: CharacterReactionProp;
  tone: 'info' | 'warn' | 'celebrate' | 'cozy';
  messageVi: string;
  messageEn: string;
}

export interface FocusState {
  viewMode: FocusViewMode;
  running: boolean;
  durationMinutes: 15 | 25 | 45;
  remainingSeconds: number;
  venue: FocusVenue;
  mode: 'solo' | 'friends';
  invitedFriendIds: string[];
  cheeredFriendId: string | null;
  activity: FocusActivity;
  ambience: FocusAmbience;
  ambienceVolume: number;
  checklist: FocusTaskItem[];
}

interface PersistedState {
  authUser: AuthUserProfile;
  friends: FriendProfile[];
  friendRequests: FriendRequest[];
  activeActorId: string;
  reminders: PeekReminder[];
  dndEnabled: boolean;
  waterCups: number;
  budgetLimitVnd: number;
  budgetOverridePercent: number | null;
  tasks: DemoTaskItem[];
  habits: DemoHabitItem[];
  meals: DemoMealItem[];
  transactions: DemoTransactionItem[];
  starJar: StarJarEntry[];
  timeCapsules: TimeCapsule[];
  focusChecklist: FocusTaskItem[];
}

function makeFriendCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `LF-${num}`;
}

function pickRandom<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

const STAR_COLORS: readonly StarJarColor[] = ['butter', 'peach', 'mint', 'sky', 'lavender', 'rose'];

const AVATAR_POOLS = {
  faceShape: ['round', 'oval', 'soft-square', 'heart'] as const,
  skinTone: ['porcelain', 'peach', 'warm-beige', 'honey', 'caramel', 'cocoa'] as const,
  hairStyle: [
    'short-fluff',
    'bob-cut',
    'wavy-long',
    'bun-top',
    'curly-puff',
    'side-part',
    'twin-tails',
    'messy-spiky',
  ] as const,
  hairColor: [
    'espresso',
    'chestnut',
    'midnight',
    'honey-blonde',
    'rose-pastel',
    'lavender',
    'sage',
    'silver',
  ] as const,
  eyeStyle: ['sparkle', 'round', 'smiling', 'cat-eye', 'sleepy', 'starry'] as const,
  mouthStyle: ['gentle-smile', 'cat-w', 'open-joy', 'whistle', 'shy-curve', 'grin'] as const,
  cheekStyle: ['soft-blush', 'peach-glow', 'freckles', 'star-sticker', 'none'] as const,
  glasses: ['none', 'round-gold', 'square-ink', 'cat-rose', 'half-rim'] as const,
  hat: [
    'none',
    'beret',
    'beanie',
    'sprout-clip',
    'star-hairpin',
    'cat-ears',
    'headphones',
    'sleep-cap',
  ] as const,
  outfit: [
    'cozy-sweater',
    'collared-shirt',
    'hoodie',
    'cardigan',
    'overalls',
    'striped-tee',
  ] as const,
  outfitColor: ['pine', 'sky', 'peach', 'lavender', 'butter', 'ink'] as const,
  shoulderPet: [
    'none',
    'mini-marten',
    'cloud-cat',
    'baby-duck',
    'star-sprite',
    'sprout-frog',
  ] as const,
  backdropColor: ['cream', 'mint', 'blush', 'sky', 'lavender', 'sunset'] as const,
};

function buildSeedState(): PersistedState {
  const now = Date.now();
  const hourMs = 3_600_000;
  const dayMs = 86_400_000;

  return {
    authUser: {
      isAuthenticated: true,
      isDemoMode: true,
      email: 'minh@lifune.app',
      username: 'minh.tune',
      friendCode: 'LF-8429',
      name: 'Minh',
      tagline: 'Giữ nhịp sống êm và vui mỗi ngày',
      avatar: { ...DEFAULT_AVATAR_PRIMARY },
      privacy: {
        friendRequests: 'EVERYONE',
        peekingReminders: 'FRIENDS_ONLY',
        shareFreeBusy: true,
      },
    },
    friends: [
      {
        id: 'friend-linh',
        username: 'linh.mist',
        friendCode: 'LF-2041',
        name: 'Linh',
        tagline: 'Trà ô long & ngắm hoàng hôn',
        status: 'focusing',
        focusVenue: 'coffee-shop',
        focusTask: 'Đọc nốt chương 4',
        shareFreeBusy: true,
        favorite: true,
        avatar: { ...DEFAULT_AVATAR_COMPANION },
      },
      {
        id: 'friend-an',
        username: 'an.nhien',
        friendCode: 'LF-5518',
        name: 'An Nhiên',
        tagline: 'Vẽ màu nước & nghe mưa rơi',
        status: 'focusing',
        focusVenue: 'sunset-library',
        focusTask: 'Phác thảo bìa sổ tay',
        shareFreeBusy: true,
        favorite: false,
        avatar: { ...DEFAULT_AVATAR_THIRD },
      },
      {
        id: 'friend-khoa',
        username: 'khoa.dev',
        friendCode: 'LF-7392',
        name: 'Khoa',
        tagline: 'Tập gym đều & build side-project',
        status: 'online',
        focusVenue: 'starry-window',
        focusTask: 'Viết tài liệu API',
        shareFreeBusy: false,
        favorite: false,
        avatar: { ...DEFAULT_AVATAR_FOURTH },
      },
    ],
    friendRequests: [
      {
        id: 'req-in-1',
        direction: 'incoming',
        username: 'huy.sky',
        name: 'Huy',
        note: 'Mình thấy mã bạn bè của cậu — kết bạn ngồi Focus chung nhé!',
        avatar: { ...DEFAULT_AVATAR_FOURTH, hairColor: 'chestnut', outfitColor: 'pine', hat: 'beanie' },
        status: 'PENDING',
        createdAt: new Date(now - 3 * hourMs).toISOString(),
      },
      {
        id: 'req-out-1',
        direction: 'outgoing',
        username: 'vy.clouds',
        name: 'Vy',
        note: 'Chào cậu, kết bạn trên Lifune nha!',
        avatar: { ...DEFAULT_AVATAR_THIRD, hairColor: 'rose-pastel', outfitColor: 'peach' },
        status: 'PENDING',
        createdAt: new Date(now - 18 * hourMs).toISOString(),
      },
    ],
    activeActorId: 'self',
    reminders: [
      {
        id: 'peek-seed-1',
        senderId: 'friend-linh',
        recipientId: 'self',
        message: 'Cốc cốc! Ngồi lâu rồi đó, uống 1 ngụm nước đi nào!',
        tone: 'knock',
        createdAt: new Date(now - 14 * 60_000).toISOString(),
        repliedCount: 0,
      },
      {
        id: 'peek-seed-2',
        senderId: 'friend-an',
        recipientId: 'self',
        message: 'Tớ đang ở Thư viện hoàng hôn nè, vào ngồi Focus chung không?',
        tone: 'gentle',
        createdAt: new Date(now - 2 * hourMs).toISOString(),
        repliedCount: 0,
      },
    ],
    dndEnabled: false,
    waterCups: 4,
    budgetLimitVnd: 15_000_000,
    budgetOverridePercent: null,
    tasks: [
      { id: 't-1', title: 'Hoàn thiện kế hoạch tuần mới', tag: 'Cá nhân', dueLabel: 'Hôm nay', priority: 'high', done: true },
      { id: 't-2', title: 'Trả lời tin nhắn & hẹn lịch cà phê', tag: 'Xã hội', dueLabel: 'Hôm nay', priority: 'normal', done: true },
      { id: 't-3', title: 'Đọc 20 trang sách buổi tối', tag: 'Học tập', dueLabel: '21:00', priority: 'normal', done: false },
      { id: 't-4', title: 'Dọn gọn file tài liệu trên máy', tag: 'Việc nhà', dueLabel: 'Ngày mai', priority: 'low', done: false },
      { id: 't-5', title: 'Kiểm tra lại ngân sách tháng', tag: 'Tài chính', dueLabel: 'Thứ 6', priority: 'high', done: false },
    ],
    habits: [
      { id: 'h-1', title: 'Đọc sách 20 phút', targetDays: 6, days: [true, true, true, true, true, true, true] },
      { id: 'h-2', title: 'Uống đủ 8 ly nước', targetDays: 7, days: [true, true, false, true, true, true, false] },
      { id: 'h-3', title: 'Tập thể dục 35 phút', targetDays: 4, days: [true, false, true, false, true, true, false] },
      { id: 'h-4', title: 'Ngủ trước 23:30', targetDays: 5, days: [true, true, true, false, true, false, true] },
    ],
    meals: [
      { id: 'm-1', name: 'Bữa sáng yến mạch & trứng', kcal: 540, protein: 34, carbs: 58, fat: 18, time: '07:45' },
      { id: 'm-2', name: '200g ức gà & 150g cơm trắng', kcal: 590, protein: 64, carbs: 52, fat: 11, time: '12:15' },
    ],
    transactions: [
      { id: 'tx-1', title: 'Lương / Thu nhập tháng', type: 'INCOME', amountVnd: 22_000_000, category: 'Thu nhập', dateLabel: '01/12' },
      { id: 'tx-2', title: 'Ăn uống & đi chợ', type: 'EXPENSE', amountVnd: 4_850_000, category: 'Ăn uống', dateLabel: '18/12' },
      { id: 'tx-3', title: 'Thuê nhà & điện nước', type: 'EXPENSE', amountVnd: 3_570_000, category: 'Sinh hoạt', dateLabel: '05/12' },
      { id: 'tx-4', title: 'Chuyển sang quỹ tiết kiệm', type: 'TRANSFER', amountVnd: 4_000_000, category: 'Chuyển khoản', dateLabel: '06/12' },
    ],
    starJar: [
      { id: 'star-1', source: 'habit', label: 'Giữ streak đọc sách 7 ngày', color: 'butter', authorId: 'self', createdAt: new Date(now - 4 * dayMs).toISOString() },
      { id: 'star-2', source: 'task', label: 'Hoàn thành dọn gọn hộp thư', color: 'mint', authorId: 'self', createdAt: new Date(now - 3 * dayMs).toISOString() },
      { id: 'star-3', source: 'focus', label: 'Phiên Focus 25p ở Quán Cà Phê Mưa', color: 'sky', authorId: 'self', createdAt: new Date(now - 2 * dayMs).toISOString() },
      { id: 'star-4', source: 'nudge', label: 'Linh nhắc uống đủ nước', color: 'peach', authorId: 'friend-linh', createdAt: new Date(now - 1.5 * dayMs).toISOString() },
      { id: 'star-5', source: 'memory', label: 'Hoàng hôn hôm nay màu đẹp quá', color: 'lavender', authorId: 'self', createdAt: new Date(now - 20 * hourMs).toISOString() },
      { id: 'star-6', source: 'task', label: 'Lên kế hoạch chi tiêu tháng mới', color: 'rose', authorId: 'self', createdAt: new Date(now - 5 * hourMs).toISOString() },
    ],
    timeCapsules: [
      {
        id: 'cap-ready',
        authorId: 'friend-linh',
        recipientId: 'self',
        title: 'Lời nhắn đầu tháng trước',
        body: 'Nếu hôm nay có hơi mệt một chút thì đừng vội nhé. Cậu đã đi xa hơn tháng trước rất nhiều rồi đó — làm một ly trà ấm rồi tự thưởng mình 10 phút nghỉ ngơi nha!',
        unlockAt: new Date(now - 2 * dayMs).toISOString(),
        createdAt: new Date(now - 32 * dayMs).toISOString(),
      },
      {
        id: 'cap-future',
        authorId: 'self',
        recipientId: 'self',
        title: 'Hộp thư gửi 30 ngày sau',
        body: 'Chào cậu của tháng tới! Hy vọng thói quen ngủ sớm vẫn đang được giữ đều và quỹ dự phòng tăng thêm kha khá.',
        unlockAt: new Date(now + 30 * dayMs).toISOString(),
        createdAt: new Date(now - 1 * dayMs).toISOString(),
      },
    ],
    focusChecklist: [
      { id: 'fc-1', title: 'Đọc 20 trang sách buổi tối', done: false },
      { id: 'fc-2', title: 'Phác thảo note ý tưởng tuần tới', done: false },
      { id: 'fc-3', title: 'Uống 1 ly nước ấm trước khi nghỉ', done: true },
    ],
  };
}

interface CompanionContextValue {
  // Open Auth
  authUser: AuthUserProfile;
  registerAccount: (payload: {
    email: string;
    name: string;
    username: string;
    avatar: AvatarConfig;
  }) => void;
  loginAccount: (payload: { email: string; name?: string }) => void;
  enterDemoMode: () => void;
  logoutAccount: () => void;
  updatePrivacy: (patch: Partial<UserPrivacySettings>) => void;
  regenerateFriendCode: () => void;

  // Characters & Demo Role Switcher
  members: CharacterMemberProfile[];
  friends: FriendProfile[];
  friendRequests: FriendRequest[];
  pendingIncomingCount: number;
  activeActor: CharacterMemberProfile;
  otherMember: CharacterMemberProfile;
  activeActorId: string;
  setActiveActorId: (id: string) => void;
  toggleDemoActor: () => void;
  getMemberById: (id: string) => CharacterMemberProfile;
  updateMemberProfile: (
    id: string,
    patch: Partial<Pick<CharacterMemberProfile, 'name' | 'tagline'>>,
  ) => void;
  updateMemberAvatar: (id: string, patch: Partial<AvatarConfig>) => void;
  randomizeAvatar: (id: string) => void;

  // Friend actions
  sendFriendRequest: (query: string, note?: string) => { ok: boolean; error?: string };
  acceptFriendRequest: (id: string) => void;
  declineFriendRequest: (id: string) => void;
  removeFriend: (id: string) => void;
  toggleFavoriteFriend: (id: string) => void;

  // Peeking reminders & nudges
  reminders: PeekReminder[];
  activePeeks: PeekReminder[];
  activePeek: PeekReminder | null;
  activePeekIndex: number;
  peekExpanded: boolean;
  setPeekExpanded: (value: boolean) => void;
  dndEnabled: boolean;
  setDndEnabled: (value: boolean) => void;
  toggleDnd: () => void;
  nextPeek: () => void;
  prevPeek: () => void;
  sendReminder: (payload: {
    message: string;
    tone: PeekReminderTone;
    targetMemberId?: string;
  }) => void;
  completeReminder: (id: string) => void;
  snoozeReminder: (id: string, minutes?: number) => void;
  replyToReminder: (id: string, kind: 'boop' | 'heart') => void;

  // Interactive Module Demo Data
  tasks: DemoTaskItem[];
  addTask: (title: string, tag?: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  habits: DemoHabitItem[];
  toggleHabitDay: (habitId: string, dayIdx: number) => void;
  meals: DemoMealItem[];
  addQuickMeal: (meal: Omit<DemoMealItem, 'id'>) => void;
  transactions: DemoTransactionItem[];
  addQuickTransaction: (tx: Omit<DemoTransactionItem, 'id'>) => void;

  // Living reactions
  livingMetrics: LivingMetrics;
  livingReaction: LivingReaction;
  drinkWater: () => void;
  logMeal: () => void;
  adjustBudgetDemo: (percent: number) => void;
  completeDemoTask: () => void;
  setHabitStreakDemo: (days: number) => void;

  // Star Jar & Time Capsules
  starJar: StarJarEntry[];
  lastDroppedStarId: string | null;
  addStar: (source: StarJarSource, label: string, color?: StarJarColor) => void;
  timeCapsules: TimeCapsule[];
  readyCapsulesCount: number;
  createCapsule: (payload: {
    title: string;
    body: string;
    unlockAt: string;
    recipientId: string;
  }) => void;
  openCapsule: (id: string) => void;

  // 3-State Focus Room
  focus: FocusState;
  setFocusViewMode: (mode: FocusViewMode) => void;
  setFocusOpen: (open: boolean) => void;
  startFocus: () => void;
  pauseFocus: () => void;
  resetFocus: () => void;
  setFocusDuration: (minutes: 15 | 25 | 45) => void;
  setFocusVenue: (venue: FocusVenue) => void;
  setFocusMode: (mode: 'solo' | 'friends') => void;
  toggleInviteFriend: (friendId: string) => void;
  cheerFriend: (friendId: string) => void;
  setFocusActivity: (activity: FocusActivity) => void;
  setFocusAmbience: (ambience: FocusAmbience) => void;
  setFocusAmbienceVolume: (volume: number) => void;
  addFocusTask: (title: string) => void;
  toggleFocusTask: (id: string) => void;
  removeFocusTask: (id: string) => void;
  completeFocusNow: () => void;

  // Drawers
  studioOpen: boolean;
  setStudioOpen: (open: boolean) => void;
  studioMemberId: string;
  openStudioFor: (memberId?: string) => void;
  composerOpen: boolean;
  setComposerOpen: (open: boolean) => void;
  composerTargetId: string | null;
  openComposerFor: (memberId?: string) => void;
  starJarOpen: boolean;
  setStarJarOpen: (open: boolean) => void;
  starJarTab: 'jar' | 'postcard' | 'capsule';
  setStarJarTab: (tab: 'jar' | 'postcard' | 'capsule') => void;
  openStarJarTab: (tab: 'jar' | 'postcard' | 'capsule') => void;
}

const CompanionContext = createContext<CompanionContextValue | null>(null);

export function CompanionProvider({ children }: { children: React.ReactNode }) {
  const { soundEnabled, resolvedSky } = useTheme();

  const [state, setState] = useState<PersistedState>(() => buildSeedState());
  const [hydrated, setHydrated] = useState(false);

  const [peekExpanded, setPeekExpanded] = useState(true);
  const [activePeekIndex, setActivePeekIndex] = useState(0);
  const [lastDroppedStarId, setLastDroppedStarId] = useState<string | null>(null);

  const [studioOpen, setStudioOpen] = useState(false);
  const [studioMemberId, setStudioMemberId] = useState('self');
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerTargetId, setComposerTargetId] = useState<string | null>(null);
  const [starJarOpen, setStarJarOpen] = useState(false);
  const [starJarTab, setStarJarTab] = useState<'jar' | 'postcard' | 'capsule'>('jar');

  const [focus, setFocus] = useState<FocusState>({
    viewMode: 'closed',
    running: false,
    durationMinutes: 25,
    remainingSeconds: 25 * 60,
    venue: 'coffee-shop',
    mode: 'friends',
    invitedFriendIds: ['friend-linh', 'friend-an'],
    cheeredFriendId: null,
    activity: 'typing',
    ambience: 'cafe',
    ambienceVolume: 0.55,
    checklist: buildSeedState().focusChecklist,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        const seed = buildSeedState();
        const merged: PersistedState = {
          ...seed,
          ...parsed,
          authUser: parsed.authUser ? { ...seed.authUser, ...parsed.authUser } : seed.authUser,
          friends: Array.isArray(parsed.friends) ? parsed.friends : seed.friends,
          friendRequests: Array.isArray(parsed.friendRequests)
            ? parsed.friendRequests
            : seed.friendRequests,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
          habits: Array.isArray(parsed.habits) ? parsed.habits : seed.habits,
          meals: Array.isArray(parsed.meals) ? parsed.meals : seed.meals,
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : seed.transactions,
          reminders: Array.isArray(parsed.reminders) ? parsed.reminders : seed.reminders,
          starJar: Array.isArray(parsed.starJar) ? parsed.starJar : seed.starJar,
          timeCapsules: Array.isArray(parsed.timeCapsules) ? parsed.timeCapsules : seed.timeCapsules,
          focusChecklist: Array.isArray(parsed.focusChecklist)
            ? parsed.focusChecklist
            : seed.focusChecklist,
        };
        setState(merged);
        setFocus((prev) => ({ ...prev, checklist: merged.focusChecklist }));
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, focusChecklist: focus.checklist }));
    } catch {
      // ignore quota / private mode
    }
  }, [hydrated, state, focus.checklist]);

  // Flatten self + friends into CharacterMemberProfile[]
  const members = useMemo<CharacterMemberProfile[]>(
    () => [
      {
        id: 'self',
        name: state.authUser.name,
        tagline: state.authUser.tagline,
        avatar: state.authUser.avatar,
      },
      ...state.friends.map((f) => ({
        id: f.id,
        name: f.name,
        tagline: f.tagline,
        avatar: f.avatar,
      })),
    ],
    [state.authUser, state.friends],
  );

  const activeActor = useMemo(
    () => members.find((m) => m.id === state.activeActorId) ?? members[0],
    [members, state.activeActorId],
  );

  const otherMember = useMemo(
    () => members.find((m) => m.id !== activeActor.id) ?? members[0],
    [members, activeActor.id],
  );

  const getMemberById = useCallback(
    (id: string) => members.find((m) => m.id === id) ?? members[0],
    [members],
  );

  const addStar = useCallback(
    (source: StarJarSource, label: string, color?: StarJarColor) => {
      const id = `star-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const chosen = color ?? pickRandom(STAR_COLORS);
      setState((prev) => ({
        ...prev,
        starJar: [
          {
            id,
            source,
            label: label.slice(0, 80),
            color: chosen,
            authorId: prev.activeActorId,
            createdAt: new Date().toISOString(),
          },
          ...prev.starJar,
        ].slice(0, 48),
      }));
      setLastDroppedStarId(id);
      if (soundEnabled) playStarChimeSfx();
      window.setTimeout(() => {
        setLastDroppedStarId((curr) => (curr === id ? null : curr));
      }, 900);
    },
    [soundEnabled],
  );

  // Open Auth actions
  const registerAccount = useCallback(
    ({
      email,
      name,
      username,
      avatar,
    }: {
      email: string;
      name: string;
      username: string;
      avatar: AvatarConfig;
    }) => {
      const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 24) || 'lifuner';
      setState((prev) => ({
        ...prev,
        authUser: {
          ...prev.authUser,
          isAuthenticated: true,
          isDemoMode: false,
          email: email.trim(),
          name: name.trim().slice(0, 24) || cleanUser,
          username: cleanUser,
          friendCode: makeFriendCode(),
          avatar,
        },
        activeActorId: 'self',
      }));
      addStar('memory', 'Chào mừng gia nhập Lifune!', 'butter');
    },
    [addStar],
  );

  const loginAccount = useCallback(({ email, name }: { email: string; name?: string }) => {
    const derivedName = name?.trim() || email.split('@')[0]?.slice(0, 24) || 'Minh';
    setState((prev) => ({
      ...prev,
      authUser: {
        ...prev.authUser,
        isAuthenticated: true,
        isDemoMode: false,
        email: email.trim(),
        name: derivedName,
      },
      activeActorId: 'self',
    }));
  }, []);

  const enterDemoMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      authUser: { ...prev.authUser, isAuthenticated: true, isDemoMode: true },
      activeActorId: 'self',
    }));
  }, []);

  const logoutAccount = useCallback(() => {
    setState((prev) => ({
      ...prev,
      authUser: { ...prev.authUser, isAuthenticated: false },
      activeActorId: 'self',
    }));
  }, []);

  const updatePrivacy = useCallback((patch: Partial<UserPrivacySettings>) => {
    setState((prev) => ({
      ...prev,
      authUser: { ...prev.authUser, privacy: { ...prev.authUser.privacy, ...patch } },
    }));
  }, []);

  const regenerateFriendCode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      authUser: { ...prev.authUser, friendCode: makeFriendCode() },
    }));
    if (soundEnabled) playBubblePopSfx();
  }, [soundEnabled]);

  // Avatar & Profile updates
  const updateMemberProfile = useCallback(
    (id: string, patch: Partial<Pick<CharacterMemberProfile, 'name' | 'tagline'>>) => {
      setState((prev) => {
        if (id === 'self') {
          return { ...prev, authUser: { ...prev.authUser, ...patch } };
        }
        return {
          ...prev,
          friends: prev.friends.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        };
      });
    },
    [],
  );

  const updateMemberAvatar = useCallback((id: string, patch: Partial<AvatarConfig>) => {
    setState((prev) => {
      if (id === 'self') {
        return {
          ...prev,
          authUser: { ...prev.authUser, avatar: { ...prev.authUser.avatar, ...patch } },
        };
      }
      return {
        ...prev,
        friends: prev.friends.map((f) =>
          f.id === id ? { ...f, avatar: { ...f.avatar, ...patch } } : f,
        ),
      };
    });
  }, []);

  const randomizeAvatar = useCallback(
    (id: string) => {
      const randomConfig: AvatarConfig = {
        faceShape: pickRandom(AVATAR_POOLS.faceShape),
        skinTone: pickRandom(AVATAR_POOLS.skinTone),
        hairStyle: pickRandom(AVATAR_POOLS.hairStyle),
        hairColor: pickRandom(AVATAR_POOLS.hairColor),
        eyeStyle: pickRandom(AVATAR_POOLS.eyeStyle),
        mouthStyle: pickRandom(AVATAR_POOLS.mouthStyle),
        cheekStyle: pickRandom(AVATAR_POOLS.cheekStyle),
        glasses: Math.random() > 0.5 ? pickRandom(AVATAR_POOLS.glasses) : 'none',
        hat: Math.random() > 0.25 ? pickRandom(AVATAR_POOLS.hat) : 'none',
        outfit: pickRandom(AVATAR_POOLS.outfit),
        outfitColor: pickRandom(AVATAR_POOLS.outfitColor),
        shoulderPet: Math.random() > 0.2 ? pickRandom(AVATAR_POOLS.shoulderPet) : 'none',
        backdropColor: pickRandom(AVATAR_POOLS.backdropColor),
      };
      updateMemberAvatar(id, randomConfig);
      if (soundEnabled) playBubblePopSfx();
    },
    [soundEnabled, updateMemberAvatar],
  );

  // Friend actions
  const sendFriendRequest = useCallback(
    (query: string, note?: string): { ok: boolean; error?: string } => {
      const clean = query.trim().replace(/^@/, '');
      if (clean.length < 2) {
        return { ok: false, error: 'Nhập @username hoặc mã bạn bè (vd: LF-1234).' };
      }
      const lower = clean.toLowerCase();
      if (lower === state.authUser.username.toLowerCase() || clean.toUpperCase() === state.authUser.friendCode) {
        return { ok: false, error: 'Không thể gửi lời mời tới chính mình.' };
      }
      if (
        state.friends.some(
          (f) => f.username.toLowerCase() === lower || f.friendCode.toUpperCase() === clean.toUpperCase(),
        )
      ) {
        return { ok: false, error: 'Hai bạn đã nằm trong danh sách bạn bè rồi.' };
      }
      const req: FriendRequest = {
        id: `req-${Date.now()}`,
        direction: 'outgoing',
        username: clean.toLowerCase().replace(/[^a-z0-9._]/g, ''),
        name: clean.toUpperCase().startsWith('LF-') ? `Bạn ${clean.toUpperCase()}` : clean.slice(0, 20),
        note: note?.trim().slice(0, 120) || 'Kết bạn ngồi Focus chung trên Lifune nhé!',
        avatar: { ...DEFAULT_AVATAR_THIRD, backdropColor: pickRandom(AVATAR_POOLS.backdropColor) },
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        friendRequests: [req, ...prev.friendRequests],
      }));
      if (soundEnabled) playBubblePopSfx();
      return { ok: true };
    },
    [state.authUser.friendCode, state.authUser.username, state.friends, soundEnabled],
  );

  const acceptFriendRequest = useCallback(
    (id: string) => {
      setState((prev) => {
        const req = prev.friendRequests.find((r) => r.id === id);
        if (!req) return prev;
        const newFriend: FriendProfile = {
          id: `friend-${Date.now()}`,
          username: req.username,
          friendCode: makeFriendCode(),
          name: req.name,
          tagline: 'Vừa kết bạn trên Lifune',
          status: 'online',
          focusVenue: 'coffee-shop',
          shareFreeBusy: true,
          favorite: false,
          avatar: req.avatar,
        };
        return {
          ...prev,
          friends: [newFriend, ...prev.friends],
          friendRequests: prev.friendRequests.filter((r) => r.id !== id),
        };
      });
      addStar('memory', 'Có thêm 1 người bạn mới trên Lifune!', 'mint');
    },
    [addStar],
  );

  const declineFriendRequest = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      friendRequests: prev.friendRequests.filter((r) => r.id !== id),
    }));
  }, []);

  const removeFriend = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.filter((f) => f.id !== id),
      activeActorId: prev.activeActorId === id ? 'self' : prev.activeActorId,
    }));
  }, []);

  const toggleFavoriteFriend = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) => (f.id === id ? { ...f, favorite: !f.favorite } : f)),
    }));
  }, []);

  const pendingIncomingCount = useMemo(
    () => state.friendRequests.filter((r) => r.direction === 'incoming' && r.status === 'PENDING').length,
    [state.friendRequests],
  );

  // Peeking reminders
  const activePeeks = useMemo(() => {
    const now = Date.now();
    return state.reminders.filter((r) => {
      if (r.recipientId !== activeActor.id) return false;
      if (r.completedAt) return false;
      if (r.snoozedUntil && new Date(r.snoozedUntil).getTime() > now) return false;
      return true;
    });
  }, [state.reminders, activeActor.id]);

  const safePeekIndex =
    activePeeks.length === 0 ? 0 : Math.min(activePeekIndex, activePeeks.length - 1);
  const activePeek = activePeeks[safePeekIndex] ?? null;

  const setActiveActorId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeActorId: id }));
    setActivePeekIndex(0);
    setPeekExpanded(true);
  }, []);

  const toggleDemoActor = useCallback(() => {
    setState((prev) => {
      if (prev.activeActorId === 'self' && prev.friends[0]) {
        return { ...prev, activeActorId: prev.friends[0].id };
      }
      return { ...prev, activeActorId: 'self' };
    });
    setActivePeekIndex(0);
    setPeekExpanded(true);
  }, []);

  const sendReminder = useCallback(
    ({
      message,
      tone,
      targetMemberId,
    }: {
      message: string;
      tone: PeekReminderTone;
      targetMemberId?: string;
    }) => {
      const clean = message.trim().slice(0, 160);
      if (!clean) return;
      const recipientId = targetMemberId ?? otherMember.id;
      const reminder: PeekReminder = {
        id: `peek-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        senderId: activeActor.id,
        recipientId,
        message: clean,
        tone,
        createdAt: new Date().toISOString(),
        repliedCount: 0,
      };
      setState((prev) => ({
        ...prev,
        reminders: [reminder, ...prev.reminders].slice(0, 30),
      }));
      if (recipientId === activeActor.id) {
        setActivePeekIndex(0);
        setPeekExpanded(true);
      }
      if (soundEnabled) {
        if (tone === 'knock') playKnockSfx();
        else if (tone === 'celebrate') playCelebrateSfx();
        else playBubblePopSfx();
      }
    },
    [activeActor.id, otherMember.id, soundEnabled],
  );

  const completeReminder = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) =>
          r.id === id ? { ...r, completedAt: new Date().toISOString() } : r,
        ),
      }));
      addStar('nudge', 'Xong 1 lời nhắc từ bạn bè', 'mint');
      if (soundEnabled) playCelebrateSfx();
    },
    [addStar, soundEnabled],
  );

  const snoozeReminder = useCallback(
    (id: string, minutes = 15) => {
      const until = new Date(Date.now() + minutes * 60_000).toISOString();
      setState((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) => (r.id === id ? { ...r, snoozedUntil: until } : r)),
      }));
      if (soundEnabled) playBubblePopSfx();
    },
    [soundEnabled],
  );

  const replyToReminder = useCallback(
    (id: string, kind: 'boop' | 'heart') => {
      setState((prev) => {
        const target = prev.reminders.find((r) => r.id === id);
        if (!target) return prev;
        const sender =
          prev.activeActorId === 'self'
            ? prev.authUser
            : prev.friends.find((f) => f.id === prev.activeActorId);
        const replyMsg =
          kind === 'boop'
            ? `${sender?.name ?? 'Bạn'} vừa cốc đầu lại một cái tinh nghịch!`
            : `${sender?.name ?? 'Bạn'} vừa thả tim cảm ơn nha!`;
        const counter: PeekReminder = {
          id: `peek-reply-${Date.now()}`,
          senderId: prev.activeActorId,
          recipientId: target.senderId,
          message: replyMsg,
          tone: kind === 'boop' ? 'knock' : 'hug',
          createdAt: new Date().toISOString(),
          repliedCount: 0,
        };
        return {
          ...prev,
          reminders: [
            counter,
            ...prev.reminders.map((r) =>
              r.id === id ? { ...r, repliedCount: r.repliedCount + 1 } : r,
            ),
          ].slice(0, 30),
        };
      });
      if (soundEnabled) {
        if (kind === 'boop') playKnockSfx();
        else playBubblePopSfx();
      }
    },
    [soundEnabled],
  );

  const setDndEnabled = useCallback((value: boolean) => {
    setState((prev) => ({ ...prev, dndEnabled: value }));
  }, []);

  const toggleDnd = useCallback(() => {
    setState((prev) => ({ ...prev, dndEnabled: !prev.dndEnabled }));
  }, []);

  const nextPeek = useCallback(() => {
    setActivePeekIndex((prev) => (activePeeks.length === 0 ? 0 : (prev + 1) % activePeeks.length));
  }, [activePeeks.length]);

  const prevPeek = useCallback(() => {
    setActivePeekIndex((prev) =>
      activePeeks.length === 0 ? 0 : (prev - 1 + activePeeks.length) % activePeeks.length,
    );
  }, [activePeeks.length]);

  // Interactive module actions
  const addTask = useCallback((title: string, tag = 'Cá nhân') => {
    const clean = title.trim().slice(0, 100);
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      tasks: [
        { id: `t-${Date.now()}`, title: clean, tag, dueLabel: 'Hôm nay', priority: 'normal', done: false },
        ...prev.tasks,
      ],
    }));
  }, []);

  const toggleTask = useCallback(
    (id: string) => {
      let completedNow = false;
      let taskTitle = '';
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== id) return t;
          completedNow = !t.done;
          taskTitle = t.title;
          return { ...t, done: !t.done };
        }),
      }));
      if (completedNow) addStar('task', taskTitle || 'Xong 1 công việc', 'mint');
    },
    [addStar],
  );

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  }, []);

  const toggleHabitDay = useCallback(
    (habitId: string, dayIdx: number) => {
      let fullWeek = false;
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => {
          if (h.id !== habitId) return h;
          const nextDays = h.days.map((v, i) => (i === dayIdx ? !v : v));
          if (nextDays.every(Boolean)) fullWeek = true;
          return { ...h, days: nextDays };
        }),
      }));
      if (fullWeek && soundEnabled) playCelebrateSfx();
    },
    [soundEnabled],
  );

  const addQuickMeal = useCallback(
    (meal: Omit<DemoMealItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        meals: [{ ...meal, id: `m-${Date.now()}` }, ...prev.meals],
      }));
      addStar('habit', `Ghi bữa ăn: ${meal.name}`, 'peach');
    },
    [addStar],
  );

  const addQuickTransaction = useCallback((tx: Omit<DemoTransactionItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      budgetOverridePercent: null,
      transactions: [{ ...tx, id: `tx-${Date.now()}` }, ...prev.transactions],
    }));
  }, []);

  // Computed Living Metrics
  const livingMetrics = useMemo<LivingMetrics>(() => {
    const tasksDoneToday = state.tasks.filter((t) => t.done).length;
    const habitStreakDays = state.habits.reduce(
      (max, h) => Math.max(max, h.days.filter(Boolean).length),
      0,
    );
    const expenseSum = state.transactions
      .filter((tx) => tx.type === 'EXPENSE')
      .reduce((sum, tx) => sum + tx.amountVnd, 0);
    const computedPct = Math.min(100, Math.round((expenseSum / Math.max(1, state.budgetLimitVnd)) * 100));
    return {
      waterCups: state.waterCups,
      mealsLogged: state.meals.length,
      budgetLimitVnd: state.budgetLimitVnd,
      budgetPercent: state.budgetOverridePercent ?? computedPct,
      habitStreakDays,
      tasksDoneToday,
    };
  }, [state.tasks, state.habits, state.transactions, state.budgetLimitVnd, state.budgetOverridePercent, state.waterCups, state.meals.length]);

  const drinkWater = useCallback(() => {
    setState((prev) => ({ ...prev, waterCups: Math.min(8, prev.waterCups + 1) }));
    addStar('habit', 'Uống thêm 1 ly nước mát', 'sky');
  }, [addStar]);

  const logMeal = useCallback(() => {
    addQuickMeal({
      name: 'Bữa phụ nhẹ giàu đạm',
      kcal: 280,
      protein: 24,
      carbs: 26,
      fat: 8,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    });
  }, [addQuickMeal]);

  const adjustBudgetDemo = useCallback((percent: number) => {
    setState((prev) => ({
      ...prev,
      budgetOverridePercent: Math.max(0, Math.min(100, Math.round(percent))),
    }));
  }, []);

  const completeDemoTask = useCallback(() => {
    const nextUndone = state.tasks.find((t) => !t.done);
    if (nextUndone) {
      toggleTask(nextUndone.id);
    } else {
      addStar('task', 'Hoàn thành vượt chỉ tiêu hôm nay!', 'mint');
    }
  }, [addStar, state.tasks, toggleTask]);

  const setHabitStreakDemo = useCallback((days: number) => {
    const clamped = Math.max(0, Math.min(7, days));
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h, idx) =>
        idx === 0 ? { ...h, days: Array.from({ length: 7 }, (_, i) => i < clamped) } : h,
      ),
    }));
  }, []);

  const livingReaction = useMemo<LivingReaction>(() => {
    const m = livingMetrics;
    if (m.budgetPercent >= 85) {
      return {
        expression: 'sweating',
        prop: 'empty-wallet',
        tone: 'warn',
        messageVi: `Cảnh báo ví mỏng! Đã chạm ${m.budgetPercent}% ngân sách tháng dương lịch rồi đó.`,
        messageEn: `Budget alert! Already at ${m.budgetPercent}% of this calendar month limit.`,
      };
    }
    if (m.waterCups < 3 || m.mealsLogged === 0) {
      return {
        expression: 'pleading',
        prop: 'hungry-belly',
        tone: 'warn',
        messageVi: 'Ơi ơi, đói bụng và hơi khát rồi nè. Uống nước hoặc ghi 1 bữa ăn nha!',
        messageEn: 'Getting thirsty and hungry here. Grab water or log a meal!',
      };
    }
    if (m.tasksDoneToday >= 4) {
      return {
        expression: 'happy',
        prop: 'confetti',
        tone: 'celebrate',
        messageVi: `Đỉnh quá! Hôm nay hoàn thành ${m.tasksDoneToday} việc — thả sao ăn mừng nào!`,
        messageEn: `Awesome! ${m.tasksDoneToday} tasks done today — drop a celebration star!`,
      };
    }
    if (m.habitStreakDays >= 7) {
      return {
        expression: 'happy',
        prop: 'crown',
        tone: 'celebrate',
        messageVi: `Đang đội vương miện streak ${m.habitStreakDays} ngày! Nhịp sống êm ru luôn.`,
        messageEn: `Wearing the ${m.habitStreakDays}-day streak crown! Rhythm feels great.`,
      };
    }
    if (resolvedSky === 'night') {
      return {
        expression: 'sleepy',
        prop: 'sleep-zzz',
        tone: 'cozy',
        messageVi: 'Đêm sao tới rồi, khép bớt tab để nghỉ ngơi sớm nha.',
        messageEn: 'Starry night is here — wind down softly for good rest.',
      };
    }
    if (resolvedSky === 'dawn') {
      return {
        expression: 'calm',
        prop: 'coffee',
        tone: 'cozy',
        messageVi: 'Chào bình minh! Làm ngụm cà phê ấm rồi chọn 3 việc quan trọng nhé.',
        messageEn: 'Hello dawn! Sip something warm and pick your top 3 tasks.',
      };
    }
    return {
      expression: 'calm',
      prop: 'none',
      tone: 'info',
      messageVi: 'Nhịp sống đang ổn định. Mở Phòng Focus hoặc gõ kính bạn bè cho vui nhé!',
      messageEn: 'Daily rhythm looks calm. Open the Focus Room or peek a friend anytime!',
    };
  }, [livingMetrics, resolvedSky]);

  // Time Capsules
  const readyCapsulesCount = useMemo(() => {
    const now = Date.now();
    return state.timeCapsules.filter(
      (c) => !c.openedAt && new Date(c.unlockAt).getTime() <= now,
    ).length;
  }, [state.timeCapsules]);

  const createCapsule = useCallback(
    ({
      title,
      body,
      unlockAt,
      recipientId,
    }: {
      title: string;
      body: string;
      unlockAt: string;
      recipientId: string;
    }) => {
      if (!title.trim() || !body.trim()) return;
      const capsule: TimeCapsule = {
        id: `cap-${Date.now()}`,
        authorId: activeActor.id,
        recipientId,
        title: title.trim().slice(0, 60),
        body: body.trim().slice(0, 500),
        unlockAt,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        timeCapsules: [capsule, ...prev.timeCapsules].slice(0, 24),
      }));
      addStar('memory', `Gửi hộp thư: ${capsule.title}`, 'lavender');
    },
    [activeActor.id, addStar],
  );

  const openCapsule = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        timeCapsules: prev.timeCapsules.map((c) =>
          c.id === id ? { ...c, openedAt: new Date().toISOString() } : c,
        ),
      }));
      if (soundEnabled) playCelebrateSfx();
    },
    [soundEnabled],
  );

  // 3-State Focus Room Timer & Venue Soundscapes
  useEffect(() => {
    if (!focus.running) return;
    const timer = window.setInterval(() => {
      setFocus((prev) => {
        if (!prev.running) return prev;
        if (prev.remainingSeconds <= 1) return { ...prev, running: false, remainingSeconds: 0 };
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [focus.running]);

  useEffect(() => {
    if (!focus.running && focus.remainingSeconds === 0) {
      addStar('focus', `Hoàn thành phiên Focus ${focus.durationMinutes}p`, 'butter');
      if (soundEnabled) playCelebrateSfx();
      setFocus((prev) => ({ ...prev, remainingSeconds: prev.durationMinutes * 60 }));
    }
  }, [focus.running, focus.remainingSeconds, focus.durationMinutes, addStar, soundEnabled]);

  useEffect(() => {
    if ((focus.running || focus.viewMode === 'fullscreen') && soundEnabled && focus.ambience !== 'off') {
      focusAmbience.set(focus.ambience, focus.ambienceVolume);
    } else {
      focusAmbience.stop();
    }
    return () => {
      focusAmbience.stop();
    };
  }, [focus.running, focus.viewMode, focus.ambience, soundEnabled, focus.ambienceVolume]);

  useEffect(() => {
    focusAmbience.setVolume(focus.ambienceVolume);
  }, [focus.ambienceVolume]);

  const setFocusViewMode = useCallback((viewMode: FocusViewMode) => {
    setFocus((prev) => ({ ...prev, viewMode }));
  }, []);

  const setFocusOpen = useCallback((open: boolean) => {
    setFocus((prev) => ({ ...prev, viewMode: open ? 'card' : 'closed' }));
  }, []);

  const startFocus = useCallback(() => {
    setFocus((prev) => ({
      ...prev,
      viewMode: prev.viewMode === 'closed' ? 'card' : prev.viewMode,
      running: true,
      remainingSeconds: prev.remainingSeconds === 0 ? prev.durationMinutes * 60 : prev.remainingSeconds,
    }));
    if (soundEnabled) playBubblePopSfx();
  }, [soundEnabled]);

  const pauseFocus = useCallback(() => {
    setFocus((prev) => ({ ...prev, running: false }));
  }, []);

  const resetFocus = useCallback(() => {
    setFocus((prev) => ({ ...prev, running: false, remainingSeconds: prev.durationMinutes * 60 }));
  }, []);

  const setFocusDuration = useCallback((minutes: 15 | 25 | 45) => {
    setFocus((prev) => ({ ...prev, durationMinutes: minutes, running: false, remainingSeconds: minutes * 60 }));
  }, []);

  const setFocusVenue = useCallback((venue: FocusVenue) => {
    setFocus((prev) => ({ ...prev, venue, ambience: VENUE_DEFAULT_AMBIENCE[venue] }));
  }, []);

  const setFocusMode = useCallback((mode: 'solo' | 'friends') => {
    setFocus((prev) => ({ ...prev, mode }));
  }, []);

  const toggleInviteFriend = useCallback((friendId: string) => {
    setFocus((prev) => {
      const exists = prev.invitedFriendIds.includes(friendId);
      if (exists) {
        return { ...prev, invitedFriendIds: prev.invitedFriendIds.filter((id) => id !== friendId) };
      }
      const next = [...prev.invitedFriendIds, friendId].slice(-3);
      return { ...prev, mode: 'friends', invitedFriendIds: next };
    });
  }, []);

  const cheerFriend = useCallback(
    (friendId: string) => {
      setFocus((prev) => ({ ...prev, cheeredFriendId: friendId }));
      if (soundEnabled) playCheerSfx();
      window.setTimeout(() => {
        setFocus((prev) =>
          prev.cheeredFriendId === friendId ? { ...prev, cheeredFriendId: null } : prev,
        );
      }, 1500);
    },
    [soundEnabled],
  );

  const setFocusActivity = useCallback((activity: FocusActivity) => {
    setFocus((prev) => ({ ...prev, activity }));
  }, []);

  const setFocusAmbience = useCallback((ambience: FocusAmbience) => {
    setFocus((prev) => ({ ...prev, ambience }));
  }, []);

  const setFocusAmbienceVolume = useCallback((ambienceVolume: number) => {
    setFocus((prev) => ({ ...prev, ambienceVolume: Math.max(0.1, Math.min(1, ambienceVolume)) }));
  }, []);

  const addFocusTask = useCallback((title: string) => {
    const clean = title.trim().slice(0, 120);
    if (!clean) return;
    setFocus((prev) => ({
      ...prev,
      checklist: [{ id: `fc-${Date.now()}`, title: clean, done: false }, ...prev.checklist],
    }));
  }, []);

  const toggleFocusTask = useCallback((id: string) => {
    setFocus((prev) => ({
      ...prev,
      checklist: prev.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c)),
    }));
  }, []);

  const removeFocusTask = useCallback((id: string) => {
    setFocus((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((c) => c.id !== id),
    }));
  }, []);

  const completeFocusNow = useCallback(() => {
    setFocus((prev) => ({ ...prev, running: false, remainingSeconds: prev.durationMinutes * 60 }));
    addStar('focus', `Hoàn thành phiên Focus ${focus.durationMinutes}p`, 'butter');
    if (soundEnabled) playCelebrateSfx();
  }, [addStar, focus.durationMinutes, soundEnabled]);

  const openStudioFor = useCallback(
    (memberId?: string) => {
      setStudioMemberId(memberId ?? activeActor.id);
      setStudioOpen(true);
    },
    [activeActor.id],
  );

  const openComposerFor = useCallback((memberId?: string) => {
    setComposerTargetId(memberId ?? null);
    setComposerOpen(true);
  }, []);

  const openStarJarTab = useCallback((tab: 'jar' | 'postcard' | 'capsule') => {
    setStarJarTab(tab);
    setStarJarOpen(true);
  }, []);

  const value = useMemo<CompanionContextValue>(
    () => ({
      authUser: state.authUser,
      registerAccount,
      loginAccount,
      enterDemoMode,
      logoutAccount,
      updatePrivacy,
      regenerateFriendCode,
      members,
      friends: state.friends,
      friendRequests: state.friendRequests,
      pendingIncomingCount,
      activeActor,
      otherMember,
      activeActorId: activeActor.id,
      setActiveActorId,
      toggleDemoActor,
      getMemberById,
      updateMemberProfile,
      updateMemberAvatar,
      randomizeAvatar,
      sendFriendRequest,
      acceptFriendRequest,
      declineFriendRequest,
      removeFriend,
      toggleFavoriteFriend,
      reminders: state.reminders,
      activePeeks,
      activePeek,
      activePeekIndex: safePeekIndex,
      peekExpanded,
      setPeekExpanded,
      dndEnabled: state.dndEnabled,
      setDndEnabled,
      toggleDnd,
      nextPeek,
      prevPeek,
      sendReminder,
      completeReminder,
      snoozeReminder,
      replyToReminder,
      tasks: state.tasks,
      addTask,
      toggleTask,
      deleteTask,
      habits: state.habits,
      toggleHabitDay,
      meals: state.meals,
      addQuickMeal,
      transactions: state.transactions,
      addQuickTransaction,
      livingMetrics,
      livingReaction,
      drinkWater,
      logMeal,
      adjustBudgetDemo,
      completeDemoTask,
      setHabitStreakDemo,
      starJar: state.starJar,
      lastDroppedStarId,
      addStar,
      timeCapsules: state.timeCapsules,
      readyCapsulesCount,
      createCapsule,
      openCapsule,
      focus,
      setFocusViewMode,
      setFocusOpen,
      startFocus,
      pauseFocus,
      resetFocus,
      setFocusDuration,
      setFocusVenue,
      setFocusMode,
      toggleInviteFriend,
      cheerFriend,
      setFocusActivity,
      setFocusAmbience,
      setFocusAmbienceVolume,
      addFocusTask,
      toggleFocusTask,
      removeFocusTask,
      completeFocusNow,
      studioOpen,
      setStudioOpen,
      studioMemberId,
      openStudioFor,
      composerOpen,
      setComposerOpen,
      composerTargetId,
      openComposerFor,
      starJarOpen,
      setStarJarOpen,
      starJarTab,
      setStarJarTab,
      openStarJarTab,
    }),
    [
      state,
      registerAccount,
      loginAccount,
      enterDemoMode,
      logoutAccount,
      updatePrivacy,
      regenerateFriendCode,
      members,
      pendingIncomingCount,
      activeActor,
      otherMember,
      setActiveActorId,
      toggleDemoActor,
      getMemberById,
      updateMemberProfile,
      updateMemberAvatar,
      randomizeAvatar,
      sendFriendRequest,
      acceptFriendRequest,
      declineFriendRequest,
      removeFriend,
      toggleFavoriteFriend,
      activePeeks,
      activePeek,
      safePeekIndex,
      peekExpanded,
      setDndEnabled,
      toggleDnd,
      nextPeek,
      prevPeek,
      sendReminder,
      completeReminder,
      snoozeReminder,
      replyToReminder,
      addTask,
      toggleTask,
      deleteTask,
      toggleHabitDay,
      addQuickMeal,
      addQuickTransaction,
      livingMetrics,
      livingReaction,
      drinkWater,
      logMeal,
      adjustBudgetDemo,
      completeDemoTask,
      setHabitStreakDemo,
      lastDroppedStarId,
      addStar,
      readyCapsulesCount,
      createCapsule,
      openCapsule,
      focus,
      setFocusViewMode,
      setFocusOpen,
      startFocus,
      pauseFocus,
      resetFocus,
      setFocusDuration,
      setFocusVenue,
      setFocusMode,
      toggleInviteFriend,
      cheerFriend,
      setFocusActivity,
      setFocusAmbience,
      setFocusAmbienceVolume,
      addFocusTask,
      toggleFocusTask,
      removeFocusTask,
      completeFocusNow,
      studioOpen,
      studioMemberId,
      openStudioFor,
      composerOpen,
      composerTargetId,
      openComposerFor,
      starJarOpen,
      starJarTab,
      openStarJarTab,
    ],
  );

  return <CompanionContext.Provider value={value}>{children}</CompanionContext.Provider>;
}

export function useCompanion() {
  const ctx = useContext(CompanionContext);
  if (!ctx) throw new Error('useCompanion must be used inside CompanionProvider');
  return ctx;
}
