# dcard-cli

`dcard` turns JSONL records into a Markdown dataset card: row counts, field coverage, label counts, and a few raw samples.

## quick start

```sh
node --experimental-strip-types src/cli.ts data.jsonl --out CARD.md
```

With a package script:

```sh
npm run card -- data.jsonl --out CARD.md
```

## flags

| flag | default | notes |
| --- | --- | --- |
| `--out` | required | path for the generated card |
| `--label-field` | `label` | string or array field to count |
| `--samples` | `3` | raw records included in the card |
| `--title` | `Dataset Card` | top-level Markdown heading |
| `-h`, `--help` | | print usage and exit |

Positional arguments: exactly one JSONL file. Blank lines are skipped and counted.

## sample input

```jsonl
{"text":"host github.com","label":"ssh"}
{"text":"Host *","label":["ssh","config"]}
```

## generated card

```md
# Dataset Card

| Metric | Value |
| --- | ---: |
| Rows | 2 |
| Bytes | 78 |
| Fields | 2 |
| Empty lines | 0 |

Label field: `label`

## Labels

| Label | Count |
| --- | ---: |
| ssh | 2 |
| config | 1 |
```

## exit codes

| code | meaning |
| --- | --- |
| 0 | card written |
| 1 | bad input, unknown flag, or write error |

## tests

```sh
npm test
```

No dependencies. Node 22+ with type stripping.
