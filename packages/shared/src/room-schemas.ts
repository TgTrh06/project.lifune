import { z } from 'zod';
import { TransactionTypeSchema } from './schemas';

export const RoomModuleIdSchema = z.enum([
  'tasks',
  'finance',
  'calendar',
  'habits',
  'nutrition',
  'ai',
  'reminders',
]);
export type RoomModuleId = z.infer<typeof RoomModuleIdSchema>;

export const FurnitureSlotSchema = z.enum(['floor', 'rug', 'wall-left', 'wall-right']);
export type FurnitureSlot = z.infer<typeof FurnitureSlotSchema>;

export const PlacedFurnitureSchema = z.object({
  instanceId: z.string(),
  catalogId: z.string(),
  gx: z.number(),
  gz: z.number(),
  flipped: z.boolean().default(false),
  wallSide: z.enum(['left', 'right']).optional(),
  placedBy: z.string().optional(),
});
export type PlacedFurniture = z.infer<typeof PlacedFurnitureSchema>;

export const RoomReminderKindSchema = z.enum(['wall-note', 'object-bubble', 'chibi-status']);
export type RoomReminderKind = z.infer<typeof RoomReminderKindSchema>;

export const RoomReminderSchema = z.object({
  id: z.string(),
  kind: RoomReminderKindSchema,
  text: z.string().min(1).max(120),
  color: z.string(),
  authorId: z.string(),
  authorName: z.string(),
  targetInstanceId: z.string().optional(),
  targetChibiId: z.string().optional(),
  wall: z.enum(['left', 'right']).optional(),
  wallU: z.number().optional(),
  wallV: z.number().optional(),
  dueLabel: z.string().optional(),
  completed: z.boolean().default(false),
  createdAt: z.string(),
});
export type RoomReminder = z.infer<typeof RoomReminderSchema>;

export const ChibiPresetIdSchema = z.enum([
  'chibi_1',
  'chibi_2',
  'chibi_3',
  'chibi_4',
  'chibi_5',
  'chibi_6',
  'chibi_7',
  'chibi_8',
]);
export type ChibiPresetId = z.infer<typeof ChibiPresetIdSchema>;

export const ChibiEmoteSchema = z.enum(['heart', 'happy', 'coffee', 'busy', 'sleepy']);
export type ChibiEmote = z.infer<typeof ChibiEmoteSchema>;

export const ChibiAvatarSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(20),
  presetId: ChibiPresetIdSchema,
  badgeColor: z.string(),
  statusText: z.string().max(48).optional(),
  activeEmote: ChibiEmoteSchema.optional(),
  gx: z.number(),
  gz: z.number(),
});
export type ChibiAvatar = z.infer<typeof ChibiAvatarSchema>;

export const TuneWalletSchema = z.object({
  coins: z.number().int().min(0),
  unlockedCatalogIds: z.array(z.string()),
  earnedToday: z.number().int().min(0),
});
export type TuneWallet = z.infer<typeof TuneWalletSchema>;

export const RoomTaskItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(120),
  dueLabel: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  done: z.boolean().default(false),
});
export type RoomTaskItem = z.infer<typeof RoomTaskItemSchema>;

export const RoomHabitItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(80),
  days: z.array(z.boolean()).length(7),
});
export type RoomHabitItem = z.infer<typeof RoomHabitItemSchema>;

export const RoomFinanceEntrySchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(80),
  amountVnd: z.number().int().positive(),
  type: TransactionTypeSchema,
  dateLabel: z.string(),
});
export type RoomFinanceEntry = z.infer<typeof RoomFinanceEntrySchema>;

export const RoomMealItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(80),
  calories: z.number().int().nonnegative(),
  protein: z.number().int().nonnegative(),
  carbs: z.number().int().nonnegative(),
  fat: z.number().int().nonnegative(),
});
export type RoomMealItem = z.infer<typeof RoomMealItemSchema>;

export const RoomEventItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(80),
  timeLabel: z.string(),
  dayLabel: z.string(),
  shared: z.boolean().default(false),
});
export type RoomEventItem = z.infer<typeof RoomEventItemSchema>;

export const RoomWorkspaceStateSchema = z.object({
  version: z.literal(4),
  spaceId: z.string(),
  gridSize: z.union([z.literal(8), z.literal(10)]),
  furniture: z.array(PlacedFurnitureSchema),
  reminders: z.array(RoomReminderSchema),
  chibis: z.array(ChibiAvatarSchema),
  wallet: TuneWalletSchema,
  tasks: z.array(RoomTaskItemSchema),
  habits: z.array(RoomHabitItemSchema),
  finance: z.array(RoomFinanceEntrySchema),
  meals: z.array(RoomMealItemSchema),
  events: z.array(RoomEventItemSchema),
});
export type RoomWorkspaceState = z.infer<typeof RoomWorkspaceStateSchema>;
