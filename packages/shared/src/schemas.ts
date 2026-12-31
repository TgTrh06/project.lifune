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

// --- Theme & Locale (Stylized 3D Cozy Clay Room Diorama) ---
export const ThemePaletteSchema = z.enum([
  'cozy-gaming',
  'matcha-study',
  'peach-loft',
  'midnight-neon',
  'pastel-studio',
]);
export type ThemePalette = z.infer<typeof ThemePaletteSchema>;

export const ThemeConceptSchema = ThemePaletteSchema;
export type ThemeConcept = ThemePalette;

export const ThemeModeSchema = z.enum(['system', 'light', 'dark']);
export type ThemeMode = z.infer<typeof ThemeModeSchema>;

export const UiZoomSchema = z.union([z.literal(90), z.literal(100), z.literal(110)]);
export type UiZoom = z.infer<typeof UiZoomSchema>;

export const LocaleSchema = z.enum(['vi', 'en']);
export type Locale = z.infer<typeof LocaleSchema>;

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
