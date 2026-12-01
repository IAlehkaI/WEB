import { randomBytes, scrypt } from 'node:crypto';
import { open, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destination = path.join(root, '.env.local');

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (error, derived) => error ? reject(error) : resolve(derived));
  });
  return `scrypt$${salt}$${key.toString('hex')}`;
}

async function main() {
  let file;
  try {
    // Exclusive creation is intentional: never replace existing credentials.
    file = await open(destination, 'wx', 0o600);
  } catch (error) {
    if (error.code === 'EEXIST') {
      throw new Error('.env.local already exists; nothing was changed. Configure it manually or move it aside before rerunning.');
    }
    throw error;
  }

  const userPassword = randomBytes(24).toString('base64url');
  const adminPassword = randomBytes(24).toString('base64url');
  try {
    const [userHash, adminHash] = await Promise.all([hashPassword(userPassword), hashPassword(adminPassword)]);
    await file.writeFile([
      '# Generated locally. Never commit this file. Passwords are not stored here.',
      'USER_EMAIL=user@example.com',
      `USER_PASSWORD_HASH="${userHash.replaceAll('$', '\\$')}"`,
      'ADMIN_EMAIL=admin@example.com',
      `ADMIN_PASSWORD_HASH="${adminHash.replaceAll('$', '\\$')}"`,
      '',
    ].join('\n'), 'utf8');
    await file.sync();
  } catch (error) {
    await file.close();
    await unlink(destination);
    throw error;
  }
  await file.close();
  console.log('Created lab-3/.env.local with scrypt hashes (no plaintext passwords).');
  console.log('Save these generated passwords securely; they are printed only now:');
  console.log(`User:  user@example.com  Password: ${userPassword}`);
  console.log(`Admin: admin@example.com Password: ${adminPassword}`);
  console.log('Restart the Next.js server after setup. Keep .env.local and .data/ out of version control.');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
