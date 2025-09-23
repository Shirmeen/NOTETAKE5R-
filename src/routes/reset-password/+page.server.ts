import { fail, redirect } from '@sveltejs/kit';
import { verifyPasswordResetToken, deletePasswordResetToken, getUserEmailFromToken } from '$lib/server/password-reset';
import { db } from '$lib/server/db';
import { account, user } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import crypto from 'crypto';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  const token = url.searchParams.get('token');
  
  if (!token) {
    throw redirect(302, '/forgot-password?error=invalid-token');
  }

  // Verify the token is valid
  const isValidToken = await verifyPasswordResetToken(token);
  
  if (!isValidToken) {
    throw redirect(302, '/forgot-password?error=invalid-token');
  }

  return {
    token
  };
};

export const actions: Actions = {
  default: async ({ request }) => {
    try {
      const formData = await request.formData();
      const newPassword = formData.get('newPassword') as string;
      const confirmPassword = formData.get('confirmPassword') as string;
      const token = formData.get('token') as string;

      // Basic validation
      if (!newPassword || !confirmPassword) {
        return fail(400, { message: 'All fields are required.' });
      }

      if (newPassword.length < 8) {
        return fail(400, { message: 'Password must be at least 8 characters.' });
      }

      if (newPassword !== confirmPassword) {
        return fail(400, { message: 'Passwords do not match.' });
      }

      if (!token) {
        return fail(400, { message: 'Invalid reset token.' });
      }

      // Verify token is still valid
      const isValidToken = await verifyPasswordResetToken(token);
      if (!isValidToken) {
        return fail(400, { message: 'Reset token has expired or is invalid.' });
      }

      // Get the user email from the token
      const userEmail = await getUserEmailFromToken(token);
      if (!userEmail) {
        return fail(400, { message: 'Invalid reset token.' });
      }

      // Find the user by email
      const userRecord = await db
        .select()
        .from(user)
        .where(eq(user.email, userEmail))
        .limit(1);

      if (userRecord.length === 0) {
        return fail(400, { message: 'User not found.' });
      }

      console.log('Found user:', userRecord[0].id, userRecord[0].email);

      // Check if account exists
      const accountRecord = await db
        .select()
        .from(account)
        .where(
          and(
            eq(account.userId, userRecord[0].id),
            eq(account.providerId, 'credential')
          )
        )
        .limit(1);

      console.log('Found account record:', accountRecord.length > 0 ? 'Yes' : 'No');
      if (accountRecord.length > 0) {
        console.log('Account ID:', accountRecord[0].id);
      }

      // Use Better Auth's default scrypt hashing
      // Better Auth uses scrypt with specific parameters
      try {
        const { scrypt } = await import('crypto');
        const { promisify } = await import('util');
        const scryptAsync = promisify(scrypt);
        
        // Generate a salt (16 bytes)
        const salt = crypto.randomBytes(16);
        
        // Hash the password using scrypt with Better Auth's parameters
        // Better Auth uses: scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 })
        const hashedPassword = await scryptAsync(newPassword, salt, 64, { N: 16384, r: 8, p: 1 }) as Buffer;
        
        // Format: salt:hash (hex encoded)
        const hashedPasswordString = `${salt.toString('hex')}:${hashedPassword.toString('hex')}`;

        console.log('Updating password for user:', userRecord[0].id);
        console.log('Using scrypt hash format');
        
        const updateResult = await db
          .update(account)
          .set({
            password: hashedPasswordString,
            updatedAt: new Date()
          })
          .where(
            and(
              eq(account.userId, userRecord[0].id),
              eq(account.providerId, 'credential')
            )
          );

        console.log('Password update result:', updateResult);
      } catch (hashError) {
        console.error('Password hashing error:', hashError);
        return fail(500, { message: 'Failed to hash password' });
      }

      // Delete the used token
      await deletePasswordResetToken(token);

      return {
        success: true,
        message: 'Password reset successfully! You can now log in with your new password.'
      };

    } catch (error) {
      console.error('Password reset error:', error);
      return fail(500, { message: 'An error occurred during password reset' });
    }
  }
};
