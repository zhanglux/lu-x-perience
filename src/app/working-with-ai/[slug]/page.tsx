import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { siteBasePath } from '@/lib/siteBasePath';
import { DeepDiveView } from '@/components/working-with-ai/DeepDiveView';
import { CARDS, cardBySlug } from '@/components/working-with-ai/content';

type Props = { params: Promise<{ slug: string }> };

// One deep-dive page per card; nothing else under this path exists.
export const dynamicParams = false;

export function generateStaticParams() {
  return CARDS.map((card) => ({ slug: card.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = cardBySlug((await params).slug);
  if (!card) return {};
  return {
    title: `${card.heading} · How I work with AI · Lu Zhang`,
    description: `${card.problem} ${card.built}`,
    // Headings only until the content is written.
    robots: { index: false },
  };
}

export default async function WorkingWithAiDeepDivePage({ params }: Props) {
  const card = cardBySlug((await params).slug);
  if (!card) notFound();
  return <DeepDiveView card={card} siteBasePath={siteBasePath} />;
}
