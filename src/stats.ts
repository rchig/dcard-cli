export interface DatasetStats {
  rows: number;
  bytes: number;
  emptyLines: number;
  fields: Record<string, number>;
  labels: Record<string, number>;
  samples: string[];
}

export interface SummarizeOptions {
  labelField: string;
  sampleCount: number;
}

function bump(bucket: Record<string, number>, key: string): void {
  bucket[key] = (bucket[key] ?? 0) + 1;
}

function asLabels(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  return [];
}

export function summarizeJsonl(text: string, options: SummarizeOptions): DatasetStats {
  const fields: Record<string, number> = {};
  const labels: Record<string, number> = {};
  const samples: string[] = [];
  let rows = 0;
  let emptyLines = 0;
  const lines = text.split('\n');

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line) {
      emptyLines += 1;
      continue;
    }
    let record: unknown;
    try {
      record = JSON.parse(line);
    } catch {
      throw new Error(`invalid JSON on line ${index + 1}`);
    }
    if (typeof record !== 'object' || record === null || Array.isArray(record)) {
      throw new Error(`line ${index + 1} is not a JSON object`);
    }
    rows += 1;
    const row = record as Record<string, unknown>;
    for (const key of Object.keys(row)) bump(fields, key);
    for (const label of asLabels(row[options.labelField])) bump(labels, label);
    if (samples.length < options.sampleCount) samples.push(JSON.stringify(row));
  }

  return {
    rows,
    bytes: Buffer.byteLength(text, 'utf8'),
    emptyLines,
    fields,
    labels,
    samples,
  };
}
