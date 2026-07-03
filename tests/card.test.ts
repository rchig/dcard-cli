import test from 'node:test';
import assert from 'node:assert/strict';
import { renderCard } from '../src/card.ts';
import type { DatasetStats } from '../src/stats.ts';

const stats: DatasetStats = {
  rows: 2,
  bytes: 10,
  emptyLines: 0,
  fields: { text: 2, label: 1 },
  labels: { ssh: 2 },
  samples: [JSON.stringify({ text: 'a' })],
};

test('renders summary and tables', () => {
  const card = renderCard(stats, { source: 'data.jsonl', labelField: 'label', title: 'SSH Data' });
  assert.ok(card.startsWith('# SSH Data'));
  assert.ok(card.includes('| Rows | 2 |'));
  assert.ok(card.includes('| ssh | 2 |'));
  assert.ok(card.includes('```json'));
});

test('renders empty buckets', () => {
  const card = renderCard({ ...stats, labels: {}, samples: [] }, { source: 'x.jsonl', labelField: 'label' });
  assert.ok(card.includes('No labels recorded'));
  assert.ok(card.includes('No samples recorded'));
});

test('replaces table pipes in labels', () => {
  const card = renderCard({ ...stats, labels: { 'a|b': 1 } }, { source: 'x.jsonl', labelField: 'label' });
  assert.ok(card.includes('| a/b | 1 |'));
});
