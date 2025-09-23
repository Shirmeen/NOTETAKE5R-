import { fail, redirect } from '@sveltejs/kit';
import { sendPasswordResetEmail } from '$lib/server/password-reset';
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

      // Send password reset email
      await sendPasswordResetEmail({
        email: email,
        resetUrl: `${url.origin}/reset-password`
      });

      return {
        success: true,
        message: 'Password reset email sent! Check your inbox and spam folder.'
      };

    } catch (error) {
      console.error('Password reset error:', error);
      
      return fail(500, {
        message: 'Failed to send password reset email. Please try again later.'
      });
    }
  }
};
