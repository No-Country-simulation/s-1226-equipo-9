import nodemailer from 'nodemailer';
import { env } from './env.js';

const getEmailConfig = () => {
  const {
    smtpUser,
    googleClientId,
    googleClientSecret,
    googleRefreshToken,
    emailFrom,
  } = env;

  if (
    !smtpUser ||
    !googleClientId ||
    !googleClientSecret ||
    !googleRefreshToken ||
    !emailFrom
  ) {
    throw new Error('Email configuration is incomplete');
  }

  return {
    smtpUser,
    googleClientId,
    googleClientSecret,
    googleRefreshToken,
    emailFrom,
  };
};

export const sendPasswordResetEmail = async (
  to: string,
  resetUrl: string
): Promise<void> => {
  const config = getEmailConfig();

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      type: 'OAuth2',
      user: config.smtpUser,
      clientId: config.googleClientId,
      clientSecret: config.googleClientSecret,
      refreshToken: config.googleRefreshToken,
    },
  });

  await transporter.sendMail({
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
};
