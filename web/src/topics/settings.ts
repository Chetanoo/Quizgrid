import type { QuestionSource, TopicResponse } from '@quizgrid/shared';
import { sumSections } from './progress.ts';

// What the user selected on the topic page. It lives in the address, so it survives a refresh.

const sources: QuestionSource[] = ['all', 'fresh', 'mistakes'];

/** Anybody can edit the address, so unknown values fall back to a default. */
export function readSettings(params: URLSearchParams, topic: TopicResponse) {
  const wanted = params.get('section');
  const section =
    wanted === 'mix'
      ? null
      : (topic.sections.find(({ id }) => String(id) === wanted) ?? topic.sections[0] ?? null);

  return {
    section,
    source: sources.find((source) => source === params.get('source')) ?? 'all',
    mode: params.get('mode') === 'exam' ? ('exam' as const) : ('practice' as const),
  };
}

/** The numbers for one section, or for all of them when it is a mix. */
export function describeChoice(
  topic: TopicResponse,
  { section, source }: Pick<ReturnType<typeof readSettings>, 'section' | 'source'>,
) {
  const counts = section ?? sumSections(topic.sections);
  const available = { all: counts.total, fresh: counts.fresh, mistakes: counts.mistakes }[source];
  const limit = section ? topic.testLength.section : topic.testLength.mix;

  return { name: section?.name ?? 'Mix', counts, testLength: Math.min(available, limit) };
}
