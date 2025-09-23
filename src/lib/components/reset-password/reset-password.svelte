<script lang="ts">
  import { Button } from "$lib/components/ui/button/index.js";
  import * as Card from "$lib/components/ui/card/index.js";
  import { Input } from "$lib/components/ui/input/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
  import Navbar from "$lib/components/navbar/navbar.svelte";
  import { goto } from "$app/navigation";
  
  const id = $props.id();
  let newPassword = $state("");
  let confirmPassword = $state("");
  let isLoading = $state(false);
  let message = $state("");
  let isSuccess = $state(false);

  async function handleResetPassword() {
    if (!newPassword || !confirmPassword) {
      message = "Please fill in all fields";
      return;
    }

    if (newPassword !== confirmPassword) {
      message = "Passwords do not match";
      return;
    }

    if (newPassword.length < 8) {
      message = "Password must be at least 8 characters long";
      return;
    }

    isLoading = true;
    message = "";

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      message = "Password reset successfully! Redirecting to login...";
      isSuccess = true;
      setTimeout(() => {
        goto('/login');
      }, 2000);
    } catch (error) {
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
      <Card.Title class="text-3xl font-bold">Reset Password</Card.Title>
      <Card.Description>Enter your new password</Card.Description>
    </Card.Header>
    <Card.Content>
      <div class="grid gap-4">
        <div class="grid gap-2">
          <Label for="new-password-{id}">New Password</Label>
          <Input 
            id="new-password-{id}" 
            type="password" 
            bind:value={newPassword}
            required 
            disabled={isLoading}
            placeholder="Enter new password"
          />
        </div>
        <div class="grid gap-2">
          <Label for="confirm-new-password-{id}">Confirm New Password</Label>
          <Input 
            id="confirm-new-password-{id}" 
            type="password" 
            bind:value={confirmPassword}
            required 
            disabled={isLoading}
            placeholder="Confirm new password"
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
          onclick={handleResetPassword}
          disabled={isLoading}
        >
          {isLoading ? "Resetting..." : "Reset Password"}
        </Button>
      </div>
      <div class="mt-6 text-center text-sm">
        Remember your password?
        <a href="/login" class="underline text-primary hover:text-primary-foreground"> Sign in </a>
      </div>
    </Card.Content>
  </Card.Root>
</div>
