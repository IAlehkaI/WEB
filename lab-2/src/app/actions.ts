'use server';

import { mutateImage, type ImageMutation } from '../lib/repository';
import type { DynamicImage } from '../lib/images';

export type SubmitImageResult =
  | { ok: true; image: DynamicImage | null }
  | { ok: false; error: string };

export async function submitImage(input: ImageMutation): Promise<SubmitImageResult> {
  try {
    return { ok: true, image: await mutateImage(input) };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Could not update the image catalog.',
    };
  }
}
