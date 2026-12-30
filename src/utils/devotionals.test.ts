import { describe, expect, it } from 'vitest'
import type { DevotionalDay } from '../types/devotional'
import {
  buildDaysList,
  computeStats,
  filterDevotionalDays,
  formatDayDate,
  getDayDate,
  getDayStatus,
  getTodayDevotionalDay,
  getWeekNumber,
  groupDaysByWeek,
  hasAnyContent,
} from './devotionals'

describe('devotionals utils', () => {
  const sampleDays: DevotionalDay[] = [
    {
      day: 1,
      htmlPath: '/devocionais/html/dia-001.html',
      audioPath: null,
      htmlFileName: 'dia-01.html',
      audioFileName: null,
    },
    {
      day: 2,
      htmlPath: null,
      audioPath: null,
      htmlFileName: null,
      audioFileName: null,
    },
    {
      day: 14,
      htmlPath: '/devocionais/html/dia-014.html',
      audioPath: '/devocionais/audio/dia-014.mp3',
      htmlFileName: 'dia-14.html',
      audioFileName: 'Devocional áudio dia 14.mp3.mpeg',
    },
    {
      day: 15,
      htmlPath: null,
      audioPath: '/devocionais/audio/dia-015.mp3',
      htmlFileName: null,
      audioFileName: 'Devocional dia 15.mp3.mpeg',
    },
  ]

  it('determines the status of each day', () => {
    expect(getDayStatus(sampleDays[0])).toBe('html-only')
    expect(getDayStatus(sampleDays[1])).toBe('missing')
    expect(getDayStatus(sampleDays[2])).toBe('complete')
    expect(getDayStatus(sampleDays[3])).toBe('audio-only')
  })

  it('checks whether a day has any content', () => {
    expect(hasAnyContent(sampleDays[0])).toBe(true)
    expect(hasAnyContent(sampleDays[1])).toBe(false)
    expect(hasAnyContent(sampleDays[2])).toBe(true)
    expect(hasAnyContent(sampleDays[3])).toBe(true)
  })

  it('builds a complete sequential list of days including missing days', () => {
    const days = buildDaysList(5, [
      { day: 1, htmlPath: '/a.html', htmlFileName: 'a.html' },
      { day: 4, audioPath: '/d.mp3', audioFileName: 'd.mp3' },
    ])

    expect(days).toHaveLength(5)
    expect(days.map((d) => d.day)).toEqual([1, 2, 3, 4, 5])
    expect(days[1].htmlPath).toBeNull()
    expect(days[1].audioPath).toBeNull()
    expect(days[3].audioPath).toBe('/d.mp3')
  })

  it('filters days by status, completed set, and search term', () => {
    expect(filterDevotionalDays(sampleDays, 'missing', '')).toHaveLength(1)
    expect(filterDevotionalDays(sampleDays, 'completed', '', new Set())).toEqual(
      [],
    )
    expect(
      filterDevotionalDays(sampleDays, 'completed', '', new Set([14])).map(
        (d) => d.day,
      ),
    ).toEqual([14])
    expect(
      filterDevotionalDays(sampleDays, 'pending', '', new Set([14])).map(
        (d) => d.day,
      ),
    ).toEqual([1, 2, 15])
    expect(
      filterDevotionalDays(sampleDays, 'all', '15').map((d) => d.day),
    ).toEqual([15])
    expect(
      filterDevotionalDays(sampleDays, 'all', 'Dia 2').map((d) => d.day),
    ).toEqual([2])
  })

  it('computes summary stats accurately', () => {
    expect(computeStats(sampleDays)).toEqual({
      total: 4,
      withHtml: 2,
      withAudio: 2,
      complete: 1,
      missing: 1,
    })
  })

  it('maps day 1 to Tuesday August 4, 2026 and groups weeks Tue-Mon', () => {
    const day1 = getDayDate(1)
    expect(day1.getUTCFullYear()).toBe(2026)
    expect(day1.getUTCMonth()).toBe(7)
    expect(day1.getUTCDate()).toBe(4)
    expect(day1.getUTCDay()).toBe(2) // Tuesday

    expect(formatDayDate(1)).toBe('04/08')
    expect(formatDayDate(7)).toBe('10/08')
    expect(formatDayDate(8)).toBe('11/08')
    expect(formatDayDate(148)).toBe('29/12')
    expect(getWeekNumber(1)).toBe(1)
    expect(getWeekNumber(7)).toBe(1)
    expect(getWeekNumber(8)).toBe(2)

    const weeks = groupDaysByWeek(buildDaysList(10, []))
    expect(weeks).toHaveLength(2)
    expect(weeks[0]).toMatchObject({
      weekNumber: 1,
      startDay: 1,
      endDay: 7,
      startDateLabel: '04/08',
      endDateLabel: '10/08',
    })
    expect(weeks[0].days).toHaveLength(7)
    expect(weeks[1]).toMatchObject({
      weekNumber: 2,
      startDay: 8,
      endDay: 14,
      startDateLabel: '11/08',
      endDateLabel: '17/08',
    })
    expect(weeks[1].days).toHaveLength(3)
  })

  it('computes today devotional day clamped to available days', () => {
    expect(getTodayDevotionalDay(149, new Date(2026, 7, 4))).toBe(1)
    expect(getTodayDevotionalDay(149, new Date(2026, 11, 29))).toBe(148)
    expect(getTodayDevotionalDay(149, new Date(2026, 11, 30))).toBe(149)
    expect(getTodayDevotionalDay(149, new Date(2026, 6, 1))).toBe(1)
    expect(getTodayDevotionalDay(149, new Date(2027, 0, 15))).toBe(149)
  })
})
