export interface OptionContent {
  text: string;
  isCorrect?: true;
}

export interface QuestionContent {
  /** Stable name of the question. Never change it: it connects the text to the saved answers. */
  key: string;
  /** The heading in the guide of this section that explains the question. A test checks it. */
  guideHeading?: string;
  text: string;
  code?: string;
  explanation: string;
  options: OptionContent[];
}

export interface SectionContent {
  name: string;
  /** A few words about what is inside. */
  description: string;
  /** Name of a color in the design, not a hex value: the frontend decides how it looks. */
  color: string;
  /** The theory to read before the quiz, as Markdown */
  guide?: string;
  questions: QuestionContent[];
}

export interface TopicContent {
  slug: string;
  name: string;
  sections: SectionContent[];
}
