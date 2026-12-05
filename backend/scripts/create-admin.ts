import 'dotenv/config';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import crypto from 'node:crypto';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { prisma } from '../src/lib/prisma.js';
import { hashPassword } from '../src/lib/password.js';
import { encryptSecret } from '../src/lib/encryption.js';

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const defaultEmail = process.env.ADMIN_EMAIL || '';
    const emailInput = await rl.question(
      defaultEmail ? `Admin email [${defaultEmail}]: ` : 'Admin email: '
    );
    const email = (emailInput.trim() || defaultEmail).toLowerCase();
    if (!email || !email.includes('@')) {
      throw new Error('Valid email is required.');
    }

    const password = (await rl.question('Admin password (min 12 chars): ')).trim();
    if (password.length < 12) {
      throw new Error('Password must be at least 12 characters.');
    }

    const passwordHash = await hashPassword(password);
    const secret = authenticator.generateSecret();
    const encryptedSecret = encryptSecret(secret);

    // Generate 8 single-use recovery codes
    const plainCodes = Array.from({ length: 8 }, () =>
      crypto.randomBytes(5).toString('hex').toUpperCase()
    );
    const hashedCodes = await Promise.all(plainCodes.map((c) => hashPassword(c)));

    const user = await prisma.adminUser.upsert({
      where: { email },
      update: { passwordHash, isActive: true, mfaEnabled: true },
      create: { email, passwordHash, role: 'admin', isActive: true, mfaEnabled: true },
    });

    await prisma.adminMfa.upsert({
      where: { userId: user.id },
      update: { encryptedSecret, enabledAt: new Date() },
      create: { userId: user.id, encryptedSecret, enabledAt: new Date() },
    });

    await prisma.recoveryCode.deleteMany({ where: { userId: user.id } });
    await prisma.recoveryCode.createMany({
      data: hashedCodes.map((codeHash) => ({ userId: user.id, codeHash })),
    });

    const otpauth = authenticator.keyuri(email, 'Observatory Admin', secret);
    const qr = await QRCode.toString(otpauth, { type: 'terminal', small: true });

    console.log('\n✅ Admin account provisioned:', email);
    console.log('\nScan this QR code in your Authenticator app (Google Authenticator / Aegis / 1Password):\n');
    console.log(qr);
    console.log('Manual TOTP Secret:', secret);
    console.log('\nSave these 8 single-use recovery codes in a password manager:');
    plainCodes.forEach((c) => console.log('  -', c));
    console.log('');
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('❌ Bootstrap failed:', err.message);
  process.exit(1);
});
