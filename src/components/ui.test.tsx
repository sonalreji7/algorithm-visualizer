// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LeftRail } from './LeftRail';
import { StageCanvas } from './StageCanvas';
import { InputToolbar } from './InputToolbar';
import { ComparePage } from './ComparePage';
import { QuizPage } from './QuizPage';
import { bubbleSortModule } from '../algorithms/sorting/bubbleSort';
import { stackModule } from '../algorithms/linear/stack';

afterEach(() => {
  cleanup();
});

describe('UI Component Tests', () => {
  it('LeftRail filters algorithms by search text', () => {
    const onSelect = vi.fn();
    render(
      <LeftRail
        activeId="bubble-sort"
        onSelect={onSelect}
        isOpen={true}
        onClose={() => {}}
      />,
    );

    const filterInput = screen.getByLabelText('Filter algorithms');
    fireEvent.change(filterInput, { target: { value: 'Bellman' } });
    expect(screen.getByText('Bellman-Ford Shortest Path')).toBeTruthy();
    expect(screen.queryByText('Bubble Sort')).toBeNull();
  });

  it('StageCanvas supports zoom in and zoom reset controls', () => {
    const step = bubbleSortModule.generate({ kind: 'array', values: [4, 2, 7] })[0];
    render(<StageCanvas step={step} />);

    const resetBtn = screen.getByLabelText(/Reset canvas zoom/);
    expect(resetBtn.textContent).toContain('100%');

    fireEvent.click(screen.getByLabelText('Zoom in canvas'));
    expect(screen.getByLabelText(/Reset canvas zoom/).textContent).toContain('125%');

    fireEvent.click(screen.getByLabelText(/Reset canvas zoom/));
    expect(screen.getByLabelText(/Reset canvas zoom/).textContent).toContain('100%');
  });

  it('InputToolbar validates custom arrays and runs one-click DS operation pills', () => {
    const onApply = vi.fn();
    render(
      <InputToolbar
        algorithm={bubbleSortModule}
        currentInput={{ kind: 'array', values: [5, 1, 9] }}
        onApplyInput={onApply}
        onRandomize={() => {}}
      />,
    );

    fireEvent.change(screen.getByLabelText('Input Array'), {
      target: { value: '5, bad, 9' },
    });
    fireEvent.click(screen.getByText('Apply'));
    expect(screen.getByRole('alert').textContent).toContain('not a valid integer');
    expect(onApply).not.toHaveBeenCalled();

    cleanup();
    const stackApply = vi.fn();
    const stackInput = stackModule.defaultInput();
    render(
      <InputToolbar
        algorithm={stackModule}
        currentInput={stackInput}
        onApplyInput={stackApply}
        onRandomize={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Pop' }));
    expect(stackApply).toHaveBeenCalledTimes(1);
  });

  it('ComparePage switches between Metric Bars, Scaling Curves, and Live Duel tabs', () => {
    render(<ComparePage />);
    expect(screen.getByText(/Metric Charts/)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Scaling Curves/i }));
    expect(screen.getByText(/Growth Scaling/)).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: /Live Duel/i }));
    expect(screen.getByRole('button', { name: /Replay Duel/i })).toBeTruthy();
  });

  it('QuizPage renders choices, updates score/streak on answer, and supports scope filters', () => {
    render(
      <QuizPage
        activeAlgo={bubbleSortModule}
        onSelectAlgo={() => {}}
        isRailOpen={false}
        onCloseRail={() => {}}
      />,
    );

    const radios = screen.getByRole('radiogroup', { name: 'Next step options' });
    const buttons = radios.querySelectorAll('button');
    expect(buttons.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(buttons[0]!);
    expect(screen.getByText(/1\/1|0\/1/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sorting' })).toBeTruthy();
  });
});
