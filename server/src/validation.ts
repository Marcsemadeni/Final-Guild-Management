import { z } from 'zod'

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

export const adventurerQuery = z.object({
  /** A group ID, or "unassigned" for adventurers with no group. */
  groupId: z.union([z.literal('unassigned'), z.guid()]).optional(),
  status: z.enum(ADVENTURER_STATUSES).optional(),
})
