import { fail, redirect } from '@sveltejs/kit';
import { auth } from '$lib/server/auth';
import { APIError } from 'better-auth/api';
import type { Actions } from './$types';

export const actions: Actions = {
  default: async ({ request, url }) => {
    try {
      const formData = await request.formData();
      const email = formData.get('email') as string;

      // Validate email
      if (!email) {
        return fail(400, {
          message: 'Email is required'
        });
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return fail(400, {
          message: 'Please enter a valid email address'
        });
      }

      // Use Better Auth's built-in password reset API
      await auth.api.requestPasswordReset({
        body: {
          email: email,
          redirectTo: `${url.origin}/reset-password`
        }
      });

      return {
        success: true,
        message: 'Password reset email sent! Check your inbox and spam folder.'
      };

    } catch (error) {
      console.error('Password reset error:', error);
      
      // Handle Better Auth API errors
      if (error instanceof APIError) {
        console.error('Better Auth API error:', error.message, error.status);
        return fail(error.status, {
          message: error.message || 'Failed to send password reset email.'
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
        message: 'Failed to send password reset email. Please try again later.'
      });
    }
  }
};
