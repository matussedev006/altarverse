import { describe, expect, it } from 'vitest'
import {
  createChapterInputSchema,
  createWorkInputSchema,
  publicWorkResponseSchema,
  updateVolumeInputSchema,
} from './index.js'

describe('shared DTO validation', () => {
  it('accepts a valid work create input', () => {
    expect(createWorkInputSchema.safeParse({
      title: 'Um caminho',
      description: 'Uma descrição pública.',
      publicationStatus: 'draft',
      publishedAt: '2026-12-17T10:00:00Z',
    }).success).toBe(true)
  })

  it('rejects empty work fields', () => {
    expect(createWorkInputSchema.safeParse({
      title: ' ',
      description: '',
      publicationStatus: 'draft',
    }).success).toBe(false)
  })

  it('accepts a chapter with no volume and independent sequence', () => {
    expect(createChapterInputSchema.safeParse({
      workId: 'work-1',
      volumeId: null,
      title: 'Capítulo independente',
      position: 0,
      content: 'Conteúdo do capítulo.',
    }).success).toBe(true)
  })

  it('rejects a negative volume position', () => {
    expect(updateVolumeInputSchema.safeParse({ position: -1 }).success).toBe(false)
  })

  it('rejects unknown fields in public work responses', () => {
    expect(publicWorkResponseSchema.safeParse({
      id: 'work-1',
      title: 'Obra',
      description: 'Descrição',
      publicationStatus: 'draft',
      publishedAt: null,
      createdAt: '2026-12-17T10:00:00Z',
      updatedAt: '2026-12-17T10:00:00Z',
      author: {
        id: 'author-1',
        createdAt: '2026-12-17T10:00:00Z',
      },
      firebaseUid: 'private',
    }).success).toBe(false)
  })
})
