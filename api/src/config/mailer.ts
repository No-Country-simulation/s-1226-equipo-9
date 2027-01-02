import nodemailer from 'nodemailer';
import { env } from './env.js';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';

const GMAIL_API_URL =
  'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';

const EMAIL_TIMEOUT_MS = 10_000;

const mimeTransport = nodemailer.createTransport({
  streamTransport: true,
  buffer: true,
  newline: 'windows',
});

const getEmailConfig = () => {
  const { googleClientId, googleClientSecret, googleRefreshToken, emailFrom } =
    env;

  const missingVariables = Object.entries({
    GOOGLE_CLIENT_ID: googleClientId,
    GOOGLE_CLIENT_SECRET: googleClientSecret,
    GOOGLE_REFRESH_TOKEN: googleRefreshToken,
    EMAIL_FROM: emailFrom,
  })
    .filter(([, value]) => !value?.trim())
    .map(([name]) => name);

  if (missingVariables.length > 0) {
    throw new Error(
      `Email configuration is incomplete. Missing: ${missingVariables.join(', ')}`
    );
  }

  return {
    googleClientId: googleClientId!,
    googleClientSecret: googleClientSecret!,
    googleRefreshToken: googleRefreshToken!,
    emailFrom: emailFrom!,
  };
};

const getAccessToken = async (
  config: ReturnType<typeof getEmailConfig>,
  signal: AbortSignal
): Promise<string> => {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: config.googleClientId,
      client_secret: config.googleClientSecret,
      refresh_token: config.googleRefreshToken,
      grant_type: 'refresh_token',
    }),
    signal,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);

    console.error('Google OAuth failed:', {
      status: response.status,
      error: data?.error,
    });

    throw new Error('Unable to obtain Gmail access token');
  }

  const data = (await response.json()) as {
    access_token?: unknown;
  };

  if (typeof data.access_token !== 'string') {
    throw new Error('Invalid Google OAuth response');
  }

  return data.access_token;
};

export const sendPasswordResetEmail = async (
  to: string,
  resetUrl: string
): Promise<void> => {
  const config = getEmailConfig();

  const signal = AbortSignal.timeout(EMAIL_TIMEOUT_MS);

  try {
    const accessToken = await getAccessToken(config, signal);

    const message = await mimeTransport.sendMail({
      from: config.emailFrom,
      to,
      subject: 'Recuperación de contraseña - Pet Health Tracker',
      text: [
        'Recibimos una solicitud para restablecer tu contraseña.',
        `Ingresá al siguiente enlace: ${resetUrl}`,
        'El enlace vence en 30 minutos.',
        'Si no solicitaste este cambio, podés ignorar este correo.',
      ].join('\n\n'),
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Recuperación de contraseña</h2>
          <p>Recibimos una solicitud para restablecer tu contraseña.</p>
          <p>
            <a href="${resetUrl}">Restablecer contraseña</a>
          </p>
          <p>Este enlace vence en 30 minutos.</p>
          <p>Si no solicitaste este cambio, podés ignorar este correo.</p>
        </div>
      `,
    });

    if (!Buffer.isBuffer(message.message)) {
      throw new Error('Unable to generate email message');
    }

    const response = await fetch(GMAIL_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        raw: message.message.toString('base64url'),
      }),
      signal,
    });

    if (!response.ok) {
      console.error(`Gmail API failed: HTTP ${response.status}`);
      throw new Error('Unable to send password reset email');
    }
  } catch (error) {
    console.error(
      'Password reset email delivery failed:',
      error instanceof Error ? error.name : 'UnknownError'
    );

    throw error;
  }
};
