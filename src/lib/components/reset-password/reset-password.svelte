<script lang="ts">
  import { Button } from "$lib/components/ui/button/index.js";
  import * as Card from "$lib/components/ui/card/index.js";
  import { Input } from "$lib/components/ui/input/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
  import Navbar from "$lib/components/navbar/navbar.svelte";
  import { enhance } from '$app/forms';
  import { goto } from "$app/navigation";
  
  let { id, token } = $props<{ id: string; token: string }>();
  let newPassword = $state("");
  let confirmPassword = $state("");
  let isLoading = $state(false);
  let message = $state("");
  let isSuccess = $state(false);
</script>

<Navbar />

<div class="min-h-screen flex items-center justify-center bg-background p-4">
  <Card.Root class="mx-auto w-full max-w-sm shadow-lg border">
    <Card.Header class="text-center">
      <Card.Title class="text-3xl font-bold">Reset Password</Card.Title>
      <Card.Description>Enter your new password</Card.Description>
    </Card.Header>
    <Card.Content>
      <form method="POST" use:enhance={() => {
        isLoading = true;
        message = "";
        return async ({ result }) => {
          isLoading = false;
          if (result.type === 'success') {
            const data = result.data as { message?: string; success?: boolean };
            message = data?.message || "Password reset successfully! Redirecting to login...";
            isSuccess = true;
            setTimeout(() => {
              goto('/login');
            }, 2000);
          } else if (result.type === 'failure') {
            const data = result.data as { message?: string };
            message = data?.message || "An error occurred. Please try again.";
            isSuccess = false;
          }
        };
      }}>
        <div class="grid gap-4">
          <!-- Hidden token field -->
          <input type="hidden" name="token" value={token} />
          
          <div class="grid gap-2">
            <Label for="new-password-{id}">New Password</Label>
            <Input 
              id="new-password-{id}" 
              name="newPassword"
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
              name="confirmPassword"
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
            type="submit" 
            class="w-full" 
            disabled={isLoading}
          >
            {isLoading ? "Resetting..." : "Reset Password"}
          </Button>
        </div>
      </form>
      <div class="mt-6 text-center text-sm">
        Remember your password?
        <a href="/login" class="underline text-primary hover:text-primary-foreground"> Sign in </a>
      </div>
    </Card.Content>
  </Card.Root>
</div>
