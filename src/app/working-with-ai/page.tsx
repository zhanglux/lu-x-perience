import type { Metadata } from 'next';
import { siteBasePath } from '@/lib/siteBasePath';
import { WorkingWithAiView } from '@/components/WorkingWithAiView';

export const metadata: Metadata = {
  title: 'How I work with AI as a solo designer · Lu Zhang',
  description:
    'Case study: experiments since January 2025 in working with AI as the only designer on a team with no frontend specialist at Signal AI, across a loop of input, review, share, ship and monitor.',
};

export default function WorkingWithAiPage() {
  return <WorkingWithAiView siteBasePath={siteBasePath} />;
}
