import { describe, expect, test } from 'vitest';
import { topics } from './topics.ts';

// Finds typing mistakes in the questions before they reach the database.

describe.each(topics)('$name', ({ slug, sections }) => {
  const questions = sections.flatMap((section) => section.questions);

  test('has five sections with 15 questions each', () => {
    expect(sections.map((section) => section.questions.length)).toEqual([15, 15, 15, 15, 15]);
  });

  test('every key is unique and starts with the topic', () => {
    expect(new Set(questions.map(({ key }) => key)).size).toBe(questions.length);
    expect(questions.filter(({ key }) => !key.startsWith(`${slug}-`))).toEqual([]);
  });

  // The address of a heading is made from its text, so the same text twice would be ambiguous.
  test('every guide has unique headings and closes its code blocks', () => {
    for (const { name, guide } of sections) {
      if (guide === undefined) continue;
      expect(guide.split('```').length % 2, name).toBe(1);
      const headings = guide.replace(/```[\s\S]*?```/g, '').match(/^##+ .+$/gm) ?? [];
      expect(headings.length, name).toBeGreaterThan(5);
      expect(new Set(headings).size, name).toBe(headings.length);
    }
  });

  // Nothing else notices when a heading is renamed: the link would just open the top of the guide.
  test('in a section with a guide, every question points to one of its headings', () => {
    for (const { guide, questions } of sections) {
      const headings = guide?.match(/^##+ .+$/gm)?.map((line) => line.replace(/^#+ /, '')) ?? [];
      const broken = questions.filter(({ guideHeading }) =>
        guide ? !headings.includes(guideHeading ?? '') : guideHeading !== undefined,
      );
      expect(broken.map(({ key, guideHeading }) => `${key}: ${guideHeading}`)).toEqual([]);
    }
  });

  test.each(questions)('$key has four different options and one correct answer', (question) => {
    expect(new Set(question.options.map(({ text }) => text)).size).toBe(4);
    expect(question.options.filter(({ isCorrect }) => isCorrect)).toHaveLength(1);
  });

  test.each(questions)('$key closes all its Markdown', ({ text, explanation, options }) => {
    for (const part of [text, explanation, ...options.map((option) => option.text)]) {
      expect(part.split('`').length % 2, part).toBe(1);
      expect(part.replace(/`[^`]*`/g, '').split('**').length % 2, part).toBe(1);
    }
  });
});
