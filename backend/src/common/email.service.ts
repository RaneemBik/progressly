import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {}

  async sendProjectInvite(params: {
    to: string;
    projectName: string;
    role: 'admin' | 'member';
    inviteLink: string;
  }) {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = Number(this.configService.get<string>('SMTP_PORT', '587'));
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');
    const from = this.configService.get<string>('SMTP_FROM', 'no-reply@progressly.app');

    const subject = `You are invited to join ${params.projectName} on Progressly`;
    const text = [
      `Hello,`,
      ``,
      `You have been invited to join the project "${params.projectName}" as ${params.role}.`,
      ``,
      `Accept invitation: ${params.inviteLink}`,
      ``,
      `If you do not have an account, register first using the same email, then accept the invite from that link.`,
      ``,
      `- Progressly Team`,
    ].join('\n');

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;color:#111">
        <p>Hello,</p>
        <p>You have been invited to join the project "<strong>${params.projectName}</strong>" as ${params.role}.</p>
        <p>
          <a href="${params.inviteLink}" style="background-color:#2563eb;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:600">Accept Invitation</a>
        </p>
        <p>If the button above does not work, copy and paste this link into your browser:</p>
        <p><a href="${params.inviteLink}">${params.inviteLink}</a></p>
        <p>If you do not have an account, register first using the same email, then accept the invite from that link.</p>
        <p style="margin-top:18px">- Progressly Team</p>
      </div>
    `;

    if (!host || !user || !pass) {
      this.logger.warn('SMTP is not configured. Invite email not sent.');
      this.logger.log(`Invite link for ${params.to}: ${params.inviteLink}`);
      return;
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    try {
      await transporter.sendMail({
        from,
        to: params.to,
        subject,
        text,
        html,
      });
    } catch (error) {
      this.logger.warn(`Failed to send invite email to ${params.to}. Keeping invite in DB.`);
      this.logger.error((error as Error).message);
      this.logger.log(`Invite link for ${params.to}: ${params.inviteLink}`);
    }
  }
}
