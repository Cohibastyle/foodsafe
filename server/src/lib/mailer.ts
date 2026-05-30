import nodemailer from 'nodemailer';
import { env } from './env.js';

let transporterPromise: Promise<nodemailer.Transporter> | null = null;

async function getTransporter(): Promise<nodemailer.Transporter> {
  if (!transporterPromise) {
    transporterPromise = (async () => {
      if (env.smtp.host && env.smtp.port) {
        return nodemailer.createTransport({
          host: env.smtp.host,
          port: env.smtp.port,
          secure: env.smtp.port === 465,
          auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
        });
      }
      // Dev fallback: no SMTP configured — log to console instead.
      return nodemailer.createTransport({ jsonTransport: true });
    })();
  }
  return transporterPromise;
}

export async function sendMagicLinkEmail(to: string, link: string): Promise<void> {
  const transporter = await getTransporter();
  const usingRealSmtp = Boolean(env.smtp.host && env.smtp.port);

  const info = await transporter.sendMail({
    from: env.mailFrom,
    to,
    subject: 'Your FoodSafe sign-in link',
    text: `Tap to sign in to FoodSafe:\n\n${link}\n\nThis link expires in ${env.magicLinkTtlMinutes} minutes.`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto;">
        <h1 style="color:#58cc02;">FoodSafe</h1>
        <p>Tap the button below to sign in. This link expires in ${env.magicLinkTtlMinutes} minutes.</p>
        <p style="text-align:center; margin: 32px 0;">
          <a href="${link}" style="background:#58cc02;color:#fff;padding:14px 28px;border-radius:14px;text-decoration:none;font-weight:700;">Sign in to FoodSafe</a>
        </p>
        <p style="color:#777;font-size:13px;">If you didn't request this, you can ignore this email.</p>
      </div>`,
  });

  if (!usingRealSmtp) {
    // Make the magic link easy to grab during development.
    console.log('\n==================== MAGIC LINK (dev) ====================');
    console.log(`To: ${to}`);
    console.log(link);
    console.log('=========================================================\n');
  } else {
    console.log(`Magic link email sent to ${to} (messageId: ${info.messageId})`);
  }
}
