'use server';

import { z } from 'zod';
import { mutateImage } from '../lib/repository';
import { AccessError, requireAdmin, requireUser } from '../lib/auth';
import { imageMutationSchema } from '../lib/schemas';
import type { DynamicImage } from '../lib/images';

export type SubmitImageResult =
  | { ok: true; image: DynamicImage | null }
  | { ok: false; error: string; status: number };

export async function submitImage(value: unknown): Promise<SubmitImageResult> {
  try {
    await requireUser();
    const input = imageMutationSchema.parse(value);
    if (input.type === 'delete') await requireAdmin();
    return { ok: true, image: await mutateImage(input) };
  } catch (error) {
    if (error instanceof AccessError) return { ok: false, error: error.message, status: error.status };
    if (error instanceof z.ZodError) return { ok: false, error: error.issues.map(issue => issue.message).join('. '), status: 400 };
    console.error('Image mutation failed:', error);
    return { ok: false, error: 'Не удалось сохранить изменения. Повторите попытку.', status: 500 };
  }
}
