import { Suspense } from 'react';
import { Metadata } from 'next';
import metadataJson from './metadata.json';
import { PostListingSkeleton } from '@/components/content/PostListing';
import PostsShell, { DEFAULT_PAGE_SIZE, PAGE_SIZES } from './shell';
import PostsResults from './results';

export const metadata: Metadata = metadataJson;

export default async function PostsPage({ searchParams }: PageProps<'/clanky'>) {
  const params = await searchParams;
  const pageParam = Math.trunc(Number(params.page));
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const pageSize = Math.min(
    Math.max(1, Math.trunc(Number(params.pageSize)) || DEFAULT_PAGE_SIZE),
    Math.max(...PAGE_SIZES),
  );

  return (
    <PostsShell page={page} pageSize={pageSize}>
      <Suspense key={`${page}:${pageSize}`} fallback={<PostListingSkeleton count={pageSize} />}>
        <PostsResults page={page} pageSize={pageSize} />
      </Suspense>
    </PostsShell>
  );
}
