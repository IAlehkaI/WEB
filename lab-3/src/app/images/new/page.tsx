import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../../lib/auth';
import { ImageEditorPage } from '../../../components/ImageEditorPage';

export default async function NewImagePage() {
  if (!await getCurrentUser()) redirect('/login');
  return <ImageEditorPage />;
}
