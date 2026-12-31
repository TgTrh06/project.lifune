import { z } from 'zod';
import { ThemePaletteSchema, TransactionTypeSchema } from './schemas';

export const RoomMoodSchema = ThemePaletteSchema;
export type RoomMood = z.infer<typeof RoomMoodSchema>;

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

export const FurnitureRotationSchema = z.union([
  z.literal(0),
  z.literal(90),
  z.literal(180),
  z.literal(270),
]);
export type FurnitureRotation = z.infer<typeof FurnitureRotationSchema>;

export const PlacedFurnitureSchema = z.object({
  instanceId: z.string(),
  catalogId: z.string(),
  gx: z.number(),
  gz: z.number(),
  rotation: FurnitureRotationSchema,
  wallY: z.number().optional(),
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

export const ChibiHairStyleSchema = z.enum(['bob', 'spiky', 'bun', 'cap']);
export type ChibiHairStyle = z.infer<typeof ChibiHairStyleSchema>;

export const ChibiAccessorySchema = z.enum(['none', 'headphones', 'beanie', 'bow']);
export type ChibiAccessory = z.infer<typeof ChibiAccessorySchema>;

export const ChibiAvatarSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(20),
  hairStyle: ChibiHairStyleSchema,
  hairColor: z.string(),
  shirtColor: z.string(),
  pantsColor: z.string(),
  accessory: ChibiAccessorySchema,
  statusText: z.string().max(48).optional(),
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
  version: z.literal(3),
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
