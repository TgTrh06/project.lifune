import { z } from 'zod';

// --- Health & System ---
export const HealthLiveResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.string(),
  uptimeSeconds: z.number(),
  timestamp: z.string(),
});
export type HealthLiveResponse = z.infer<typeof HealthLiveResponseSchema>;

export const HealthReadyResponseSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  checks: z.object({
    database: z.object({
      status: z.enum(['up', 'down']),
      latencyMs: z.number().optional(),
      error: z.string().optional(),
    }),
    jobQueue: z.object({
      status: z.enum(['up', 'down', 'disabled']),
      engine: z.literal('pg-boss'),
      error: z.string().optional(),
    }),
  }),
  timestamp: z.string(),
});
export type HealthReadyResponse = z.infer<typeof HealthReadyResponseSchema>;

export const SystemMetaResponseSchema = z.object({
  name: z.string(),
  version: z.string(),
  phase: z.string(),
  architecture: z.string(),
  orm: z.string(),
  queue: z.string(),
  timezone: z.string(),
  timestamp: z.string(),
});
export type SystemMetaResponse = z.infer<typeof SystemMetaResponseSchema>;

// --- Core Domain Enums (aligned with 9 Business Rules) ---
export const WorkspaceTypeSchema = z.enum(['PERSONAL', 'SHARED']);
export type WorkspaceType = z.infer<typeof WorkspaceTypeSchema>;

export const WorkspaceRoleSchema = z.enum(['OWNER', 'ADMIN', 'MEMBER', 'VIEWER']);
export type WorkspaceRole = z.infer<typeof WorkspaceRoleSchema>;

export const TransactionTypeSchema = z.enum(['INCOME', 'EXPENSE', 'TRANSFER']);
export type TransactionType = z.infer<typeof TransactionTypeSchema>;

export const HabitFrequencySchema = z.enum(['DAILY', 'WEEKLY_TARGET']);
export type HabitFrequency = z.infer<typeof HabitFrequencySchema>;

export const AiRiskTierSchema = z.enum(['TIER_0_READ', 'TIER_1_AUTO_UNDO', 'TIER_2_CONFIRM']);
export type AiRiskTier = z.infer<typeof AiRiskTierSchema>;

// --- Theme, Sky Mood & Locale (Dreamy Minimalist Design System) ---
export const ThemePaletteSchema = z.enum(['pine', 'coastal', 'cedar', 'slate', 'berry']);
export type ThemePalette = z.infer<typeof ThemePaletteSchema>;

export const ThemeConceptSchema = ThemePaletteSchema;
export type ThemeConcept = ThemePalette;

export const ThemeModeSchema = z.enum(['system', 'light', 'dark']);
export type ThemeMode = z.infer<typeof ThemeModeSchema>;

export const SkyMoodSchema = z.enum(['dawn', 'day', 'sunset', 'night']);
export type SkyMood = z.infer<typeof SkyMoodSchema>;

export const SkyPreferenceSchema = z.enum(['auto', 'dawn', 'day', 'sunset', 'night']);
export type SkyPreference = z.infer<typeof SkyPreferenceSchema>;

export const UiZoomSchema = z.union([z.literal(90), z.literal(100), z.literal(110)]);
export type UiZoom = z.infer<typeof UiZoomSchema>;

export const LocaleSchema = z.enum(['vi', 'en']);
export type Locale = z.infer<typeof LocaleSchema>;

// --- Duolingo-Style Modular SVG Character Studio ---
export const AvatarExpressionSchema = z.enum([
  'calm',
  'happy',
  'mischievous',
  'pleading',
  'sweating',
  'sleepy',
]);
export type AvatarExpression = z.infer<typeof AvatarExpressionSchema>;

export const AvatarFaceShapeSchema = z.enum(['round', 'oval', 'soft-square', 'heart']);
export type AvatarFaceShape = z.infer<typeof AvatarFaceShapeSchema>;

export const AvatarSkinToneSchema = z.enum([
  'porcelain',
  'peach',
  'warm-beige',
  'honey',
  'caramel',
  'cocoa',
]);
export type AvatarSkinTone = z.infer<typeof AvatarSkinToneSchema>;

export const AvatarHairStyleSchema = z.enum([
  'short-fluff',
  'bob-cut',
  'wavy-long',
  'bun-top',
  'curly-puff',
  'side-part',
  'twin-tails',
  'messy-spiky',
]);
export type AvatarHairStyle = z.infer<typeof AvatarHairStyleSchema>;

export const AvatarHairColorSchema = z.enum([
  'espresso',
  'chestnut',
  'midnight',
  'honey-blonde',
  'rose-pastel',
  'lavender',
  'sage',
  'silver',
]);
export type AvatarHairColor = z.infer<typeof AvatarHairColorSchema>;

export const AvatarEyeStyleSchema = z.enum([
  'sparkle',
  'round',
  'smiling',
  'cat-eye',
  'sleepy',
  'starry',
]);
export type AvatarEyeStyle = z.infer<typeof AvatarEyeStyleSchema>;

export const AvatarMouthStyleSchema = z.enum([
  'gentle-smile',
  'cat-w',
  'open-joy',
  'whistle',
  'shy-curve',
  'grin',
]);
export type AvatarMouthStyle = z.infer<typeof AvatarMouthStyleSchema>;

export const AvatarCheekStyleSchema = z.enum([
  'soft-blush',
  'peach-glow',
  'freckles',
  'star-sticker',
  'none',
]);
export type AvatarCheekStyle = z.infer<typeof AvatarCheekStyleSchema>;

export const AvatarGlassesSchema = z.enum([
  'none',
  'round-gold',
  'square-ink',
  'cat-rose',
  'half-rim',
]);
export type AvatarGlasses = z.infer<typeof AvatarGlassesSchema>;

export const AvatarHatSchema = z.enum([
  'none',
  'beret',
  'beanie',
  'sprout-clip',
  'star-hairpin',
  'cat-ears',
  'headphones',
  'sleep-cap',
]);
export type AvatarHat = z.infer<typeof AvatarHatSchema>;

export const AvatarOutfitSchema = z.enum([
  'cozy-sweater',
  'collared-shirt',
  'hoodie',
  'cardigan',
  'overalls',
  'striped-tee',
]);
export type AvatarOutfit = z.infer<typeof AvatarOutfitSchema>;

export const AvatarOutfitColorSchema = z.enum([
  'pine',
  'sky',
  'peach',
  'lavender',
  'butter',
  'ink',
]);
export type AvatarOutfitColor = z.infer<typeof AvatarOutfitColorSchema>;

export const AvatarShoulderPetSchema = z.enum([
  'none',
  'mini-marten',
  'cloud-cat',
  'baby-duck',
  'star-sprite',
  'sprout-frog',
]);
export type AvatarShoulderPet = z.infer<typeof AvatarShoulderPetSchema>;

export const AvatarBackdropColorSchema = z.enum([
  'cream',
  'mint',
  'blush',
  'sky',
  'lavender',
  'sunset',
]);
export type AvatarBackdropColor = z.infer<typeof AvatarBackdropColorSchema>;

export const AvatarConfigSchema = z.object({
  faceShape: AvatarFaceShapeSchema,
  skinTone: AvatarSkinToneSchema,
  hairStyle: AvatarHairStyleSchema,
  hairColor: AvatarHairColorSchema,
  eyeStyle: AvatarEyeStyleSchema,
  mouthStyle: AvatarMouthStyleSchema,
  cheekStyle: AvatarCheekStyleSchema,
  glasses: AvatarGlassesSchema,
  hat: AvatarHatSchema,
  outfit: AvatarOutfitSchema,
  outfitColor: AvatarOutfitColorSchema,
  shoulderPet: AvatarShoulderPetSchema,
  backdropColor: AvatarBackdropColorSchema,
});
export type AvatarConfig = z.infer<typeof AvatarConfigSchema>;

export const DEFAULT_AVATAR_PRIMARY: AvatarConfig = {
  faceShape: 'round',
  skinTone: 'peach',
  hairStyle: 'short-fluff',
  hairColor: 'espresso',
  eyeStyle: 'sparkle',
  mouthStyle: 'gentle-smile',
  cheekStyle: 'soft-blush',
  glasses: 'round-gold',
  hat: 'sprout-clip',
  outfit: 'cozy-sweater',
  outfitColor: 'pine',
  shoulderPet: 'mini-marten',
  backdropColor: 'mint',
};

export const DEFAULT_AVATAR_COMPANION: AvatarConfig = {
  faceShape: 'heart',
  skinTone: 'porcelain',
  hairStyle: 'bob-cut',
  hairColor: 'chestnut',
  eyeStyle: 'starry',
  mouthStyle: 'cat-w',
  cheekStyle: 'peach-glow',
  glasses: 'none',
  hat: 'beret',
  outfit: 'cardigan',
  outfitColor: 'lavender',
  shoulderPet: 'cloud-cat',
  backdropColor: 'blush',
};

export const CharacterMemberProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(24),
  tagline: z.string().max(60),
  avatar: AvatarConfigSchema,
});
export type CharacterMemberProfile = z.infer<typeof CharacterMemberProfileSchema>;

// --- Peeking Reminders & Playful Nudges ---
export const PeekReminderToneSchema = z.enum([
  'gentle',
  'knock',
  'pleading',
  'celebrate',
  'hug',
]);
export type PeekReminderTone = z.infer<typeof PeekReminderToneSchema>;

export const PeekReminderSchema = z.object({
  id: z.string().min(1),
  senderId: z.string().min(1),
  recipientId: z.string().min(1),
  message: z.string().min(1).max(160),
  tone: PeekReminderToneSchema,
  createdAt: z.string(),
  snoozedUntil: z.string().optional(),
  completedAt: z.string().optional(),
  repliedCount: z.number().int().min(0).default(0),
});
export type PeekReminder = z.infer<typeof PeekReminderSchema>;

// --- Star Jar & Time Capsule ---
export const StarJarSourceSchema = z.enum([
  'task',
  'habit',
  'focus',
  'nudge',
  'memory',
]);
export type StarJarSource = z.infer<typeof StarJarSourceSchema>;

export const StarJarColorSchema = z.enum([
  'butter',
  'peach',
  'mint',
  'sky',
  'lavender',
  'rose',
]);
export type StarJarColor = z.infer<typeof StarJarColorSchema>;

export const StarJarEntrySchema = z.object({
  id: z.string().min(1),
  source: StarJarSourceSchema,
  label: z.string().min(1).max(80),
  color: StarJarColorSchema,
  authorId: z.string().min(1),
  createdAt: z.string(),
});
export type StarJarEntry = z.infer<typeof StarJarEntrySchema>;

export const TimeCapsuleSchema = z.object({
  id: z.string().min(1),
  authorId: z.string().min(1),
  recipientId: z.string().min(1),
  title: z.string().min(1).max(60),
  body: z.string().min(1).max(500),
  unlockAt: z.string(),
  createdAt: z.string(),
  openedAt: z.string().optional(),
});
export type TimeCapsule = z.infer<typeof TimeCapsuleSchema>;

// --- Focus Venues & Buddy ---
export const FocusVenueSchema = z.enum([
  'coffee-shop',
  'sunset-library',
  'starry-window',
  'pine-cabin',
]);
export type FocusVenue = z.infer<typeof FocusVenueSchema>;

export const FocusActivitySchema = z.enum(['typing', 'reading', 'lofi', 'sketching']);
export type FocusActivity = z.infer<typeof FocusActivitySchema>;

export const FocusAmbienceSchema = z.enum([
  'off',
  'rain',
  'cafe',
  'library',
  'brown-noise',
  'forest',
]);
export type FocusAmbience = z.infer<typeof FocusAmbienceSchema>;

export const FocusViewModeSchema = z.enum(['closed', 'pill', 'card', 'fullscreen']);
export type FocusViewMode = z.infer<typeof FocusViewModeSchema>;

export const FocusTaskItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  done: z.boolean(),
});
export type FocusTaskItem = z.infer<typeof FocusTaskItemSchema>;

// --- Open Auth & Friends System ---
export const DEFAULT_AVATAR_THIRD: AvatarConfig = {
  faceShape: 'oval',
  skinTone: 'warm-beige',
  hairStyle: 'wavy-long',
  hairColor: 'lavender',
  eyeStyle: 'smiling',
  mouthStyle: 'shy-curve',
  cheekStyle: 'star-sticker',
  glasses: 'cat-rose',
  hat: 'star-hairpin',
  outfit: 'hoodie',
  outfitColor: 'sky',
  shoulderPet: 'star-sprite',
  backdropColor: 'lavender',
};

export const DEFAULT_AVATAR_FOURTH: AvatarConfig = {
  faceShape: 'soft-square',
  skinTone: 'honey',
  hairStyle: 'side-part',
  hairColor: 'midnight',
  eyeStyle: 'round',
  mouthStyle: 'grin',
  cheekStyle: 'freckles',
  glasses: 'square-ink',
  hat: 'headphones',
  outfit: 'striped-tee',
  outfitColor: 'butter',
  shoulderPet: 'sprout-frog',
  backdropColor: 'sky',
};

export const FriendPresenceStatusSchema = z.enum(['online', 'focusing', 'idle', 'offline']);
export type FriendPresenceStatus = z.infer<typeof FriendPresenceStatusSchema>;

export const FriendRequestStatusSchema = z.enum(['PENDING', 'ACCEPTED', 'DECLINED']);
export type FriendRequestStatus = z.infer<typeof FriendRequestStatusSchema>;

export const UserPrivacySettingsSchema = z.object({
  friendRequests: z.enum(['EVERYONE', 'CODE_ONLY', 'NOBODY']),
  peekingReminders: z.enum(['FRIENDS_ONLY', 'FAVORITES_ONLY', 'NOBODY']),
  shareFreeBusy: z.boolean(),
});
export type UserPrivacySettings = z.infer<typeof UserPrivacySettingsSchema>;

export const FriendProfileSchema = z.object({
  id: z.string().min(1),
  username: z.string().min(2).max(24),
  friendCode: z.string().min(4).max(12),
  name: z.string().min(1).max(24),
  tagline: z.string().max(60),
  status: FriendPresenceStatusSchema,
  focusVenue: FocusVenueSchema.optional(),
  focusTask: z.string().max(60).optional(),
  shareFreeBusy: z.boolean(),
  favorite: z.boolean(),
  avatar: AvatarConfigSchema,
});
export type FriendProfile = z.infer<typeof FriendProfileSchema>;

export const FriendRequestSchema = z.object({
  id: z.string().min(1),
  direction: z.enum(['incoming', 'outgoing']),
  username: z.string().min(2).max(24),
  name: z.string().min(1).max(24),
  note: z.string().max(120).optional(),
  avatar: AvatarConfigSchema,
  status: FriendRequestStatusSchema,
  createdAt: z.string(),
});
export type FriendRequest = z.infer<typeof FriendRequestSchema>;

// --- Constants ---
export const DEFAULT_TIMEZONE = 'Asia/Ho_Chi_Minh';
export const DEFAULT_CURRENCY = 'VND';
export const AI_CONFIRM_THRESHOLD_VND = 2_000_000;
export const SOFT_DELETE_RETENTION_DAYS = 30;
export const DEFAULT_NUTRITION_TARGET = {
  calories: 2500,
  proteinGrams: 180,
  fatGrams: 70,
  carbsGrams: 288,
} as const;
