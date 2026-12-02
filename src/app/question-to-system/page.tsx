import type { Metadata } from 'next';
import { siteBasePath } from '@/lib/siteBasePath';
import { QuestionToSystemView } from '@/components/QuestionToSystemView';

export const metadata: Metadata = {
  title: 'From a question to an intelligent system — Lu Zhang',
  description:
    'Case study: four problems in an AI search at Signal AI, each with what I designed and what testing taught me next.',
};

export default function QuestionToSystemPage() {
  return <QuestionToSystemView siteBasePath={siteBasePath} />;
}
