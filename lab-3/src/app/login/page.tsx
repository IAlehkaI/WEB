import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/auth';
import { LoginForm } from './LoginForm';

export const runtime = 'nodejs';
export const metadata = { title: 'Вход | Image Manager' };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/');
  return (
    <section style={{ maxWidth: 480, margin: '40px auto' }}>
      <div className="page-heading"><h1>Вход в систему</h1></div>
      <div className="collection">
        <p className="page-description">Войдите для создания и редактирования изображений. Удаление доступно только администратору.</p>
        <LoginForm />
      </div>
    </section>
  );
}
