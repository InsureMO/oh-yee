import { Checkbox, Radio, Tooltip } from '@rainbow-oh/yee-c';
import clsx from 'clsx';
import { Check, MessageCircleQuestion, PencilLine, Undo2 } from 'lucide-react';
import React, { useState } from 'react';
import {
  AskUserAnswers,
  AskUserOption,
  AskUserQuestion,
  AskUserToolLocale,
  AskUserToolProps,
} from './interface';
import './style/index.less';

const defaultLocale: Required<AskUserToolLocale> = {
  title: 'Agent needs your input',
  other: 'Other',
  otherPlaceholder: 'Type your own answer…',
  submit: 'Submit',
  undo: 'Undo',
};

const questionKey = (question: AskUserQuestion, index: number): string =>
  question.key ?? String(index);

const optionValue = (option: AskUserOption, index: number): string =>
  option.value ??
  (typeof option.label === 'string' ? option.label : `option-${index}`);

/** Free-text answers report the typed string, which never matches an option value */
const findOption = (question: AskUserQuestion, value: string) =>
  question.options.find(
    (option, index) => optionValue(option, index) === value,
  );

const AskUserTool = (props: AskUserToolProps) => {
  const {
    prefixCls = 'yee-ask-user-tool',
    className,
    style,
    classNames,
    styles,
    questions,
    onSubmit,
    answered: answeredProp,
    onUndo,
    locale: localeProp,
  } = props;

  const locale = { ...defaultLocale, ...localeProp };

  // ---- resolution ----
  const [innerAnswered, setInnerAnswered] = useState<AskUserAnswers | null>(
    null,
  );
  const answered = answeredProp ?? innerAnswered;
  const resolved = answered !== null && answered !== undefined;

  // ---- draft selections; kept when undo reopens the panel ----
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [otherText, setOtherText] = useState<Record<string, string>>({});

  // ---- active tab; questions beyond the first switch horizontally ----
  const [activeIndex, setActiveIndex] = useState(0);
  const showTabs = questions.length > 1;
  const currentIndex = Math.min(activeIndex, questions.length - 1);
  const activeQuestion = questions[currentIndex];
  const activeKey = activeQuestion
    ? questionKey(activeQuestion, currentIndex)
    : '';

  const isSelected = (key: string, value: string) =>
    (selected[key] ?? []).includes(value);
  const isOtherActive = (key: string) => (otherText[key] ?? '').trim() !== '';

  const toggleOption = (
    question: AskUserQuestion,
    key: string,
    value: string,
  ) => {
    // picking an option retires the free-text answer of the same question
    setOtherText((prev) => ({ ...prev, [key]: '' }));
    setSelected((prev) => {
      const current = prev[key] ?? [];
      if (question.multiSelect) {
        return {
          ...prev,
          [key]: current.includes(value)
            ? current.filter((v) => v !== value)
            : [...current, value],
        };
      }
      return { ...prev, [key]: current.includes(value) ? [] : [value] };
    });
  };

  const changeOther = (
    question: AskUserQuestion,
    key: string,
    text: string,
  ) => {
    // typing overrides the radio pick of a single-select question
    if (!question.multiSelect && text.trim() !== '') {
      setSelected((prev) => ({ ...prev, [key]: [] }));
    }
    setOtherText((prev) => ({ ...prev, [key]: text }));
  };

  const isQuestionAnswered = (question: AskUserQuestion, key: string) =>
    (selected[key]?.length ?? 0) > 0 || (otherText[key] ?? '').trim() !== '';

  const canSubmit = questions.every((question, index) =>
    isQuestionAnswered(question, questionKey(question, index)),
  );

  /**
   * A lone single-select question answers on pick: clicking an option
   * resolves the panel directly, so the submit step disappears. A question
   * nothing can answer (no options, Other off) falls back to the submit step
   * so the panel always has a way forward.
   */
  const autoSubmit =
    questions.length === 1 &&
    !questions[0].multiSelect &&
    (questions[0].options.length > 0 || questions[0].allowOther);

  React.useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    if (
      questions.length === 1 &&
      !questions[0].multiSelect &&
      questions[0].options.length === 0 &&
      !questions[0].allowOther
    ) {
      console.warn(
        'AskUserTool: the lone single-select question has no options and allowOther is off; nothing can answer it.',
      );
    }
  }, [questions]);

  const resolve = (answers: AskUserAnswers) => {
    setInnerAnswered(answers);
    onSubmit?.(answers);
  };

  const buildAnswers = (): AskUserAnswers => {
    const answers: AskUserAnswers = {};
    questions.forEach((question, index) => {
      const key = questionKey(question, index);
      const picked = (selected[key] ?? []).slice();
      const other = (otherText[key] ?? '').trim();
      const merged = other ? [...picked, other] : picked;
      // the Other text may repeat a picked option label; a duplicated answer
      // value also breaks the React keys of the summary tags
      answers[key] = question.multiSelect
        ? Array.from(new Set(merged))
        : merged[0];
    });
    return answers;
  };

  const submit = () => {
    if (!canSubmit) return;
    resolve(buildAnswers());
  };

  const answerOption = (key: string, value: string) => {
    // keep the draft selections coherent for an undo reopen
    setOtherText((prev) => ({ ...prev, [key]: '' }));
    setSelected((prev) => ({ ...prev, [key]: [value] }));
    resolve({ [key]: value });
  };

  const undo = () => {
    // uncontrolled mode: undo revokes the answers and reopens the panel with
    // the draft selections preserved; controlled mode stays resolved until the
    // consumer clears the answered prop
    setInnerAnswered(null);
    setActiveIndex(0);
    onUndo?.();
  };

  const renderAnswerValue = (question: AskUserQuestion, value: string) => {
    const option = findOption(question, value);
    return (
      <span
        key={value}
        className={clsx(
          `${prefixCls}-answer-tag`,
          !option && `${prefixCls}-answer-tag-free`,
          classNames?.answer,
        )}
        style={styles?.answer}
      >
        {!option && <PencilLine size={11} />}
        {option ? option.label : value}
      </span>
    );
  };

  return (
    <div
      className={clsx(
        prefixCls,
        resolved && `${prefixCls}-resolved`,
        className,
        classNames?.root,
      )}
      style={{ ...style, ...styles?.root }}
    >
      {resolved ? (
        <div
          className={clsx(`${prefixCls}-answered`, classNames?.answered)}
          style={styles?.answered}
        >
          {questions.map((question, index) => {
            const key = questionKey(question, index);
            const answer = answered![key];
            if (answer === undefined) return null;
            const values = Array.isArray(answer) ? answer : [answer];
            return (
              <div
                key={key}
                className={clsx(
                  `${prefixCls}-answered-question`,
                  classNames?.['answered-question'],
                )}
                style={styles?.['answered-question']}
              >
                {question.header && (
                  <span
                    className={clsx(
                      `${prefixCls}-question-header`,
                      classNames?.['question-header'],
                    )}
                    style={styles?.['question-header']}
                  >
                    {question.header}
                  </span>
                )}
                <span
                  className={clsx(
                    `${prefixCls}-answered-title`,
                    classNames?.['question-title'],
                  )}
                  style={styles?.['question-title']}
                >
                  {question.question}
                </span>
                <span className={`${prefixCls}-answer`}>
                  {values.map((value) => renderAnswerValue(question, value))}
                </span>
              </div>
            );
          })}
          {/* undo lives on its own trailing row: it must not disappear just
              because some question's answer is missing from the summary */}
          {onUndo && (
            <div
              className={clsx(
                `${prefixCls}-answered-question`,
                classNames?.['answered-question'],
              )}
              style={styles?.['answered-question']}
            >
              <Tooltip title={locale.undo}>
                <button
                  type="button"
                  className={`${prefixCls}-undo`}
                  aria-label={locale.undo}
                  onClick={undo}
                >
                  <Undo2 size={13} />
                </button>
              </Tooltip>
            </div>
          )}
        </div>
      ) : (
        <>
          <div
            className={clsx(`${prefixCls}-head`, classNames?.head)}
            style={styles?.head}
          >
            <MessageCircleQuestion
              size={14}
              className={`${prefixCls}-head-icon`}
            />
            <span className={`${prefixCls}-head-title`}>{locale.title}</span>
          </div>

          {showTabs && (
            <div
              className={clsx(`${prefixCls}-tabs`, classNames?.tabs)}
              style={styles?.tabs}
              role="tablist"
              onKeyDown={(event) => {
                // WAI-ARIA tabs: arrow keys move the selection across tabs
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
                  return;
                }
                event.preventDefault();
                const delta = event.key === 'ArrowRight' ? 1 : -1;
                setActiveIndex(
                  (currentIndex + delta + questions.length) % questions.length,
                );
              }}
            >
              {questions.map((question, index) => {
                const key = questionKey(question, index);
                const active = index === currentIndex;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    id={`${prefixCls}-tab-${key}`}
                    aria-selected={active}
                    aria-controls={`${prefixCls}-panel-${key}`}
                    tabIndex={active ? 0 : -1}
                    className={clsx(
                      `${prefixCls}-tab`,
                      active && 'active',
                      classNames?.tab,
                    )}
                    style={styles?.tab}
                    onClick={() => setActiveIndex(index)}
                  >
                    {isQuestionAnswered(question, key) && (
                      <Check size={12} className={`${prefixCls}-tab-check`} />
                    )}
                    <span className={`${prefixCls}-tab-label`}>
                      {question.header ?? question.question}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div
            className={clsx(`${prefixCls}-body`, classNames?.body)}
            style={styles?.body}
            role="tabpanel"
            id={`${prefixCls}-panel-${activeKey}`}
            aria-labelledby={`${prefixCls}-tab-${activeKey}`}
          >
            {activeQuestion && (
              <div
                className={clsx(`${prefixCls}-question`, classNames?.question)}
                style={styles?.question}
              >
                {activeQuestion.header && !showTabs && (
                  <span
                    className={clsx(
                      `${prefixCls}-question-header`,
                      classNames?.['question-header'],
                    )}
                    style={styles?.['question-header']}
                  >
                    {activeQuestion.header}
                  </span>
                )}
                <div
                  className={clsx(
                    `${prefixCls}-question-title`,
                    classNames?.['question-title'],
                  )}
                  style={styles?.['question-title']}
                >
                  {activeQuestion.question}
                </div>

                <div
                  className={clsx(`${prefixCls}-options`, classNames?.options)}
                  style={styles?.options}
                  role={activeQuestion.multiSelect ? 'group' : 'radiogroup'}
                  aria-label={
                    typeof activeQuestion.question === 'string'
                      ? activeQuestion.question
                      : undefined
                  }
                >
                  {activeQuestion.options.map((option, optionIndex) => {
                    const value = optionValue(option, optionIndex);
                    const active = isSelected(activeKey, value);
                    const pick = () => {
                      if (autoSubmit) {
                        answerOption(activeKey, value);
                        return;
                      }
                      const wasAnswered = isQuestionAnswered(
                        activeQuestion,
                        activeKey,
                      );
                      toggleOption(activeQuestion, activeKey, value);
                      // a fresh single-select pick advances to the next tab
                      if (
                        !activeQuestion.multiSelect &&
                        !wasAnswered &&
                        currentIndex < questions.length - 1
                      ) {
                        setActiveIndex(currentIndex + 1);
                      }
                    };
                    const rowProps = {
                      className: clsx(
                        `${prefixCls}-option`,
                        active && 'active',
                        classNames?.option,
                      ),
                      style: styles?.option,
                      checked: active,
                      onChange: pick,
                    };
                    const content = (
                      <>
                        <span
                          className={clsx(
                            `${prefixCls}-option-label`,
                            classNames?.['option-label'],
                          )}
                          style={styles?.['option-label']}
                        >
                          {option.label}
                        </span>
                        {option.description && (
                          <span
                            className={clsx(
                              `${prefixCls}-option-description`,
                              classNames?.['option-description'],
                            )}
                            style={styles?.['option-description']}
                          >
                            {option.description}
                          </span>
                        )}
                      </>
                    );
                    // radios let a single-select pick be undone by re-clicking
                    return activeQuestion.multiSelect ? (
                      <Checkbox key={value} {...rowProps}>
                        {content}
                      </Checkbox>
                    ) : (
                      <Radio key={value} toggleable {...rowProps}>
                        {content}
                      </Radio>
                    );
                  })}

                  {activeQuestion.allowOther && (
                    <div
                      className={clsx(
                        `${prefixCls}-other`,
                        isOtherActive(activeKey) && 'active',
                        classNames?.other,
                      )}
                      style={styles?.other}
                    >
                      <PencilLine
                        size={13}
                        className={`${prefixCls}-other-icon`}
                      />
                      <input
                        value={otherText[activeKey] ?? ''}
                        placeholder={locale.otherPlaceholder}
                        aria-label={locale.other}
                        onChange={(event) =>
                          changeOther(
                            activeQuestion,
                            activeKey,
                            event.target.value,
                          )
                        }
                        onKeyDown={(event) => {
                          // Enter during IME composition (e.g. Chinese input)
                          // commits the text, it must not submit the panel
                          if (
                            event.key === 'Enter' &&
                            !event.nativeEvent.isComposing
                          ) {
                            event.preventDefault();
                            submit();
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {!autoSubmit && (
              <div
                className={clsx(`${prefixCls}-actions`, classNames?.actions)}
                style={styles?.actions}
              >
                <button
                  type="button"
                  className={`${prefixCls}-submit`}
                  disabled={!canSubmit}
                  onClick={submit}
                >
                  {locale.submit}
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AskUserTool;
