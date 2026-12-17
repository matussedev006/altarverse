import { z } from 'zod'

export const idSchema = z.string().trim().min(1).max(128)
export const isoDateTimeSchema = z.string().datetime({ offset: true })
export const nonEmptyTextSchema = z.string().trim().min(1).max(10000)

export const publicAuthorSummarySchema = z.object({
  id: idSchema,
  createdAt: isoDateTimeSchema,
}).strict()

export type PublicAuthorSummary = z.infer<typeof publicAuthorSummarySchema>

export const publicUserResponseSchema = z.object({
  id: idSchema,
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
}).strict()

export type PublicUserResponse = z.infer<typeof publicUserResponseSchema>

export const activateAuthorProfileResponseSchema = z.object({
  id: idSchema,
  userId: idSchema,
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
}).strict()

export type ActivateAuthorProfileResponse = z.infer<typeof activateAuthorProfileResponseSchema>

export const createWorkInputSchema = z.object({
  title: z.string().trim().min(1).max(300),
  description: z.string().trim().min(1).max(10000),
  publicationStatus: z.string().trim().min(1).max(100),
  publishedAt: isoDateTimeSchema.optional(),
}).strict()

export const updateWorkInputSchema = createWorkInputSchema.partial()
export type CreateWorkInput = z.infer<typeof createWorkInputSchema>
export type UpdateWorkInput = z.infer<typeof updateWorkInputSchema>

export const publicWorkResponseSchema = z.object({
  id: idSchema,
  title: z.string().trim().min(1).max(300),
  description: z.string().trim().min(1).max(10000),
  publicationStatus: z.string().trim().min(1).max(100),
  publishedAt: isoDateTimeSchema.nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
  author: publicAuthorSummarySchema,
}).strict()

export type PublicWorkResponse = z.infer<typeof publicWorkResponseSchema>

export const createVolumeInputSchema = z.object({
  workId: idSchema,
  title: z.string().trim().min(1).max(300),
  position: z.number().int().min(0),
}).strict()

export const updateVolumeInputSchema = z.object({
  title: z.string().trim().min(1).max(300).optional(),
  position: z.number().int().min(0).optional(),
}).strict()

export type CreateVolumeInput = z.infer<typeof createVolumeInputSchema>
export type UpdateVolumeInput = z.infer<typeof updateVolumeInputSchema>

export const volumeResponseSchema = z.object({
  id: idSchema,
  workId: idSchema,
  title: z.string().trim().min(1).max(300),
  position: z.number().int().min(0),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
}).strict()

export type VolumeResponse = z.infer<typeof volumeResponseSchema>

export const createChapterInputSchema = z.object({
  workId: idSchema,
  volumeId: idSchema.nullish(),
  title: z.string().trim().min(1).max(300),
  position: z.number().int().min(0),
  content: nonEmptyTextSchema,
}).strict()

export const updateChapterInputSchema = z.object({
  volumeId: idSchema.nullish(),
  title: z.string().trim().min(1).max(300).optional(),
  position: z.number().int().min(0).optional(),
  content: nonEmptyTextSchema.optional(),
}).strict()

export type CreateChapterInput = z.infer<typeof createChapterInputSchema>
export type UpdateChapterInput = z.infer<typeof updateChapterInputSchema>

export const chapterResponseSchema = z.object({
  id: idSchema,
  workId: idSchema,
  volumeId: idSchema.nullable(),
  title: z.string().trim().min(1).max(300),
  position: z.number().int().min(0),
  content: nonEmptyTextSchema,
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
}).strict()

export type ChapterResponse = z.infer<typeof chapterResponseSchema>

export const createEditorialReviewAssignmentInputSchema = z.object({
  workId: idSchema,
  reviewerId: idSchema,
  assignedByUserId: idSchema.optional(),
  reassignedFromId: idSchema.optional(),
}).strict()

export const updateEditorialReviewAssignmentInputSchema = z.object({
  endedAt: isoDateTimeSchema.nullable().optional(),
}).strict()

export type CreateEditorialReviewAssignmentInput =
  z.infer<typeof createEditorialReviewAssignmentInputSchema>
export type UpdateEditorialReviewAssignmentInput =
  z.infer<typeof updateEditorialReviewAssignmentInputSchema>

export const editorialReviewAssignmentResponseSchema = z.object({
  id: idSchema,
  workId: idSchema,
  reviewerId: idSchema,
  assignedByUserId: idSchema.nullable(),
  reassignedFromId: idSchema.nullable(),
  assignedAt: isoDateTimeSchema,
  endedAt: isoDateTimeSchema.nullable(),
}).strict()

export type EditorialReviewAssignmentResponse =
  z.infer<typeof editorialReviewAssignmentResponseSchema>

export const createEditorialReviewInputSchema = z.object({
  assignmentId: idSchema,
  decision: z.string().trim().min(1).max(100),
}).strict()

export type CreateEditorialReviewInput = z.infer<typeof createEditorialReviewInputSchema>

export const editorialReviewResponseSchema = z.object({
  id: idSchema,
  assignmentId: idSchema,
  decision: z.string().trim().min(1).max(100),
  createdAt: isoDateTimeSchema,
}).strict()

export type EditorialReviewResponse = z.infer<typeof editorialReviewResponseSchema>
