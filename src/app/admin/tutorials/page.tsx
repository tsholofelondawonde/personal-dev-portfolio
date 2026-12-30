export const dynamic = 'force-dynamic';

import { getAllTutorialsAdminSummary } from '@/lib/tutorial';
import { WritingList } from '@/components/admin/writing-list';

export default async function AdminTutorialsPage() {
  return <WritingList kind="tutorial" items={await getAllTutorialsAdminSummary()} />;
}
