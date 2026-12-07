import { notFound } from 'next/navigation';
import { Reader } from '../../../components/reader';
import { stories } from '../../../lib/news';

export function generateStaticParams() {
  return stories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const story = stories.find((item) => item.slug === slug);
  return story ? { title: story.title, description: story.summary } : {};
}

export default async function StoryPage({ params }) {
  const { slug } = await params;
  const story = stories.find((item) => item.slug === slug);
  if (!story) notFound();
  return <Reader story={story} />;
}
