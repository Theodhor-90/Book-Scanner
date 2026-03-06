/**
 * @jest-environment jsdom
 */

jest.mock('react-native', () => ({
  View: 'div',
  Text: 'span',
  StyleSheet: { create: (s: any) => s },
}));

import { render, screen } from '@testing-library/react';
import ScanCounterBadge from '../components/ScanCounterBadge';

describe('ScanCounterBadge', () => {
  it('renders count of 0', () => {
    render(<ScanCounterBadge count={0} />);
    expect(screen.getByText('0')).toBeTruthy();
  });

  it('renders the provided count', () => {
    render(<ScanCounterBadge count={5} />);
    expect(screen.getByText('5')).toBeTruthy();
  });

  it('updates when count changes', () => {
    const { rerender } = render(<ScanCounterBadge count={1} />);
    expect(screen.getByText('1')).toBeTruthy();

    rerender(<ScanCounterBadge count={2} />);
    expect(screen.getByText('2')).toBeTruthy();
    expect(screen.queryByText('1')).toBeNull();
  });
});
