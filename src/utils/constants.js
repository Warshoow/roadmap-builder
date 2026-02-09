export const COLORS = [
  { name: 'Bleu', value: 'bg-blue-500', hex: '#3b82f6' },
  { name: 'Vert', value: 'bg-green-500', hex: '#22c55e' },
  { name: 'Rouge', value: 'bg-red-500', hex: '#ef4444' },
  { name: 'Violet', value: 'bg-purple-500', hex: '#a855f7' },
  { name: 'Orange', value: 'bg-orange-500', hex: '#f97316' },
  { name: 'Rose', value: 'bg-pink-500', hex: '#ec4899' },
  { name: 'Jaune', value: 'bg-yellow-500', hex: '#eab308' },
  { name: 'Gris', value: 'bg-gray-500', hex: '#6b7280' },
];

export const COLOR_HEX_MAP = Object.fromEntries(
  COLORS.map((c) => [c.value, c.hex])
);

export const DEFAULT_NODE_WIDTH = 256;
export const DEFAULT_NODE_HEIGHT = 120;
