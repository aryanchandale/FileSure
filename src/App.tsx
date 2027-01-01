import { useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { SECTIONS } from './components/layout/sections';
import { CompanyHeader } from './components/overview/CompanyHeader';
import { Highlights, Observations, Performance, Summary, Timeline } from './components/report/Sections';
import { SourceDrawer } from './components/report/Sources';
import { Section } from './components/ui/Section';
import { filingsFile } from './data/source';
import { getCompanyOverview } from './domain/company';

const overview = getCompanyOverview(filingsFile);
const content = { summary: Summary, highlights: Highlights, performance: Performance, timeline: Timeline, observations: Observations };

export default function App() {
  const [sources, setSources] = useState<string[] | null>(null);
  return (
    <AppShell>
      <CompanyHeader overview={overview} open={setSources} />
      {SECTIONS.map(({ id, title }) => {
        const Content = content[id];
        return (
          <Section key={id} id={id} title={title}>
            <Content open={setSources} />
          </Section>
        );
      })}
      <SourceDrawer ids={sources} onClose={() => setSources(null)} />
    </AppShell>
  );
}
