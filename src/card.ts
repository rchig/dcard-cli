import type { DatasetStats } from './stats.ts';

export interface CardMeta {
  source: string;
  labelField: string;
  title?: string;
}

function escapeCell(value: string): string {
  return value.replaceAll('|', '/').trim();
}

function tableRows(bucket: Record<string, number>, empty: string): string[] {
  const entries = Object.entries(bucket).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  if (entries.length === 0) return [`| ${empty} | 0 |`];
  return entries.map(([key, count]) => `| ${escapeCell(key)} | ${count} |`);
}

export function renderCard(stats: DatasetStats, meta: CardMeta): string {
  const title = meta.title?.trim() || 'Dataset Card';
  const lines = [
    `# ${title}`,
    '',
    '## Summary',
    '',
    '| Metric | Value |',
    '| --- | ---: |',
    `| Rows | ${stats.rows} |`,
    `| Bytes | ${stats.bytes} |`,
    `| Fields | ${Object.keys(stats.fields).length} |`,
    `| Empty lines | ${stats.emptyLines} |`,
    '',
    'Label field: `' + meta.labelField + '`',
    'Input: `' + meta.source + '`',
    '',
    '## Fields',
    '',
    '| Field | Rows |',
    '| --- | ---: |',
    ...tableRows(stats.fields, 'No fields recorded.'),
    '',
    '## Labels',
    '',
    '| Label | Count |',
    '| --- | ---: |',
    ...tableRows(stats.labels, 'No labels recorded.'),
    '',
    '## Samples',
    '',
  ];

  if (stats.samples.length === 0) {
    lines.push('No samples recorded.');
  } else {
    for (const sample of stats.samples) lines.push('```json', sample, '```');
  }
  lines.push('');
  return lines.join(String.fromCharCode(10));
}
