import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';
import { signToken } from '../lib/jwt.js';
import { sendMagicLinkEmail } from '../lib/mailer.js';

export const authRouter = Router();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? 'Learner';
  return local.charAt(0).toUpperCase() + local.slice(1);
}

const requestSchema = z.object({
  email: z.string().email(),
});

// Request a magic link.
authRouter.post('/magic-link', async (req, res) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'A valid email is required' });
    return;
  }
  const email = parsed.data.email.toLowerCase().trim();

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, displayName: nameFromEmail(email) },
  });

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + env.magicLinkTtlMinutes * 60000);

  await prisma.magicLinkToken.create({
    data: { userId: user.id, tokenHash, expiresAt },
  });

  const link = `${env.clientUrl}/auth/verify?token=${rawToken}&uid=${user.id}`;
  await sendMagicLinkEmail(email, link);

  res.json({ ok: true, message: 'Magic link sent. Check your email (or the server console in dev).' });
});

const verifySchema = z.object({
  token: z.string().min(10),
  uid: z.string().min(1),
});

// Verify a magic link and issue a JWT.
authRouter.post('/verify', async (req, res) => {
  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid verification payload' });
    return;
  }
  const { token, uid } = parsed.data;
  const tokenHash = hashToken(token);

  const record = await prisma.magicLinkToken.findUnique({ where: { tokenHash } });
  if (!record || record.userId !== uid) {
    res.status(400).json({ error: 'Invalid link' });
    return;
  }
  if (record.usedAt) {
    res.status(400).json({ error: 'This link has already been used' });
    return;
  }
  if (record.expiresAt.getTime() < Date.now()) {
    res.status(400).json({ error: 'This link has expired' });
    return;
  }

  await prisma.magicLinkToken.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });

  const user = await prisma.user.findUniqueOrThrow({ where: { id: uid } });
  const jwtToken = signToken({ sub: user.id, email: user.email });

  res.json({
    token: jwtToken,
    user: { id: user.id, email: user.email, displayName: user.displayName },
  });
});
