export const LIQUID_COLORS = {
  RED: { top: '#FF5C7A', bottom: '#D8113A', glow: 'rgba(255, 69, 105, 0.6)' },
  BLUE: { top: '#33D2FF', bottom: '#0077FF', glow: 'rgba(0, 200, 255, 0.6)' },
  YELLOW: { top: '#FFE854', bottom: '#F59E0B', glow: 'rgba(255, 211, 42, 0.6)' },
  GREEN: { top: '#68F57B', bottom: '#16A34A', glow: 'rgba(85, 230, 106, 0.6)' },
  PURPLE: { top: '#C066FF', bottom: '#7200CC', glow: 'rgba(180, 75, 255, 0.6)' },
  PINK: { top: '#FF70D8', bottom: '#DB2777', glow: 'rgba(255, 69, 199, 0.6)' },
  ORANGE: { top: '#FFA84C', bottom: '#EA580C', glow: 'rgba(255, 138, 36, 0.6)' },
  CYAN: { top: '#4FF7E8', bottom: '#0D9488', glow: 'rgba(0, 229, 212, 0.6)' },
  LIME: { top: '#BEFF4D', bottom: '#65A30D', glow: 'rgba(163, 230, 53, 0.6)' },
  TEAL: { top: '#2DD4BF', bottom: '#0F766E', glow: 'rgba(45, 212, 191, 0.6)' },
  CORAL: { top: '#FF8A7A', bottom: '#E11D48', glow: 'rgba(251, 113, 133, 0.6)' },
  INDIGO: { top: '#818CF8', bottom: '#4338CA', glow: 'rgba(129, 140, 248, 0.6)' },
};

export function getLiquidStyle(colorKey) {
  return LIQUID_COLORS[colorKey] || { top: '#A855F7', bottom: '#6B21A8', glow: 'rgba(168,85,247,0.5)' };
}
