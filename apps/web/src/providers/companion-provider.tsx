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
  DEFAULT_AVATAR_PRIMARY,
  type AvatarConfig,
  type AvatarExpression,
  type CharacterMemberProfile,
  type FocusActivity,
  type FocusAmbience,
  type PeekReminder,
  type PeekReminderTone,
  type StarJarColor,
  type StarJarEntry,
  type StarJarSource,
  type TimeCapsule,
} from '@lifune/shared';
import type { CharacterReactionProp } from '@/components/character/character-avatar';
import {
  focusAmbience,
  playBubblePopSfx,
  playCelebrateSfx,
  playKnockSfx,
  playStarChimeSfx,
} from '@/lib/companion-audio';
import { useTheme } from '@/providers/theme-provider';
import { useWorkspace } from '@/providers/workspace-provider';

const STORAGE_KEY = 'lifune.companion.v1';

export interface LivingMetrics {
  waterCups: number;
  mealsLogged: number;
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
  open: boolean;
  running: boolean;
  durationMinutes: 15 | 25 | 45;
  remainingSeconds: number;
  activity: FocusActivity;
  withBuddy: boolean;
  ambience: FocusAmbience;
}

interface PersistedCompanionState {
  members: CharacterMemberProfile[];
  activeActorId: string;
  reminders: PeekReminder[];
  dndEnabled: boolean;
  livingMetrics: LivingMetrics;
  starJar: StarJarEntry[];
  timeCapsules: TimeCapsule[];
}

function buildSeedState(): PersistedCompanionState {
  const now = Date.now();
  const hourMs = 3_600_000;
  const dayMs = 86_400_000;

  return {
    members: [
      {
        id: 'member-1',
        name: 'Minh',
        tagline: 'Đang giữ nhịp sống nhẹ nhàng',
        avatar: { ...DEFAULT_AVATAR_PRIMARY },
      },
      {
        id: 'member-2',
        name: 'Linh',
        tagline: 'Thích trà sữa ít đường & ngắm hoàng hôn',
        avatar: { ...DEFAULT_AVATAR_COMPANION },
      },
    ],
    activeActorId: 'member-1',
    reminders: [
      {
        id: 'peek-seed-1',
        senderId: 'member-2',
        recipientId: 'member-1',
        message: 'Cốc cốc! Ngồi lâu rồi đó, uống 1 ngụm nước đi nào!',
        tone: 'knock',
        createdAt: new Date(now - 12 * 60_000).toISOString(),
        repliedCount: 0,
      },
      {
        id: 'peek-seed-2',
        senderId: 'member-2',
        recipientId: 'member-1',
        message: 'Tối nay mình chốt danh sách việc chung tuần sau nha.',
        tone: 'gentle',
        createdAt: new Date(now - 2 * hourMs).toISOString(),
        repliedCount: 0,
      },
    ],
    dndEnabled: false,
    livingMetrics: {
      waterCups: 4,
      mealsLogged: 1,
      budgetPercent: 62,
      habitStreakDays: 7,
      tasksDoneToday: 2,
    },
    starJar: [
      {
        id: 'star-1',
        source: 'habit',
        label: 'Giữ streak đọc sách 7 ngày',
        color: 'butter',
        authorId: 'member-1',
        createdAt: new Date(now - 4 * dayMs).toISOString(),
      },
      {
        id: 'star-2',
        source: 'task',
        label: 'Hoàn thành dọn gọn hộp thư',
        color: 'mint',
        authorId: 'member-1',
        createdAt: new Date(now - 3 * dayMs).toISOString(),
      },
      {
        id: 'star-3',
        source: 'focus',
        label: 'Phiên Focus 25p sáng thứ Tư',
        color: 'sky',
        authorId: 'member-1',
        createdAt: new Date(now - 2 * dayMs).toISOString(),
      },
      {
        id: 'star-4',
        source: 'nudge',
        label: 'Nhắc nhau uống đủ nước',
        color: 'peach',
        authorId: 'member-2',
        createdAt: new Date(now - 1.5 * dayMs).toISOString(),
      },
      {
        id: 'star-5',
        source: 'memory',
        label: 'Buổi chiều gió mát thật dễ chịu',
        color: 'lavender',
        authorId: 'member-2',
        createdAt: new Date(now - 20 * hourMs).toISOString(),
      },
      {
        id: 'star-6',
        source: 'task',
        label: 'Lên kế hoạch chi tiêu tháng mới',
        color: 'rose',
        authorId: 'member-1',
        createdAt: new Date(now - 5 * hourMs).toISOString(),
      },
    ],
    timeCapsules: [
      {
        id: 'cap-ready',
        authorId: 'member-2',
        recipientId: 'member-1',
        title: 'Lời nhắn đầu tháng trước',
        body: 'Nếu hôm nay có hơi mệt một chút thì đừng vội nhé. Cậu đã đi xa hơn tháng trước rất nhiều rồi đó — làm một ly trà ấm rồi tự thưởng mình 10 phút nghỉ ngơi nha!',
        unlockAt: new Date(now - 2 * dayMs).toISOString(),
        createdAt: new Date(now - 32 * dayMs).toISOString(),
      },
      {
        id: 'cap-future',
        authorId: 'member-1',
        recipientId: 'member-1',
        title: 'Hộp thư gửi 30 ngày sau',
        body: 'Chào cậu của tháng tới! Hy vọng thói quen ngủ trước 11h vẫn đang được giữ đều và quỹ du lịch đã tăng thêm kha khá. Nhớ thả thêm sao cho bản thân nhé.',
        unlockAt: new Date(now + 30 * dayMs).toISOString(),
        createdAt: new Date(now - 1 * dayMs).toISOString(),
      },
    ],
  };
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

interface CompanionContextValue {
  members: CharacterMemberProfile[];
  activeActor: CharacterMemberProfile;
  otherMember: CharacterMemberProfile;
  activeActorId: string;
  setActiveActorId: (id: string) => void;
  toggleDemoActor: () => void;
  getMemberById: (id: string) => CharacterMemberProfile;
  updateMemberProfile: (id: string, patch: Partial<Pick<CharacterMemberProfile, 'name' | 'tagline'>>) => void;
  updateMemberAvatar: (id: string, patch: Partial<AvatarConfig>) => void;
  randomizeAvatar: (id: string) => void;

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
  sendReminder: (payload: { message: string; tone: PeekReminderTone; targetMemberId?: string }) => void;
  completeReminder: (id: string) => void;
  snoozeReminder: (id: string, minutes?: number) => void;
  replyToReminder: (id: string, kind: 'boop' | 'heart') => void;

  // Living reactions & interactive metrics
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
  createCapsule: (payload: { title: string; body: string; unlockAt: string; recipientId: string }) => void;
  openCapsule: (id: string) => void;

  // Focus Buddy
  focus: FocusState;
  setFocusOpen: (open: boolean) => void;
  startFocus: () => void;
  pauseFocus: () => void;
  resetFocus: () => void;
  setFocusDuration: (minutes: 15 | 25 | 45) => void;
  setFocusActivity: (activity: FocusActivity) => void;
  toggleFocusBuddy: () => void;
  setFocusAmbience: (ambience: FocusAmbience) => void;
  completeFocusNow: () => void;

  // Global drawer states
  studioOpen: boolean;
  setStudioOpen: (open: boolean) => void;
  studioMemberId: string;
  openStudioFor: (memberId?: string) => void;
  composerOpen: boolean;
  setComposerOpen: (open: boolean) => void;
  starJarOpen: boolean;
  setStarJarOpen: (open: boolean) => void;
  starJarTab: 'jar' | 'postcard' | 'capsule';
  setStarJarTab: (tab: 'jar' | 'postcard' | 'capsule') => void;
  openStarJarTab: (tab: 'jar' | 'postcard' | 'capsule') => void;
}

const CompanionContext = createContext<CompanionContextValue | null>(null);

export function CompanionProvider({ children }: { children: React.ReactNode }) {
  const { soundEnabled, resolvedSky } = useTheme();
  const { workspaceType } = useWorkspace();

  const [state, setState] = useState<PersistedCompanionState>(() => buildSeedState());
  const [hydrated, setHydrated] = useState(false);

  const [peekExpanded, setPeekExpanded] = useState(true);
  const [activePeekIndex, setActivePeekIndex] = useState(0);
  const [lastDroppedStarId, setLastDroppedStarId] = useState<string | null>(null);

  // Drawers
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioMemberId, setStudioMemberId] = useState('member-1');
  const [composerOpen, setComposerOpen] = useState(false);
  const [starJarOpen, setStarJarOpen] = useState(false);
  const [starJarTab, setStarJarTab] = useState<'jar' | 'postcard' | 'capsule'>('jar');

  // Focus Buddy
  const [focus, setFocus] = useState<FocusState>({
    open: false,
    running: false,
    durationMinutes: 25,
    remainingSeconds: 25 * 60,
    activity: 'typing',
    withBuddy: true,
    ambience: 'off',
  });

  // Hydrate persisted state cleanly after mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedCompanionState>;
        const seed = buildSeedState();
        setState({
          members: Array.isArray(parsed.members) && parsed.members.length >= 2 ? parsed.members : seed.members,
          activeActorId: typeof parsed.activeActorId === 'string' ? parsed.activeActorId : seed.activeActorId,
          reminders: Array.isArray(parsed.reminders) ? parsed.reminders : seed.reminders,
          dndEnabled: Boolean(parsed.dndEnabled),
          livingMetrics: parsed.livingMetrics ? { ...seed.livingMetrics, ...parsed.livingMetrics } : seed.livingMetrics,
          starJar: Array.isArray(parsed.starJar) ? parsed.starJar : seed.starJar,
          timeCapsules: Array.isArray(parsed.timeCapsules) ? parsed.timeCapsules : seed.timeCapsules,
        });
      }
    } catch {
      // ignore invalid storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota / private mode
    }
  }, [hydrated, state]);

  const activeActor = useMemo(
    () => state.members.find((m) => m.id === state.activeActorId) ?? state.members[0],
    [state.members, state.activeActorId],
  );

  const otherMember = useMemo(
    () => state.members.find((m) => m.id !== activeActor.id) ?? state.members[0],
    [state.members, activeActor.id],
  );

  const getMemberById = useCallback(
    (id: string) => state.members.find((m) => m.id === id) ?? state.members[0],
    [state.members],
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

  // Active incoming peeking reminders (filter out completed & snoozed)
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
      const next = prev.members.find((m) => m.id !== prev.activeActorId) ?? prev.members[0];
      return { ...prev, activeActorId: next.id };
    });
    setActivePeekIndex(0);
    setPeekExpanded(true);
  }, []);

  const updateMemberProfile = useCallback(
    (id: string, patch: Partial<Pick<CharacterMemberProfile, 'name' | 'tagline'>>) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
    },
    [],
  );

  const updateMemberAvatar = useCallback((id: string, patch: Partial<AvatarConfig>) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === id ? { ...m, avatar: { ...m.avatar, ...patch } } : m,
      ),
    }));
  }, []);

  const randomizeAvatar = useCallback((id: string) => {
    const randomConfig: AvatarConfig = {
      faceShape: pickRandom(AVATAR_POOLS.faceShape),
      skinTone: pickRandom(AVATAR_POOLS.skinTone),
      hairStyle: pickRandom(AVATAR_POOLS.hairStyle),
      hairColor: pickRandom(AVATAR_POOLS.hairColor),
      eyeStyle: pickRandom(AVATAR_POOLS.eyeStyle),
      mouthStyle: pickRandom(AVATAR_POOLS.mouthStyle),
      cheekStyle: pickRandom(AVATAR_POOLS.cheekStyle),
      glasses: Math.random() > 0.55 ? pickRandom(AVATAR_POOLS.glasses) : 'none',
      hat: Math.random() > 0.25 ? pickRandom(AVATAR_POOLS.hat) : 'none',
      outfit: pickRandom(AVATAR_POOLS.outfit),
      outfitColor: pickRandom(AVATAR_POOLS.outfitColor),
      shoulderPet: Math.random() > 0.2 ? pickRandom(AVATAR_POOLS.shoulderPet) : 'none',
      backdropColor: pickRandom(AVATAR_POOLS.backdropColor),
    };
    updateMemberAvatar(id, randomConfig);
    if (soundEnabled) playBubblePopSfx();
  }, [soundEnabled, updateMemberAvatar]);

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
      addStar('nudge', 'Xong 1 lời nhắc đáng yêu', 'mint');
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
        const sender = prev.members.find((m) => m.id === prev.activeActorId);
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
    setActivePeekIndex((prev) =>
      activePeeks.length === 0 ? 0 : (prev + 1) % activePeeks.length,
    );
  }, [activePeeks.length]);

  const prevPeek = useCallback(() => {
    setActivePeekIndex((prev) =>
      activePeeks.length === 0 ? 0 : (prev - 1 + activePeeks.length) % activePeeks.length,
    );
  }, [activePeeks.length]);

  // Interactive Living Metrics
  const drinkWater = useCallback(() => {
    setState((prev) => ({
      ...prev,
      livingMetrics: {
        ...prev.livingMetrics,
        waterCups: Math.min(8, prev.livingMetrics.waterCups + 1),
      },
    }));
    addStar('habit', 'Uống thêm 1 ly nước mát', 'sky');
  }, [addStar]);

  const logMeal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      livingMetrics: {
        ...prev.livingMetrics,
        mealsLogged: Math.min(5, prev.livingMetrics.mealsLogged + 1),
      },
    }));
    addStar('habit', 'Ghi nhật ký 1 bữa ăn', 'peach');
  }, [addStar]);

  const adjustBudgetDemo = useCallback((percent: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    setState((prev) => ({
      ...prev,
      livingMetrics: { ...prev.livingMetrics, budgetPercent: clamped },
    }));
  }, []);

  const completeDemoTask = useCallback(() => {
    setState((prev) => ({
      ...prev,
      livingMetrics: {
        ...prev.livingMetrics,
        tasksDoneToday: prev.livingMetrics.tasksDoneToday + 1,
      },
    }));
    addStar('task', 'Hoàn thành thêm 1 công việc', 'mint');
  }, [addStar]);

  const setHabitStreakDemo = useCallback(
    (days: number) => {
      const clamped = Math.max(0, Math.min(30, days));
      setState((prev) => ({
        ...prev,
        livingMetrics: { ...prev.livingMetrics, habitStreakDays: clamped },
      }));
      if (clamped >= 7 && soundEnabled) playCelebrateSfx();
    },
    [soundEnabled],
  );

  // Computed Living Reaction
  const livingReaction = useMemo<LivingReaction>(() => {
    const m = state.livingMetrics;
    if (m.budgetPercent >= 85) {
      return {
        expression: 'sweating',
        prop: 'empty-wallet',
        tone: 'warn',
        messageVi: `Cảnh báo ví mỏng! Đã chạm ${m.budgetPercent}% ngân sách tháng dương lịch rồi đó.`,
        messageEn: `Budget alert! Already at ${m.budgetPercent}% of this calendar month limit.`,
      };
    }
    if (workspaceType === 'PERSONAL' && (m.waterCups < 3 || m.mealsLogged === 0)) {
      return {
        expression: 'pleading',
        prop: 'hungry-belly',
        tone: 'warn',
        messageVi: 'Ơi ơi, đói bụng và hơi khát rồi nè. Uống nước hoặc ghi 1 bữa ăn nha!',
        messageEn: 'Hey, getting thirsty and hungry here. Grab water or log a meal!',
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
      messageVi: 'Mọi nhịp sống đang ổn định. Chạm nút bên cạnh để thử phản ứng nhân vật nhé!',
      messageEn: 'Everything feels balanced. Tap a quick button to see live reactions!',
    };
  }, [state.livingMetrics, workspaceType, resolvedSky]);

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

  // Focus Buddy Timer & Procedural Web Audio Ambience
  useEffect(() => {
    if (!focus.running) return;
    const timer = window.setInterval(() => {
      setFocus((prev) => {
        if (!prev.running) return prev;
        if (prev.remainingSeconds <= 1) {
          return { ...prev, running: false, remainingSeconds: 0 };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [focus.running]);

  useEffect(() => {
    if (focus.running && focus.remainingSeconds === 0) return;
    if (!focus.running && focus.remainingSeconds === 0) {
      addStar('focus', `Hoàn thành phiên Focus ${focus.durationMinutes}p`, 'butter');
      if (soundEnabled) playCelebrateSfx();
      setFocus((prev) => ({ ...prev, remainingSeconds: prev.durationMinutes * 60 }));
    }
  }, [focus.running, focus.remainingSeconds, focus.durationMinutes, addStar, soundEnabled]);

  useEffect(() => {
    if (focus.running && soundEnabled && focus.ambience !== 'off') {
      focusAmbience.set(focus.ambience);
    } else {
      focusAmbience.stop();
    }
    return () => {
      focusAmbience.stop();
    };
  }, [focus.running, focus.ambience, soundEnabled]);

  const setFocusOpen = useCallback((open: boolean) => {
    setFocus((prev) => ({ ...prev, open }));
  }, []);

  const startFocus = useCallback(() => {
    setFocus((prev) => ({
      ...prev,
      open: true,
      running: true,
      remainingSeconds: prev.remainingSeconds === 0 ? prev.durationMinutes * 60 : prev.remainingSeconds,
    }));
    if (soundEnabled) playBubblePopSfx();
  }, [soundEnabled]);

  const pauseFocus = useCallback(() => {
    setFocus((prev) => ({ ...prev, running: false }));
  }, []);

  const resetFocus = useCallback(() => {
    setFocus((prev) => ({
      ...prev,
      running: false,
      remainingSeconds: prev.durationMinutes * 60,
    }));
  }, []);

  const setFocusDuration = useCallback((minutes: 15 | 25 | 45) => {
    setFocus((prev) => ({
      ...prev,
      durationMinutes: minutes,
      running: false,
      remainingSeconds: minutes * 60,
    }));
  }, []);

  const setFocusActivity = useCallback((activity: FocusActivity) => {
    setFocus((prev) => ({ ...prev, activity }));
  }, []);

  const toggleFocusBuddy = useCallback(() => {
    setFocus((prev) => ({ ...prev, withBuddy: !prev.withBuddy }));
  }, []);

  const setFocusAmbience = useCallback((ambience: FocusAmbience) => {
    setFocus((prev) => ({ ...prev, ambience }));
  }, []);

  const completeFocusNow = useCallback(() => {
    setFocus((prev) => ({
      ...prev,
      running: false,
      remainingSeconds: prev.durationMinutes * 60,
    }));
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

  const openStarJarTab = useCallback((tab: 'jar' | 'postcard' | 'capsule') => {
    setStarJarTab(tab);
    setStarJarOpen(true);
  }, []);

  const value = useMemo<CompanionContextValue>(
    () => ({
      members: state.members,
      activeActor,
      otherMember,
      activeActorId: activeActor.id,
      setActiveActorId,
      toggleDemoActor,
      getMemberById,
      updateMemberProfile,
      updateMemberAvatar,
      randomizeAvatar,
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
      livingMetrics: state.livingMetrics,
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
      setFocusOpen,
      startFocus,
      pauseFocus,
      resetFocus,
      setFocusDuration,
      setFocusActivity,
      toggleFocusBuddy,
      setFocusAmbience,
      completeFocusNow,
      studioOpen,
      setStudioOpen,
      studioMemberId,
      openStudioFor,
      composerOpen,
      setComposerOpen,
      starJarOpen,
      setStarJarOpen,
      starJarTab,
      setStarJarTab,
      openStarJarTab,
    }),
    [
      state,
      activeActor,
      otherMember,
      setActiveActorId,
      toggleDemoActor,
      getMemberById,
      updateMemberProfile,
      updateMemberAvatar,
      randomizeAvatar,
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
      setFocusOpen,
      startFocus,
      pauseFocus,
      resetFocus,
      setFocusDuration,
      setFocusActivity,
      toggleFocusBuddy,
      setFocusAmbience,
      completeFocusNow,
      studioOpen,
      studioMemberId,
      openStudioFor,
      composerOpen,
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
