import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '../../../../lib/auth';
import { getImage } from '../../../../lib/repository';
import { ImageEditorPage } from '../../../../components/ImageEditorPage';

export default async function EditImagePage({ params }: { params: Promise<{ id: string }> }) {
  if (!await getCurrentUser()) redirect('/login');
  const { id } = await params;
  const image = await getImage(id);
  if (!image) notFound();
  return <ImageEditorPage image={image} />;
}
