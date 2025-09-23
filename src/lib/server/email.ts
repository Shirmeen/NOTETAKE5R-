// Email service implementation using Nodemailer
// Based on latest Context7 Nodemailer documentation

import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

// Load environment variables if not already loaded
if (!process.env.SMTP_HOST) {
  const { config } = await import('dotenv');
  config();
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}

// Create transporter instance (reuse for efficiency)
let transporter: Transporter | null = null;

/**
 * Create and configure Nodemailer transporter
 * Uses environment-specific configuration
 */
function createTransporter(): Transporter {
  if (transporter) {
    return transporter;
  }

  // Use SMTP configuration if available, otherwise fallback to Ethereal for development
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    // Use configured SMTP (Gmail in your case)
    console.log('📧 Configuring SMTP with:', {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE,
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS ? '***' : 'undefined'
    });
    
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      // Gmail-specific settings
      tls: {
        rejectUnauthorized: false
      },
      // Optional: Enable connection pooling for high-volume sending
      ...(process.env.NODE_ENV === 'production' && {
        pool: true,
        maxConnections: 5,
        maxMessages: 100,
      }),
    });
  } else {
    // Fallback to Ethereal Email for testing (creates test accounts automatically)
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: process.env.ETHEREAL_USER || 'ethereal.user@ethereal.email',
        pass: process.env.ETHEREAL_PASS || 'ethereal.pass',
      },
    });
  }

  return transporter;
}

/**
 * Send email using Nodemailer
 * Automatically creates transporter if needed
 */
export async function sendEmail(options: SendEmailOptions): Promise<void> {
  try {
    const transporter = createTransporter();
    
    // Verify SMTP configuration (optional, but recommended)
    try {
      await transporter.verify();
      console.log('✅ SMTP server is ready to send emails');
    } catch (verificationError) {
      console.error('❌ SMTP verification failed:', verificationError);
      throw new Error('Email service configuration error');
    }

    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@localhost',
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log(`✅ Email sent successfully to ${options.to}`);
    console.log(`📧 Message ID: ${info.messageId}`);
    
    // Show preview URL for Ethereal emails
    if (process.env.SMTP_HOST === 'smtp.ethereal.email') {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log(`📧 Preview URL: ${previewUrl}`);
      }
    }

  } catch (error) {
    console.error('❌ Failed to send email:', error);
    throw new Error(`Email sending failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Verify email configuration
 * Useful for health checks
 */
export async function verifyEmailConfig(): Promise<boolean> {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    return true;
  } catch (error) {
    console.error('Email configuration verification failed:', error);
    return false;
  }
}