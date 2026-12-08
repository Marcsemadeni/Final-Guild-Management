import { z } from 'zod'
import { PERFORMANCE_TIERS } from './stats/scoring.js'

// Validation rules from docs/features/groups.md and docs/features/adventurers.md.

export const ADVENTURER_STATUSES = ['Active', 'Resting', 'Injured', 'Retired'] as const

export const groupInput = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80, 'Name must be 80 characters or fewer'),
  description: z.string().trim().max(500, 'Description must be 500 characters or fewer').default(''),
  bannerColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Banner color must be a hex color like #8b2e2e'),
})

export const adventurerInput = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be 100 characters or fewer'),
  adventurerClass: z.string().trim().min(1, 'Class is required').max(50, 'Class must be 50 characters or fewer'),
  level: z
    .number({ error: 'Level must be a number' })
    .int('Level must be a whole number')
    .positive('Level must be a positive number')
    .max(999, 'Level must be 999 or lower'),
  groupId: z.guid('Choose a valid group').nullable(),
  status: z.enum(ADVENTURER_STATUSES, { error: 'Choose a valid status' }),
  notes: z.string().max(5000, 'Notes must be 5000 characters or fewer').default(''),
})

// Auth rules from docs/features/auth.md. bcrypt only uses the first 72 bytes of a password.
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address').max(254, 'Email is too long'))

export const registerInput = z.object({
  guildName: z.string().trim().min(1, 'Guild name is required').max(80, 'Guild name must be 80 characters or fewer'),
  displayName: z
    .string()
    .trim()
    .min(1, 'Display name is required')
    .max(80, 'Display name must be 80 characters or fewer'),
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password must be 72 characters or fewer'),
})

export const loginInput = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
})

export const adventurerQuery = z.object({
  /** A group ID, or "unassigned" for adventurers with no group. */
  groupId: z.union([z.literal('unassigned'), z.guid()]).optional(),
  status: z.enum(ADVENTURER_STATUSES).optional(),
  performance: z.enum(PERFORMANCE_TIERS).optional(),
})

// Quest rules from docs/features/quests.md.
export const QUEST_TYPES = ['Ordinary', 'Epic'] as const
export const QUEST_DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Legendary'] as const
export const QUEST_STATUSES = ['Not Started', 'In Progress', 'Completed', 'Failed'] as const
/** Completed and Failed are set by recording results (roadmap step 7), not the quest form. */
export const OPEN_QUEST_STATUSES = ['Not Started', 'In Progress'] as const

const stageInput = z.object({
  /** Present for an existing stage (keeps its checked state); absent for a new one. */
  id: z.guid().optional(),
  title: z.string().trim().min(1, 'Stage title is required').max(120, 'Stage title must be 120 characters or fewer'),
})

export const questInput = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(120, 'Title must be 120 characters or fewer'),
    description: z.string().trim().max(2000, 'Description must be 2000 characters or fewer').default(''),
    type: z.enum(QUEST_TYPES, { error: 'Choose Ordinary or Epic' }),
    difficulty: z.enum(QUEST_DIFFICULTIES, { error: 'Choose a difficulty' }),
    dueDate: z.iso.date('Enter a valid due date'),
    groupId: z.guid('Choose a group'),
    status: z.enum(OPEN_QUEST_STATUSES, { error: 'Choose Not Started or In Progress' }).default('Not Started'),
    stages: z.array(stageInput).max(50, 'An epic quest can have at most 50 stages').default([]),
  })
  .refine((quest) => quest.type !== 'Epic' || quest.stages.length > 0, {
    path: ['stages'],
    message: 'Epic quests need at least one stage',
  })
  // Ordinary quests are single tasks and never have stages.
  .transform((quest) => (quest.type === 'Ordinary' ? { ...quest, stages: [] } : quest))

export const questQuery = z.object({
  type: z.enum(QUEST_TYPES).optional(),
  groupId: z.guid().optional(),
  status: z.enum(QUEST_STATUSES).optional(),
})

export const stageToggleInput = z.object({
  isComplete: z.boolean({ error: 'isComplete must be true or false' }),
})

// Recording results (docs/features/quests.md#recording-results)
export const QUEST_OUTCOMES = ['Completed', 'Failed'] as const

export const resultsInput = z.object({
  outcome: z.enum(QUEST_OUTCOMES, { error: 'Choose Completed or Failed' }),
  ratings: z
    .array(
      z.object({
        adventurerId: z.guid('Invalid adventurer'),
        rating: z
          .number({ error: 'Rating must be a number' })
          .int('Rating must be a whole number')
          .min(0, 'Rating must be 0 or higher')
          .max(100, 'Rating must be 100 or lower'),
      }),
    )
    .min(1, 'Rate at least one adventurer who took part')
    .max(200, 'Too many ratings')
    .refine((ratings) => new Set(ratings.map((r) => r.adventurerId)).size === ratings.length, {
      message: 'Each adventurer can only be rated once',
    }),
})

// Warning Signs (docs/features/at-risk.md#validation)
const threshold = (label: string) =>
  z
    .number({ error: `${label} is required` })
    .int(`${label} must be a whole number`)
    .min(0, `${label} can't be negative`)
    .max(100, `${label} can't be over 100`)

export const settingsInput = z.object({
  scoreThreshold: threshold('Minimum performance score'),
  completionThreshold: threshold('Minimum completion'),
})
