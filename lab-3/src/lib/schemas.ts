import { z } from 'zod';

const dimensions = z.number('Укажите число').int('Нужно целое число').min(100, 'Минимум 100 px').max(2000, 'Максимум 2000 px');
export const imageCreateSchema = z.object({
  title: z.string().trim().min(1, 'Введите название').max(80, 'Не более 80 символов'),
  text: z.string().max(100, 'Не более 100 символов'),
  width: dimensions,
  height: dimensions,
  background: z.string().regex(/^#[0-9a-f]{6}$/i, 'Цвет должен иметь формат #RRGGBB'),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, 'Цвет должен иметь формат #RRGGBB'),
  fontSize: z.number('Укажите размер шрифта').int('Нужно целое число').min(12, 'Минимум 12 px').max(120, 'Максимум 120 px'),
}).superRefine((image, ctx) => {
  if (image.background.toLowerCase() === image.color.toLowerCase()) ctx.addIssue({ code: 'custom', path: ['color'], message: 'Цвет текста должен отличаться от фона' });
  if (image.fontSize > image.height / 2) ctx.addIssue({ code: 'custom', path: ['fontSize'], message: 'Шрифт не должен превышать половину высоты изображения' });
});
export const imageUpdateSchema = imageCreateSchema;
export const imageIdSchema = z.string().min(1).max(128);
export const dynamicImageSchema = imageCreateSchema.extend({ id: imageIdSchema });
export const imageMutationSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('create'), draft: imageCreateSchema }),
  z.object({ type: z.literal('update'), id: imageIdSchema, draft: imageUpdateSchema }),
  z.object({ type: z.literal('delete'), id: imageIdSchema }),
]);
export type ImageMutation = z.infer<typeof imageMutationSchema>;
export type ImageDraft = z.infer<typeof imageCreateSchema>;
export type DynamicImage = z.infer<typeof dynamicImageSchema>;
export type FieldErrors = Partial<Record<keyof ImageDraft, string>>;
export function imageFieldErrors(error: z.ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && key in imageCreateSchema.shape) {
      const field = key as keyof ImageDraft;
      fields[field] ??= issue.message;
    }
  }
  return fields;
}

export const catalogQuerySchema = z.object({
  q: z.string().max(100, 'Поиск: максимум 100 символов').default(''),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(8),
});
export const quotesResponseSchema = z.object({ quotes: z.array(z.object({ id: z.number().int().positive(), author: z.string(), quote: z.string().trim().min(1) })).min(1).max(40) });
