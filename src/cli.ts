import { readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { summarizeJsonl } from './stats.ts';
import { renderCard } from './card.ts';

interface CliOptions {
  input: string;
  out: string;
  labelField: string;
  samples: number;
  title?: string;
}

const HELP_LINES = [
  'Usage: dcard <data.jsonl> --out <CARD.md> [options]',
  '',
  'Options:',
  '  --out <file>         Write the card here (required)',
  '  --label-field <key>  Label field to count (default: label)',
  '  --samples <n>        Sample records to include (default: 3)',
  '  --title <text>       Card title (default: Dataset Card)',
  '  -h, --help           Show this help',
];

export function parseArgs(argv: string[]): CliOptions {
  const opts: Partial<CliOptions> = { labelField: 'label', samples: 3 };
  const positional: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      console.log(HELP_LINES.join(String.fromCharCode(10)));
      process.exit(0);
    }
    if (arg === '--out') {
      opts.out = argv[++i];
      continue;
    }
    if (arg === '--label-field') {
      opts.labelField = argv[++i];
      continue;
    }
    if (arg === '--samples') {
      opts.samples = Number(argv[++i]);
      continue;
    }
    if (arg === '--title') {
      opts.title = argv[++i];
      continue;
    }
    if (arg.startsWith('--')) throw new Error(`unknown flag: ${arg}`);
    positional.push(arg);
  }
  if (positional.length !== 1) throw new Error('expected exactly one input file');
  if (!opts.out) throw new Error('--out is required');
  if (!Number.isInteger(opts.samples) || opts.samples < 0) throw new Error('--samples must be a non-negative integer');
  return {
    input: positional[0],
    out: opts.out,
    labelField: opts.labelField || 'label',
    samples: opts.samples,
    title: opts.title,
  };
}

export function main(argv: string[] = process.argv.slice(2)): number {
  try {
    const opts = parseArgs(argv);
    const text = readFileSync(resolve(opts.input), 'utf8');
    const stats = summarizeJsonl(text, { labelField: opts.labelField, sampleCount: opts.samples });
    const card = renderCard(stats, { source: basename(opts.input), labelField: opts.labelField, title: opts.title });
    writeFileSync(resolve(opts.out), card, 'utf8');
    console.log(`wrote ${opts.out}: ${stats.rows} rows, ${Object.keys(stats.labels).length} labels`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`dcard: ${message}`);
    return 1;
  }
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = main();
}
