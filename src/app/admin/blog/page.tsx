export const dynamic = 'force-dynamic';

import { getAllBlogPostsAdminSummary } from '@/lib/blog';
import { WritingList } from '@/components/admin/writing-list';

export default async function AdminBlogPage() {
  return <WritingList kind="post" items={await getAllBlogPostsAdminSummary()} />;
}
