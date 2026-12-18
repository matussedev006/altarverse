import { describe, expect, it } from 'vitest'
import {
  createChapterInputSchema,
  createWorkInputSchema,
  publicWorkResponseSchema,
  publicWorksListQuerySchema,
  publicWorksListResponseSchema,
  updateVolumeInputSchema,
  workReadingResponseSchema,
  workVersionStatusSchema,
} from './index.js'

describe('shared DTO validation', () => {
  it('accepts a valid work create input', () => {
    expect(createWorkInputSchema.safeParse({
      title: 'Um caminho',
      description: 'Uma descrição pública.',
    }).success).toBe(true)
  })

  it('does not allow work input to set publication state or date', () => {
    expect(createWorkInputSchema.safeParse({
      title: 'Um caminho',
      description: 'Uma descrição pública.',
      publicationStatus: 'PUBLISHED',
      publishedAt: '2026-12-17T10:00:00Z',
    }).success).toBe(false)
  })

  it('rejects empty work fields', () => {
    expect(createWorkInputSchema.safeParse({
      title: ' ',
      description: '',
    }).success).toBe(false)
  })

  it('accepts a chapter with no volume and independent sequence', () => {
    expect(createChapterInputSchema.safeParse({
      workVersionId: 'version-1',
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
    const publicWork = {
      id: 'work-1',
      title: 'Obra',
      description: 'Descrição',
      createdAt: '2026-12-17T10:00:00Z',
      updatedAt: '2026-12-17T10:00:00Z',
      currentPublishedVersion: {
        versionNumber: 1,
        publishedAt: '2026-12-17T10:00:00Z',
      },
      author: {
        id: 'author-1',
        createdAt: '2026-12-17T10:00:00Z',
      },
    }

    expect(publicWorkResponseSchema.safeParse(publicWork).success).toBe(true)
    expect(publicWorkResponseSchema.safeParse({
      ...publicWork,
      firebaseUid: 'private',
    }).success).toBe(false)
    expect(publicWorkResponseSchema.safeParse({
      ...publicWork,
      author: { ...publicWork.author, firebaseUid: 'private' },
    }).success).toBe(false)
  })

  it('accepts only the approved version statuses', () => {
    expect(workVersionStatusSchema.safeParse('PUBLISHED').success).toBe(true)
    expect(workVersionStatusSchema.safeParse('published').success).toBe(false)
    expect(workVersionStatusSchema.safeParse('IN_REVIEW').success).toBe(false)
  })

  it('applies safe defaults and rejects excessive list limits', () => {
    expect(publicWorksListQuerySchema.parse({})).toEqual({ limit: 20 })
    expect(publicWorksListQuerySchema.parse({ limit: '50', cursor: 'work-1' })).toEqual({
      limit: 50,
      cursor: 'work-1',
    })
    expect(publicWorksListQuerySchema.safeParse({ limit: '51' }).success).toBe(false)
    expect(publicWorksListQuerySchema.safeParse({ limit: '10', unknown: 'x' }).success).toBe(false)
  })

  it('rejects empty, overlong, and malformed cursors', () => {
    expect(publicWorksListQuerySchema.safeParse({ cursor: '' }).success).toBe(false)
    expect(publicWorksListQuerySchema.safeParse({
      cursor: 'a'.repeat(129),
    }).success).toBe(false)
    expect(publicWorksListQuerySchema.safeParse({ cursor: 'work.id' }).success).toBe(false)
  })

  it('keeps the reading payload split between volume and independent sequences', () => {
    const work = {
      id: 'work-1',
      title: 'Obra',
      description: 'Descrição',
      createdAt: '2026-12-17T10:00:00Z',
      updatedAt: '2026-12-17T10:00:00Z',
      currentPublishedVersion: {
        versionNumber: 1,
        publishedAt: '2026-12-17T10:00:00Z',
      },
      author: {
        id: 'author-1',
        createdAt: '2026-12-17T10:00:00Z',
      },
    }

    expect(workReadingResponseSchema.safeParse({
      work,
      volumes: [{
        id: 'volume-1',
        title: 'Volume 1',
        position: 0,
        chapters: [{
          id: 'chapter-1',
          title: 'Capítulo 1',
          position: 0,
          content: 'Texto.',
        }],
      }],
      independentChapters: [{
        id: 'chapter-independent',
        title: 'Interlúdio',
        position: 0,
        content: 'Texto independente.',
      }],
    }).success).toBe(true)
    expect(publicWorksListResponseSchema.safeParse({
      items: [work],
      pagination: { limit: 20, nextCursor: null },
    }).success).toBe(true)
  })
})
