import { ProjectDetailClient } from './ProjectDetailClient';
import { ALL_SHOWCASE_PROJECTS } from '@/lib/sample-data';

export function generateStaticParams() {
  if (ALL_SHOWCASE_PROJECTS.length === 0) {
    return [{ slug: 'preview' }];
  }
  return ALL_SHOWCASE_PROJECTS.map((p) => ({ slug: p.slug }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProjectDetailClient slug={slug} />;
}
