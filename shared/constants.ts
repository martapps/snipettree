// Card size presets
export const CARD_SIZES = {
  small: { width: 160, height: 120, name: 'Small' },
  normal: { width: 224, height: 160, name: 'Normal' },
  large: { width: 280, height: 200, name: 'Large' },
  xlarge: { width: 336, height: 240, name: 'X-Large' },
} as const;

export type CardSizeKey = keyof typeof CARD_SIZES;

// Folder sizes are proportionally smaller (70% of snippet sizes)
export const FOLDER_SIZE_RATIO = 0.7;

// Preset color palette with editable names
export const DEFAULT_COLOR_PALETTE = [
  { hex: '#3B82F6', name: 'Blue' },
  { hex: '#10B981', name: 'Green' },
  { hex: '#8B5CF6', name: 'Purple' },
  { hex: '#F59E0B', name: 'Orange' },
  { hex: '#EF4444', name: 'Red' },
  { hex: '#EC4899', name: 'Pink' },
  { hex: '#14B8A6', name: 'Teal' },
  { hex: '#F97316', name: 'Amber' },
] as const;

export type ColorPalette = Array<{ hex: string; name: string }>;
