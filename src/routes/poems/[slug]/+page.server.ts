import { error } from '@sveltejs/kit';
import { getAllPoems, getNeighbours, getPoem } from '#lib/server/content';

export const entries = () => getAllPoems().map((poem) => ({ slug: poem.slug }));

export function load({ params }: { params: { slug: string } }) {
  const poem = getPoem(params.slug);
  if (!poem) error(404, 'Poem not found');

  const { prev, next } = getNeighbours(poem.slug);
  return {
    poem,
    prev: prev ? { slug: prev.slug, title: prev.title } : null,
    next: next ? { slug: next.slug, title: next.title } : null,
  };
}
