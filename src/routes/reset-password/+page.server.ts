import { fail, redirect } from '@sveltejs/kit';
import { auth } from '$lib/server/auth';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  const token = url.searchParams.get('token');
  const error = url.searchParams.get('error');
  
  if (!token) {
    throw redirect(302, '/forgot-password?error=invalid-token');
  }

  if (error === 'INVALID_TOKEN') {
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

      // Use Better Auth's built-in password reset API
      await auth.api.resetPassword({
        body: {
          newPassword: newPassword,
          token: token
        }
      });

      return {
        success: true,
        message: 'Password reset successfully! You can now log in with your new password.'
      };

    } catch (error) {
      console.error('Password reset error:', error);
      
      // Handle Better Auth API errors
      if (error instanceof APIError) {
        console.error('Better Auth API error:', error.message, error.status);
        return fail(Number(error.status), {
          message: error.message || 'Failed to reset password.'
        });
      }
      
      // Handle other errors
      if (error && typeof error === 'object' && 'message' in error) {
        console.error('Error details:', error.message);
        return fail(500, {
          message: error.message as string
        });
      }
      
      return fail(500, { 
        message: 'An error occurred during password reset. The token may be invalid or expired.' 
      });
    }
  }
};
