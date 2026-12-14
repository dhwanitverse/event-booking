import nodemailer from 'nodemailer';

export function isMailerConfigured(): boolean {
  return Boolean(
    process.env.BREVO_API_KEY ||
      process.env.RESEND_API_KEY ||
      (process.env.SMTP_USER && process.env.SMTP_PASS)
  );
}

interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

async function sendEmail({ to, subject, text, html }: SendEmailOptions): Promise<void> {
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || 'onboarding@resend.dev';
  const fromName = process.env.SMTP_FROM_NAME || 'Venuza';
  const from = `"${fromName}" <${fromEmail}>`;

  if (process.env.BREVO_API_KEY) {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Brevo API error (${response.status}): ${errorBody}`);
    }
    return;
  }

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

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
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
    <div style="margin: 0; padding: 32px 16px; background-color: #08090D; font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #F5F5F5;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; margin: 0 auto; background-color: #11131A; border: 1px solid rgba(255,255,255,0.1); border-radius: 18px; overflow: hidden;">
        <tr>
          <td style="height: 4px; background: linear-gradient(90deg, #748BFF 0%, #A78BFA 50%, #B5F36D 100%);"></td>
        </tr>
        <tr>
          <td style="padding: 32px 32px 24px 32px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td style="font-size: 20px; font-weight: 800; letter-spacing: 0.16em; color: #748BFF;">VENUZA</td>
                <td align="right">
                  <span style="display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(116,139,255,0.14); border: 1px solid rgba(116,139,255,0.35); color: #A5B4FC; font-size: 11px; font-weight: 600; letter-spacing: 0.04em;">
                    SECURITY
                  </span>
                </td>
              </tr>
            </table>

            <h1 style="margin: 24px 0 10px 0; font-size: 24px; line-height: 1.3; font-weight: 700; color: #F5F5F5;">
              Reset Your Password
            </h1>
            <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.65; color: #A0A4B0;">
              We received a request to reset the password for your Venuza account. Click the button below to choose a new password.
            </p>

            <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 0 24px 0;">
              <tr>
                <td style="border-radius: 12px; background-color: #B5F36D;">
                  <a href="${resetUrl}" style="display: inline-block; padding: 14px 28px; font-size: 14px; font-weight: 700; color: #08090D; text-decoration: none;">
                    Reset Password →
                  </a>
                </td>
              </tr>
            </table>

            <div style="padding: 14px 16px; background-color: #171A24; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; margin-bottom: 20px;">
              <div style="font-size: 12px; font-weight: 600; color: #F5F5F5; margin-bottom: 6px;">
                Button not working? Copy this link:
              </div>
              <a href="${resetUrl}" style="font-size: 12px; color: #8B9DFF; word-break: break-all; text-decoration: none;">
                ${resetUrl}
              </a>
            </div>

            <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #7C808D; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 18px;">
              This link expires in <strong style="color: #F5F5F5;">15 minutes</strong>. If you didn't request a password reset, you can safely ignore this email.<br/>
              — Team Venuza
            </p>
          </td>
        </tr>
      </table>
    </div>
  `;

  await sendEmail({
    to,
    subject: 'Reset Your Venuza Account Password',
    text,
    html,
  });
}

export async function sendLoginNotificationEmail(
  to: string,
  name: string,
  appUrl: string
): Promise<void> {
  const displayName = name?.trim() || 'there';
  const text = [
    `Hi ${displayName},`,
    '',
    'Thank you for logging in to Venuza! You have successfully signed in to your account.',
    '',
    'Explore upcoming concerts, conferences, sports, and theatre events, book tickets, and manage your passes anytime:',
    appUrl,
    '',
    'We appreciate having you with us.',
    '— Team Venuza',
  ].join('\n');

  const html = `
    <div style="margin: 0; padding: 32px 16px; background-color: #08090D; font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #F5F5F5;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; margin: 0 auto; background-color: #11131A; border: 1px solid rgba(255,255,255,0.1); border-radius: 18px; overflow: hidden;">
        <tr>
          <td style="height: 4px; background: linear-gradient(90deg, #748BFF 0%, #A78BFA 50%, #B5F36D 100%);"></td>
        </tr>
        <tr>
          <td style="padding: 32px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td style="font-size: 20px; font-weight: 800; letter-spacing: 0.16em; color: #748BFF;">VENUZA</td>
                <td align="right">
                  <span style="display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(181,243,109,0.14); border: 1px solid rgba(181,243,109,0.35); color: #B5F36D; font-size: 11px; font-weight: 600; letter-spacing: 0.04em;">
                    SIGNED IN
                  </span>
                </td>
              </tr>
            </table>

            <h1 style="margin: 24px 0 10px 0; font-size: 24px; line-height: 1.3; font-weight: 700; color: #F5F5F5;">
              Welcome back, ${displayName}!
            </h1>
            <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.65; color: #A0A4B0;">
              Thank you for logging in to <strong style="color: #F5F5F5;">Venuza</strong>. Your account is ready—here is what you can explore right now:
            </p>

            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 24px;">
              <tr>
                <td style="padding: 12px 16px; background-color: #171A24; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;">
                  <div style="font-size: 13px; font-weight: 700; color: #F5F5F5; margin-bottom: 2px;">🎵 Live Concerts &amp; Festivals</div>
                  <div style="font-size: 12px; color: #9295A1;">Browse curated shows, sports, theatre, and conferences near you.</div>
                </td>
              </tr>
              <tr><td style="height: 8px;"></td></tr>
              <tr>
                <td style="padding: 12px 16px; background-color: #171A24; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;">
                  <div style="font-size: 13px; font-weight: 700; color: #F5F5F5; margin-bottom: 2px;">🎟️ Instant QR Passes</div>
                  <div style="font-size: 12px; color: #9295A1;">Book seats in seconds and access your digital QR tickets anytime.</div>
                </td>
              </tr>
              <tr><td style="height: 8px;"></td></tr>
              <tr>
                <td style="padding: 12px 16px; background-color: #171A24; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;">
                  <div style="font-size: 13px; font-weight: 700; color: #F5F5F5; margin-bottom: 2px;">⚡ Fast Check-In</div>
                  <div style="font-size: 12px; color: #9295A1;">Smooth venue entry with real-time ticket verification.</div>
                </td>
              </tr>
            </table>

            <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 0 24px 0;">
              <tr>
                <td style="border-radius: 12px; background-color: #B5F36D;">
                  <a href="${appUrl}" style="display: inline-block; padding: 14px 28px; font-size: 14px; font-weight: 700; color: #08090D; text-decoration: none;">
                    Explore Live Events →
                  </a>
                </td>
              </tr>
            </table>

            <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #7C808D; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 18px;">
              We appreciate having you with us.<br/>
              — Team Venuza
            </p>
          </td>
        </tr>
      </table>
    </div>
  `;

  await sendEmail({
    to,
    subject: 'Welcome back to Venuza!',
    text,
    html,
  });
}
