import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { ReactNode } from 'react';

export function ContentShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-body text-gray-600 hover:text-primary-800 transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          Back to search
        </Link>

        <Card padding="lg">
          <h1 className="text-h2 font-bold text-gray-900 mb-2">{title}</h1>
          <p className="text-body text-gray-600 mb-8">{intro}</p>
          <div className="space-y-8">{children}</div>
        </Card>
      </div>
    </div>
  );
}

export function ContentSection({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="text-h3 font-semibold text-gray-900 mb-3">{heading}</h2>
      <div className="text-body text-gray-700 space-y-3">{children}</div>
    </section>
  );
}