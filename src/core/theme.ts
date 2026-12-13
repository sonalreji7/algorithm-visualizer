import type { HighlightRole } from './types';

export const COLORS = {
  bg: '#101828',
  panel: '#1B2436',
  panelElevated: '#222D42',
  border: '#2A354D',
  text: '#EEF2F8',
  textSecondary: '#A6B3C9',
  textMuted: '#70809C',
  comparing: '#FFC043',
  swapping: '#FF5C8A',
  sorted: '#34D1A0',
  pivot: '#6C8CFF',
} as const;

export function getRoleColor(role?: HighlightRole): string {
  switch (role) {
    case 'comparing':
      return COLORS.comparing;
    case 'swapping':
      return COLORS.swapping;
    case 'sorted':
    case 'found':
    case 'path':
      return COLORS.sorted;
    case 'pivot':
    case 'active':
    case 'visited':
      return COLORS.pivot;
    default:
      return '#475569';
  }
}

export function getRoleLabel(role?: HighlightRole): string {
  switch (role) {
    case 'comparing':
      return 'Comparing';
    case 'swapping':
      return 'Swapping / Writing';
    case 'sorted':
      return 'Sorted';
    case 'found':
      return 'Found';
    case 'path':
      return 'Path';
    case 'pivot':
      return 'Pivot / Active';
    case 'active':
      return 'Active';
    case 'visited':
      return 'Visited';
    default:
      return 'Default';
  }
}
