import type { Metadata } from 'next';
import { siteBasePath } from '@/lib/siteBasePath';
import { QuestionToSystemView } from '@/components/QuestionToSystemView';

export const metadata: Metadata = {
  title: 'From a customer’s question to the coverage that matters, cheaply and at scale — Lu Zhang',
  description:
    'Case study: leading the design of a tagging agent at Signal AI that guides customers from a plain question to the coverage they need. Four problems, what we designed, and what testing taught us next.',
};

export default function QuestionToSystemPage() {
  return <QuestionToSystemView siteBasePath={siteBasePath} />;
}
