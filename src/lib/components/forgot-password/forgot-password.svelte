<script lang="ts">
  import { Button } from "$lib/components/ui/button/index.js";
  import * as Card from "$lib/components/ui/card/index.js";
  import { Input } from "$lib/components/ui/input/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
  import Navbar from "$lib/components/navbar/navbar.svelte";
  
  const id = $props.id();
  let email = $state("");
  let isLoading = $state(false);
  let message = $state("");
  let isSuccess = $state(false);

  async function handleForgotPassword() {
    if (!email) {
      message = "Please enter your email address";
      return;
    }

    isLoading = true;
    message = "";

    try {
      const formData = new FormData();
      formData.append('email', email);

      const response = await fetch('/forgot-password', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (response.ok && result.success) {
        message = result.message || "Password reset email sent! Check your inbox and spam folder.";
        isSuccess = true;
      } else {
        message = result.message || "An error occurred. Please try again.";
        isSuccess = false;
      }
    } catch (error) {
      console.error('Password reset error:', error);
      message = "An error occurred. Please try again.";
      isSuccess = false;
    } finally {
      isLoading = false;
    }
  }
</script>

<Navbar />

<div class="min-h-screen flex items-center justify-center bg-background p-4">
  <Card.Root class="mx-auto w-full max-w-sm shadow-lg border">
    <Card.Header class="text-center">
      <Card.Title class="text-3xl font-bold">Forgot Password</Card.Title>
      <Card.Description>Enter your email to receive a password reset link</Card.Description>
    </Card.Header>
    <Card.Content>
      <div class="grid gap-4">
        <div class="grid gap-2">
          <Label for="email-{id}">Email</Label>
          <Input 
            id="email-{id}" 
            type="email" 
            placeholder="you@example.com" 
            bind:value={email}
            required 
            disabled={isLoading}
          />
        </div>
        
        {#if message}
          <div class="text-sm {isSuccess ? 'text-green-600' : 'text-red-600'}">
            {message}
          </div>
        {/if}
        
        <Button 
          type="button" 
          class="w-full" 
          onclick={handleForgotPassword}
          disabled={isLoading}
        >
          {isLoading ? "Sending..." : "Send Reset Link"}
        </Button>
      </div>
      <div class="mt-6 text-center text-sm">
        Remember your password?
        <a href="/login" class="underline text-primary hover:text-primary-foreground"> Sign in </a>
      </div>
    </Card.Content>
  </Card.Root>
</div>
