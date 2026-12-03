// Hand-worked examples from docs/features/scoring.md and docs/acceptance-tests.md.
// Run with: npm test
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { adventurerScore, completionPercent, completionStats, groupAverageScore } from './scoring.js'

const TODAY = '2026-12-03'

describe('adventurerScore', () => {
  it('is null with no ratings (shown as "No quests yet", never 0)', () => {
    assert.equal(adventurerScore([]), null)
  })

  it('AT-6: ordinary 60 + epic 90 = 80 (epic counts double)', () => {
    assert.equal(
      adventurerScore([
        { rating: 60, questType: 'Ordinary' },
        { rating: 90, questType: 'Epic' },
      ]),
      80,
    )
  })

  it('is a plain average when every quest is ordinary', () => {
    assert.equal(
      adventurerScore([
        { rating: 70, questType: 'Ordinary' },
        { rating: 80, questType: 'Ordinary' },
      ]),
      75,
    )
  })

  it('a single epic rating is just that rating', () => {
    assert.equal(adventurerScore([{ rating: 0, questType: 'Epic' }]), 0)
  })

  it('rounds to a whole number', () => {
    // (85 + 70×2) / 3 = 75
    assert.equal(
      adventurerScore([
        { rating: 85, questType: 'Ordinary' },
        { rating: 70, questType: 'Epic' },
      ]),
      75,
    )
    // (100 + 50 + 50) / 3 = 66.67 → 67
    assert.equal(
      adventurerScore([
        { rating: 100, questType: 'Ordinary' },
        { rating: 50, questType: 'Ordinary' },
        { rating: 50, questType: 'Ordinary' },
      ]),
      67,
    )
  })
})

describe('groupAverageScore', () => {
  it('AT-5: averages the members\' scores', () => {
    assert.equal(
      groupAverageScore([
        { status: 'Active', score: 80 },
        { status: 'Injured', score: 60 },
        { status: 'Resting', score: 70 },
      ]),
      70,
    )
  })

  it('leaves out Retired members', () => {
    assert.equal(
      groupAverageScore([
        { status: 'Active', score: 90 },
        { status: 'Retired', score: 10 },
      ]),
      90,
    )
  })

  it('leaves out members with no score', () => {
    assert.equal(
      groupAverageScore([
        { status: 'Active', score: 50 },
        { status: 'Active', score: null },
      ]),
      50,
    )
  })

  it('is null when only Retired members are scored', () => {
    assert.equal(groupAverageScore([{ status: 'Retired', score: 75 }]), null)
  })

  it('is null for an empty group', () => {
    assert.equal(groupAverageScore([]), null)
  })
})

describe('completionPercent', () => {
  it('AT-7: 3 of 4 ended quests completed = 75%', () => {
    assert.equal(
      completionPercent(
        [
          { type: 'Ordinary', status: 'Completed', dueDate: '2026-11-01' },
          { type: 'Ordinary', status: 'Completed', dueDate: '2026-11-02' },
          { type: 'Ordinary', status: 'Completed', dueDate: '2026-11-03' },
          { type: 'Ordinary', status: 'Failed', dueDate: '2026-11-04' },
        ],
        TODAY,
      ),
      75,
    )
  })

  it('counts overdue, unfinished quests as not completed', () => {
    assert.equal(
      completionPercent(
        [
          { type: 'Ordinary', status: 'Completed', dueDate: '2026-11-01' },
          { type: 'Ordinary', status: 'In Progress', dueDate: '2026-12-01' }, // overdue
        ],
        TODAY,
      ),
      50,
    )
  })

  it('leaves out quests that are still underway and not yet due', () => {
    assert.equal(
      completionPercent(
        [
          { type: 'Ordinary', status: 'Completed', dueDate: '2026-11-01' },
          { type: 'Ordinary', status: 'In Progress', dueDate: '2026-12-20' },
          { type: 'Ordinary', status: 'Not Started', dueDate: TODAY }, // due today: not overdue yet
        ],
        TODAY,
      ),
      100,
    )
  })

  it('counts a quest completed early even though it is not yet due', () => {
    assert.equal(completionPercent([{ type: 'Epic', status: 'Completed', dueDate: '2027-01-01' }], TODAY), 100)
  })

  it('is null with no ended quests (shown as "—", not 0%)', () => {
    assert.equal(completionPercent([], TODAY), null)
    assert.equal(completionPercent([{ type: 'Ordinary', status: 'Not Started', dueDate: '2026-12-20' }], TODAY), null)
  })
})

describe('completionStats', () => {
  it('splits ordinary and epic, plus a combined figure', () => {
    assert.deepEqual(
      completionStats(
        [
          { type: 'Ordinary', status: 'Completed', dueDate: '2026-11-01' },
          { type: 'Ordinary', status: 'Failed', dueDate: '2026-11-02' },
          { type: 'Epic', status: 'Completed', dueDate: '2026-11-03' },
          { type: 'Epic', status: 'Completed', dueDate: '2026-11-04' },
        ],
        TODAY,
      ),
      { ordinaryCompletion: 50, epicCompletion: 100, overallCompletion: 75 },
    )
  })

  it('gives null for a type with no ended quests', () => {
    assert.deepEqual(completionStats([{ type: 'Ordinary', status: 'Completed', dueDate: '2026-11-01' }], TODAY), {
      ordinaryCompletion: 100,
      epicCompletion: null,
      overallCompletion: 100,
    })
  })
})
