import nodemailer from 'nodemailer';
import { env } from '../config/env';

export interface SendPasswordResetEmailParams {
  to: string;
  nome: string;
  resetUrl: string;
}

export class EmailService {
  private getTransporter() {
    if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
      return null;
    }

    return nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }

  async sendPasswordResetEmail({ to, nome, resetUrl }: SendPasswordResetEmailParams): Promise<void> {
    const transporter = this.getTransporter();

    const subject = 'HubLocal - Redefinição de senha';
    const text = [
      `Olá, ${nome}!`,
      '',
      'Recebemos uma solicitação para redefinir a senha da sua conta no HubLocal.',
      `Acesse o link abaixo para criar uma nova senha (válido por 1 hora):`,
      resetUrl,
      '',
      'Se você não solicitou esta alteração, ignore este e-mail.',
    ].join('\n');

    const html = `
      <div style="font-family: Arial, sans-serif; color: #222; max-width: 560px; margin: 0 auto;">
        <h2>Redefinição de senha - HubLocal</h2>
        <p>Olá, <strong>${nome}</strong>!</p>
        <p>Recebemos uma solicitação para redefinir a senha da sua conta no HubLocal.</p>
        <p>Clique no botão abaixo para definir uma nova senha (link válido por 1 hora):</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background-color: #1b4332; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Redefinir minha senha
          </a>
        </p>
        <p style="font-size: 13px; color: #555;">Se o botão não funcionar, copie e cole este link no navegador:<br />${resetUrl}</p>
        <p style="font-size: 12px; color: #777;">Se você não solicitou esta alteração, ignore este e-mail.</p>
      </div>
    `;

    if (!transporter) {
      if (process.env.NODE_ENV !== 'test') {
        console.warn('[EmailService] SMTP não configurado (SMTP_HOST/SMTP_USER/SMTP_PASS). E-mail de redefinição não enviado externamente.');
        console.info(`[EmailService] Destinatário: ${to} | Link de redefinição: ${resetUrl}`);
      }
      return;
    }

    await transporter.sendMail({
      from: env.SMTP_FROM,
      to,
      subject,
      text,
      html,
    });
  }
}
