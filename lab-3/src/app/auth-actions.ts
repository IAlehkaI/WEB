'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createSession, destroySession, loginSchema } from '../lib/auth';

export interface LoginState {
  error: string;
  fieldErrors?: { email?: string[]; password?: string[] };
}

export async function loginAction(_state: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ email: formData.get('email'), password: formData.get('password') });
  if (!parsed.success) {
    return { error: 'Проверьте поля формы.', fieldErrors: parsed.error.flatten().fieldErrors };
  }
  try {
    await createSession(parsed.data);
  } catch (error) {
    // Never expose filesystem details, stored hashes, or raw configuration errors.
    const message = error instanceof Error ? error.message : '';
    return { error: message === 'Неверный email или пароль.' || message.startsWith('Вход не настроен.')
      ? message : 'Не удалось выполнить вход. Попробуйте позже.' };
  }
  revalidatePath('/', 'layout');
  redirect('/');
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  revalidatePath('/', 'layout');
  redirect('/');
}
