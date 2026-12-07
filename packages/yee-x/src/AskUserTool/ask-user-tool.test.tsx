import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import AskUserTool from './ask-user-tool';

const singleQuestion = {
  key: 'auth',
  header: 'Auth method',
  question: 'How should the job authenticate?',
  options: [
    { label: 'API key', description: 'Static key from the vault' },
    { value: 'oauth', label: 'OAuth 2.0' },
  ],
};

const multiQuestion = {
  key: 'channels',
  question: 'Which channels should receive alerts?',
  multiSelect: true,
  options: [{ label: 'Email' }, { label: 'Webhook' }, { label: 'SMS' }],
};

describe('AskUserTool', () => {
  it('renders the head, questions and options', () => {
    render(<AskUserTool questions={[singleQuestion]} />);

    expect(screen.getByText('Agent needs your input')).toBeInTheDocument();
    expect(screen.getByText('Auth method')).toBeInTheDocument();
    expect(
      screen.getByText('How should the job authenticate?'),
    ).toBeInTheDocument();
    expect(screen.getByText('Static key from the vault')).toBeInTheDocument();
  });

  it('renders single-select options as radios and multi-select as checkboxes', () => {
    render(<AskUserTool questions={[singleQuestion, multiQuestion]} />);

    expect(screen.getByRole('radio', { name: /API key/ })).toHaveAttribute(
      'type',
      'radio',
    );
    fireEvent.click(
      screen.getByRole('tab', {
        name: 'Which channels should receive alerts?',
      }),
    );
    expect(screen.getByRole('checkbox', { name: 'Email' })).toHaveAttribute(
      'type',
      'checkbox',
    );
  });

  it('deselects a radio pick by re-clicking it', () => {
    render(<AskUserTool questions={[singleQuestion, multiQuestion]} />);
    const submit = screen.getByRole('button', { name: 'Submit' });

    fireEvent.click(screen.getByRole('radio', { name: /API key/ }));
    fireEvent.click(screen.getByRole('tab', { name: /Auth method/ }));
    expect(screen.getByRole('radio', { name: /API key/ })).toBeChecked();
    expect(submit).toBeDisabled(); // second question still unanswered

    // radio is toggleable: re-clicking retires the pick
    fireEvent.click(screen.getByRole('radio', { name: /API key/ }));
    expect(screen.getByRole('radio', { name: /API key/ })).not.toBeChecked();
  });

  it('renders multiple questions as horizontal tabs', () => {
    render(
      <AskUserTool
        questions={[
          singleQuestion,
          multiQuestion,
          { question: 'Region?', options: [{ label: 'CN' }, { label: 'EU' }] },
        ]}
      />,
    );

    // one tab per question; only the active question is mounted
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: /API key/ })).toBeInTheDocument();
    expect(
      screen.queryByRole('checkbox', { name: 'Webhook' }),
    ).not.toBeInTheDocument();

    // a fresh single-select pick advances to the next tab
    fireEvent.click(screen.getByRole('radio', { name: /API key/ }));
    expect(
      screen.getByRole('checkbox', { name: 'Webhook' }),
    ).toBeInTheDocument();
    const authTab = screen.getByRole('tab', { name: /Auth method/ });
    expect(authTab.querySelector('.yee-ask-user-tool-tab-check')).toBeTruthy();

    // a multi-select pick does not advance; the answer is kept across switches
    fireEvent.click(screen.getByRole('checkbox', { name: 'Webhook' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Region?' }));
    fireEvent.click(screen.getByRole('radio', { name: 'EU' }));
    fireEvent.click(screen.getByRole('tab', { name: /Auth method/ }));
    expect(screen.getByRole('radio', { name: /API key/ })).toBeChecked();
    fireEvent.click(
      screen.getByRole('tab', {
        name: 'Which channels should receive alerts?',
      }),
    );
    expect(screen.getByRole('checkbox', { name: 'Webhook' })).toBeChecked();
  });

  it('keeps submit disabled until every question is answered', () => {
    render(<AskUserTool questions={[singleQuestion, multiQuestion]} />);

    const submit = screen.getByRole('button', { name: 'Submit' });
    expect(submit).toBeDisabled();

    fireEvent.click(screen.getByRole('radio', { name: /API key/ }));
    expect(submit).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Webhook' }));
    expect(submit).toBeEnabled();
  });

  it('answers on pick when there is a lone single-select question', () => {
    const onSubmit = vi.fn();
    render(<AskUserTool questions={[singleQuestion]} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('radio', { name: 'OAuth 2.0' }));

    expect(onSubmit).toHaveBeenCalledWith({ auth: 'oauth' });
    // collapses into the answered summary; no submit step at all
    expect(screen.getByText('OAuth 2.0')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Submit' }),
    ).not.toBeInTheDocument();
  });

  it('keeps the submit step for a lone multi-select question', () => {
    const onSubmit = vi.fn();
    render(<AskUserTool questions={[multiQuestion]} onSubmit={onSubmit} />);

    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: 'SMS' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledWith({ channels: ['SMS'] });
  });

  it('defaults the answer key to the question index', () => {
    const onSubmit = vi.fn();
    render(
      <AskUserTool
        questions={[
          { question: 'Pick one', options: [{ label: 'A' }, { label: 'B' }] },
        ]}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole('radio', { name: 'A' }));
    expect(onSubmit).toHaveBeenCalledWith({ '0': 'A' });
  });

  it('toggles multi-select answers', () => {
    const onSubmit = vi.fn();
    render(<AskUserTool questions={[multiQuestion]} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('checkbox', { name: 'Email' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'SMS' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Email' })); // deselect
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(onSubmit).toHaveBeenCalledWith({ channels: ['SMS'] });
  });

  it('reports free-text answers from the Other row', () => {
    const onSubmit = vi.fn();
    render(
      <AskUserTool
        questions={[{ ...singleQuestion, allowOther: true }]}
        onSubmit={onSubmit}
      />,
    );

    const input = screen.getByLabelText('Other');
    fireEvent.change(input, { target: { value: 'mTLS certs' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSubmit).toHaveBeenCalledWith({ auth: 'mTLS certs' });
    // the free-text answer is rendered with a neutral tag, not an option chip
    expect(screen.getByText('mTLS certs')).toBeInTheDocument();
  });

  it('typing overrides the radio pick of a multi-question panel', () => {
    const onSubmit = vi.fn();
    render(
      <AskUserTool
        questions={[
          { ...singleQuestion, allowOther: true },
          { question: 'Region?', options: [{ label: 'CN' }, { label: 'EU' }] },
        ]}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole('radio', { name: /API key/ }));
    // the fresh pick advances to the second tab
    expect(screen.getByRole('radio', { name: 'CN' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Auth method/ }));
    fireEvent.change(screen.getByLabelText('Other'), {
      target: { value: 'mTLS certs' },
    });
    // typing retired the radio pick; the second question still blocks submit
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();

    fireEvent.click(screen.getByRole('tab', { name: 'Region?' }));
    fireEvent.click(screen.getByRole('radio', { name: 'EU' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(onSubmit).toHaveBeenCalledWith({ auth: 'mTLS certs', '1': 'EU' });
  });

  it('appends the Other text to a multi-select answer', () => {
    const onSubmit = vi.fn();
    render(
      <AskUserTool
        questions={[{ ...multiQuestion, allowOther: true }]}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole('checkbox', { name: 'Email' }));
    fireEvent.change(screen.getByLabelText('Other'), {
      target: { value: 'PagerDuty' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(onSubmit).toHaveBeenCalledWith({ channels: ['Email', 'PagerDuty'] });
  });

  it('submits on Enter from the Other input', () => {
    const onSubmit = vi.fn();
    render(
      <AskUserTool
        questions={[{ ...singleQuestion, allowOther: true }]}
        onSubmit={onSubmit}
      />,
    );

    const input = screen.getByLabelText('Other');
    fireEvent.change(input, { target: { value: 'client certs' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSubmit).toHaveBeenCalledWith({ auth: 'client certs' });
  });

  it('ignores Enter while the IME composition is still open', () => {
    const onSubmit = vi.fn();
    render(
      <AskUserTool
        questions={[{ ...singleQuestion, allowOther: true }]}
        onSubmit={onSubmit}
      />,
    );

    const input = screen.getByLabelText('Other');
    fireEvent.change(input, { target: { value: '证书' } });

    // build the native event by hand: RTL's fireEvent init cannot set
    // nativeEvent.isComposing on a constructed KeyboardEvent
    const composing = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
    });
    Object.defineProperty(composing, 'isComposing', { value: true });
    fireEvent(input, composing);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSubmit).toHaveBeenCalledWith({ auth: '证书' });
  });

  it('dedupes a multi-select answer when the Other text repeats a pick', () => {
    const onSubmit = vi.fn();
    render(
      <AskUserTool
        questions={[{ ...multiQuestion, allowOther: true }]}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole('checkbox', { name: 'Email' }));
    fireEvent.change(screen.getByLabelText('Other'), {
      target: { value: 'Email' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(onSubmit).toHaveBeenCalledWith({ channels: ['Email'] });
  });

  it('undoes back to the open panel keeping the draft selections', () => {
    const onUndo = vi.fn();
    render(
      <AskUserTool
        questions={[singleQuestion]}
        onSubmit={() => {}}
        onUndo={onUndo}
      />,
    );

    fireEvent.click(screen.getByRole('radio', { name: /API key/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));

    expect(onUndo).toHaveBeenCalledTimes(1);
    // reopened, previous pick still selected and the submit step stays hidden
    expect(screen.getByRole('radio', { name: /API key/ })).toBeChecked();
    expect(
      screen.queryByRole('button', { name: 'Submit' }),
    ).not.toBeInTheDocument();
  });

  it('respects the controlled answered state', () => {
    const onUndo = vi.fn();
    const { rerender } = render(
      <AskUserTool
        questions={[singleQuestion]}
        answered={{ auth: 'oauth' }}
        onUndo={onUndo}
      />,
    );

    expect(screen.getByText('OAuth 2.0')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Submit' }),
    ).not.toBeInTheDocument();

    // controlled mode: undo only calls back, clearing the prop reopens
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);

    rerender(
      <AskUserTool
        questions={[singleQuestion]}
        answered={null}
        onUndo={onUndo}
      />,
    );
    // the open form has no submit step for a lone single-select question
    expect(
      screen.getByRole('radio', { name: 'OAuth 2.0' }),
    ).toBeInTheDocument();
  });

  it('marks the Other row active while it holds the answer', () => {
    render(
      <AskUserTool questions={[{ ...multiQuestion, allowOther: true }]} />,
    );

    const input = screen.getByLabelText('Other');
    expect(input.closest('.yee-ask-user-tool-other')).not.toHaveClass('active');

    fireEvent.change(input, { target: { value: 'mTLS' } });
    expect(input.closest('.yee-ask-user-tool-other')).toHaveClass('active');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Email' }));
    // picking an option retires the free-text answer
    expect(input).toHaveValue('');
    expect(input.closest('.yee-ask-user-tool-other')).not.toHaveClass('active');
  });

  it('switches tabs with the arrow keys and wires the tabpanel ARIA', () => {
    render(<AskUserTool questions={[singleQuestion, multiQuestion]} />);

    const authTab = screen.getByRole('tab', { name: /Auth method/ });
    expect(authTab).toHaveAttribute(
      'aria-controls',
      'yee-ask-user-tool-panel-auth',
    );
    expect(authTab).toHaveAttribute('tabindex', '0');
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute(
      'aria-labelledby',
      'yee-ask-user-tool-tab-auth',
    );

    // only the active tab is tabbable
    const channelsTab = screen.getByRole('tab', {
      name: 'Which channels should receive alerts?',
    });
    expect(channelsTab).toHaveAttribute('tabindex', '-1');

    // ArrowRight moves to the next tab, ArrowLeft back (wrapping)
    fireEvent.keyDown(authTab, { key: 'ArrowRight' });
    expect(
      screen.getByRole('checkbox', { name: 'Email' }),
    ).toBeInTheDocument();
    expect(panel).toHaveAttribute(
      'aria-labelledby',
      'yee-ask-user-tool-tab-channels',
    );
    fireEvent.keyDown(
      screen.getByRole('tab', {
        name: 'Which channels should receive alerts?',
      }),
      { key: 'ArrowLeft' },
    );
    expect(screen.getByRole('radio', { name: /API key/ })).toBeInTheDocument();
  });

  it('falls back to the submit step when a lone single-select question cannot be answered', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <AskUserTool
        questions={[{ key: 'empty', question: 'Nothing to pick?', options: [] }]}
      />,
    );

    // no options and no Other row: the submit step keeps the panel answerable
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('nothing can answer it'),
    );
    warn.mockRestore();
  });

  it('keeps the undo button when the controlled answers are partial', () => {
    const onUndo = vi.fn();
    render(
      <AskUserTool
        questions={[singleQuestion, multiQuestion]}
        answered={{ auth: 'oauth' }}
        onUndo={onUndo}
      />,
    );

    // the second question's answer is missing, yet undo stays available
    expect(screen.getByText('OAuth 2.0')).toBeInTheDocument();
    expect(screen.queryByText('Webhook')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);
  });
});
