import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeJsonl } from '../src/stats.ts';

const sample = [
  JSON.stringify({ text: 'a', label: 'ssh' }),
  JSON.stringify({ text: 'b', label: ['ssh', 'config'] }),
  JSON.stringify({ text: 'c' }),
  '',
].join(String.fromCharCode(10));

const options = { labelField: 'label', sampleCount: 2 };

test('counts rows, fields, and labels', () => {
  const stats = summarizeJsonl(sample, options);
  assert.equal(stats.rows, 3);
  assert.equal(stats.emptyLines, 1);
  assert.deepEqual(stats.fields, { text: 3, label: 2 });
  assert.deepEqual(stats.labels, { ssh: 2, config: 1 });
});

test('limits samples', () => {
  const stats = summarizeJsonl(sample, options);
  assert.equal(stats.samples.length, 2);
  assert.ok(stats.samples[0].includes('text'));
});

test('skips records without the label field', () => {
  const stats = summarizeJsonl(sample, options);
  assert.equal(stats.labels.ssh, 2);
});

test('rejects malformed json with line number', () => {
  assert.throws(() => summarizeJsonl('{bad', options), /line 1/);
});

test('rejects non-object rows', () => {
  assert.throws(() => summarizeJsonl('[1,2]', options), /not a JSON object/);
});

test('handles empty input', () => {
  const stats = summarizeJsonl('', options);
  assert.equal(stats.rows, 0);
  assert.equal(stats.emptyLines, 1);
  assert.deepEqual(stats.fields, {});
});
