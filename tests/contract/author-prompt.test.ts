import { describe, it, expect } from 'vitest';
import { buildPrompt } from '../../tools/author/lib/draft.js';

const SCHEMA_STUB = { title: 'stub' };

describe('Author prompt builder — grounded vs. ungrounded', () => {
  it('falls back to authoritative documentation when no source files are provided', () => {
    const prompt = buildPrompt(
      { type: 'mcq', domain: 'dlp-retention', topic: 'topic-b', difficulty: 2, count: 5 },
      SCHEMA_STUB,
      [],
      [],
    );
    expect(prompt).toMatch(/authoritative documentation for the subject/);
    expect(prompt).not.toMatch(/SOURCE FILES/);
  });

  it('inlines source-file contents and tells Claude they are authoritative', () => {
    const prompt = buildPrompt(
      { type: 'mcq', domain: 'information-protection', topic: 'topic-a', difficulty: 1, count: 3 },
      SCHEMA_STUB,
      [],
      [
        { filename: 'module-one.md', contents: '## Topic A\nThe first role can manage all resources but cannot assign roles.' },
        { filename: 'module-two.md', contents: '## Topic B\nThe second role has full access and can delegate to others.' },
      ],
    );
    expect(prompt).toMatch(/SOURCE FILES/);
    expect(prompt).toMatch(/Use ONLY the source files provided below/);
    expect(prompt).toMatch(/=== module-one.md ===/);
    expect(prompt).toMatch(/The first role can manage all resources/);
    expect(prompt).toMatch(/=== module-two.md ===/);
    expect(prompt).not.toMatch(/authoritative documentation for the subject/);
  });

  it('still injects schema, domain, topic, and difficulty regardless of source mode', () => {
    const prompt = buildPrompt(
      { type: 'code-review', domain: 'information-protection', topic: 'topic-c', difficulty: 3, count: 7 },
      SCHEMA_STUB,
      ['00000000-0000-4000-8000-000000000001'],
      [],
    );
    expect(prompt).toMatch(/Create 7 code-review items/);
    expect(prompt).toMatch(/Domain: information-protection/);
    expect(prompt).toMatch(/Topic: topic-c/);
    expect(prompt).toMatch(/Difficulty: 3/);
    expect(prompt).toMatch(/00000000-0000-4000-8000-000000000001/);
  });
});
