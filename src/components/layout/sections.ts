/** Single list that drives both the navigation and the page order. */
export const SECTIONS = [
  { id: 'summary', label: 'Summary', title: 'Executive summary' },
  { id: 'highlights', label: 'Highlights', title: 'Financial highlights' },
  { id: 'performance', label: 'Performance', title: 'Financial performance' },
  { id: 'timeline', label: 'Timeline', title: 'Company timeline' },
  { id: 'observations', label: 'Observations', title: 'Key observations' },
] as const;
