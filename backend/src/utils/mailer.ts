import nodemailer from 'nodemailer';

export function isMailerConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY || (process.env.SMTP_USER && process.env.SMTP_PASS));
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || 'onboarding@resend.dev';
  const fromName = process.env.SMTP_FROM_NAME || 'Venuza';

  const text = [
    'Hello,',
    '',
    'We received a request to reset your Venuza account password.',
    '',
    `Reset your password here: ${resetUrl}`,
    '',
    'This link will expire in 15 minutes. If you did not request this change, you can safely ignore this email.',
    '',
    'Your account security matters to us.',
    '— Team Venuza',
  ].join('\n');

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; background: #08090D; color: #F5F5F5; padding: 32px; border-radius: 16px; max-width: 560px; margin: 0 auto;">
      <div style="font-size: 20px; font-weight: 700; letter-spacing: 0.14em; color: #748BFF; margin-bottom: 20px;">
        VENUZA
      </div>
      <h2 style="color: #F5F5F5; margin: 0 0 12px 0; font-size: 22px;">Reset Your Venuza Account Password</h2>
      <p style="color: #9295A1; line-height: 1.6; margin: 0 0 20px 0;">
        Hello,<br/><br/>
        We received a request to reset your Venuza account password. Click the button below to create a new password.
      </p>
      <p style="margin: 24px 0;">
        <a href="${resetUrl}" style="display: inline-block; background: #B5F36D; color: #08090D; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 700;">
          Reset Password
        </a>
      </p>
      <p style="color: #9295A1; font-size: 12px; line-height: 1.6;">
        If the button doesn't work, copy and paste this link into your browser:<br/>
        <a href="${resetUrl}" style="color: #A78BFA; word-break: break-all;">${resetUrl}</a>
      </p>
      <p style="color: #9295A1; font-size: 12px; line-height: 1.6; margin-top: 20px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 16px;">
        This link will expire in 15 minutes. If you did not request this change, you can safely ignore this email.<br/>
        Your account security matters to us.<br/>
        — Team Venuza
      </p>
    </div>
  `;

  const subject = 'Reset Your Venuza Account Password';
  const from = `"${fromName}" <${fromEmail}>`;

  if (process.env.RESEND_API_KEY) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        text,
        html,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Resend API error (${response.status}): ${errorBody}`);
    }
    return;
  }

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER!;
  const pass = process.env.SMTP_PASS!;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
}
