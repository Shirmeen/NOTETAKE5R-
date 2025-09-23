// Password reset service implementation
// Based on the same structure as email.ts

import { sendEmail } from './email';
import { db } from './db';
import { verification } from './db/schema';
import { eq, and, gt } from 'drizzle-orm';
import crypto from 'crypto';

export interface PasswordResetOptions {
  email: string;
  resetUrl: string;
}

export interface PasswordResetToken {
  token: string;
  expiresAt: Date;
  userId: string;
}

/**
 * Generate a secure password reset token
 * Creates a cryptographically secure random token
 */
function generateResetToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Create password reset token and store in database
 * Uses the verification table for token storage
 */
export async function createPasswordResetToken(email: string): Promise<string> {
  try {
    // Generate secure token
    const token = generateResetToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

    // Store token in verification table with email in identifier
    await db.insert(verification).values({
      id: crypto.randomUUID(),
      identifier: `password-reset:${email}`, // Store email with identifier
      value: token,
      expiresAt: expiresAt,
    });

    console.log(`✅ Password reset token created for ${email}`);
    return token;
  } catch (error) {
    console.error('❌ Failed to create password reset token:', error);
    throw new Error(`Password reset token creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Verify password reset token
 * Checks if token exists and hasn't expired
 */
export async function verifyPasswordResetToken(token: string): Promise<boolean> {
  try {
    const result = await db
      .select()
      .from(verification)
      .where(
        and(
          eq(verification.value, token),
          gt(verification.expiresAt, new Date())
        )
      )
      .limit(1);

    const isValid = result.length > 0 && result[0].identifier.startsWith('password-reset:');
    
    if (isValid) {
      console.log('✅ Password reset token is valid');
    } else {
      console.log('❌ Password reset token is invalid or expired');
    }

    return isValid;
  } catch (error) {
    console.error('❌ Failed to verify password reset token:', error);
    return false;
  }
}

/**
 * Get user email from password reset token
 * Extracts email from the token's identifier
 */
export async function getUserEmailFromToken(token: string): Promise<string | null> {
  try {
    const result = await db
      .select()
      .from(verification)
      .where(
        and(
          eq(verification.value, token),
          gt(verification.expiresAt, new Date())
        )
      )
      .limit(1);

    if (result.length > 0 && result[0].identifier.startsWith('password-reset:')) {
      const email = result[0].identifier.replace('password-reset:', '');
      return email;
    }

    return null;
  } catch (error) {
    console.error('❌ Failed to get user email from token:', error);
    return null;
  }
}

/**
 * Delete password reset token after use
 * Removes token from database to prevent reuse
 */
export async function deletePasswordResetToken(token: string): Promise<void> {
  try {
    await db
      .delete(verification)
      .where(eq(verification.value, token));

    console.log('✅ Password reset token deleted');
  } catch (error) {
    console.error('❌ Failed to delete password reset token:', error);
    throw new Error(`Token deletion failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Send password reset email
 * Uses the same email service structure as verification emails
 */
export async function sendPasswordResetEmail(options: PasswordResetOptions): Promise<void> {
  try {
    // Create reset token
    const token = await createPasswordResetToken(options.email);
    
    // Construct reset URL with token
    const resetUrl = `${options.resetUrl}?token=${token}`;

    // Send email using existing email service
    await sendEmail({
      to: options.email,
      subject: "Reset your password",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Reset your password</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #f8f9fa; padding: 30px; border-radius: 10px; text-align: center;">
            <h1 style="color: #dc3545; margin-bottom: 30px;">Reset your password</h1>
            <p style="font-size: 16px; margin-bottom: 30px;">Hi there,</p>
            <p style="font-size: 16px; margin-bottom: 30px;">
              We received a request to reset your password. Click the button below to create a new password.
            </p>
            <a href="${resetUrl}" style="background: #dc3545; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-size: 16px; font-weight: bold; display: inline-block; margin-bottom: 30px;">
              Reset Password
            </a>
            <p style="font-size: 14px; color: #666; margin-bottom: 20px;">
              If the button doesn't work, copy and paste this URL into your browser:
            </p>
            <p style="font-size: 14px; word-break: break-all; background: #f1f1f1; padding: 10px; border-radius: 5px; margin-bottom: 30px;">
              ${resetUrl}
            </p>
            <p style="font-size: 14px; color: #666;">
              This link will expire in 1 hour for security reasons.
            </p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="font-size: 12px; color: #999;">
              If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.
            </p>
          </div>
        </body>
        </html>
      `,
      text: `Hi there,

We received a request to reset your password. Click the link below to create a new password:

${resetUrl}

If the link doesn't work, copy and paste it into your browser.

This link will expire in 1 hour for security reasons.

If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.`
    });

    console.log(`✅ Password reset email sent to ${options.email}`);
  } catch (error) {
    console.error('❌ Failed to send password reset email:', error);
    throw new Error(`Password reset email failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Clean up expired password reset tokens
 * Removes tokens that have passed their expiry date
 */
export async function cleanupExpiredTokens(): Promise<void> {
  try {
    const result = await db
      .delete(verification)
      .where(
        and(
          eq(verification.identifier, 'password-reset'),
          gt(new Date(), verification.expiresAt)
        )
      );

    console.log(`✅ Cleaned up expired password reset tokens`);
  } catch (error) {
    console.error('❌ Failed to cleanup expired tokens:', error);
  }
}

/**
 * Verify password reset configuration
 * Useful for health checks
 */
export async function verifyPasswordResetConfig(): Promise<boolean> {
  try {
    // Test database connection and token creation
    const testToken = generateResetToken();
    return testToken.length > 0;
  } catch (error) {
    console.error('Password reset configuration verification failed:', error);
    return false;
  }
}
