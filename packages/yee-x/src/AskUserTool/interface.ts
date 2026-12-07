import React from 'react';

export interface AskUserOption {
  /** Reported in answers; defaults to the label when it is a string, else `option-${index}` */
  value?: string;
  label: React.ReactNode;
  /** Secondary line rendered under the label */
  description?: React.ReactNode;
}

export interface AskUserQuestion {
  /** Key reported in answers; defaults to the zero-based index */
  key?: string;
  /** Short tag rendered above the question, e.g. "Auth method" */
  header?: React.ReactNode;
  question: React.ReactNode;
  options: Array<AskUserOption>;
  /** Allow several options to be picked; the answer becomes `string[]` @default false */
  multiSelect?: boolean;
  /** Adds a free-text "Other" row @default false */
  allowOther?: boolean;
}

/** `string` for single-select questions, `string[]` for multi-select */
export type AskUserAnswer = string | string[];
export type AskUserAnswers = Record<string, AskUserAnswer>;

export type AskUserToolSemanticType =
  | 'root'
  | 'head'
  | 'tabs'
  | 'tab'
  | 'body'
  | 'question'
  | 'question-header'
  | 'question-title'
  | 'options'
  | 'option'
  | 'option-label'
  | 'option-description'
  | 'other'
  | 'actions'
  | 'submit'
  | 'answered'
  | 'answered-question'
  | 'answer';

export interface AskUserToolLocale {
  title?: string;
  other?: string;
  otherPlaceholder?: string;
  submit?: string;
  undo?: string;
}

export interface AskUserToolProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'onSubmit'> {
  /** Custom class name prefix @default 'yee-ask-user-tool' */
  prefixCls?: string;
  /** Class names for semantic sections */
  classNames?: Partial<Record<AskUserToolSemanticType, string>>;
  /** Inline styles for semantic sections */
  styles?: Partial<Record<AskUserToolSemanticType, React.CSSProperties>>;
  questions: Array<AskUserQuestion>;
  /** Called with every answer when the user submits */
  onSubmit?: (answers: AskUserAnswers) => void;
  /** Controlled answered state; the component resolves internally when omitted */
  answered?: AskUserAnswers | null;
  /** Shows an undo button on the answered block when provided */
  onUndo?: () => void;
  /** Locale overrides for built-in labels */
  locale?: AskUserToolLocale;
}
