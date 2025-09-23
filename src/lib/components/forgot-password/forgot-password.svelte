<script lang="ts">
  import { Button } from "$lib/components/ui/button/index.js";
  import * as Card from "$lib/components/ui/card/index.js";
  import { Input } from "$lib/components/ui/input/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
  import Navbar from "$lib/components/navbar/navbar.svelte";
  import { enhance } from '$app/forms';
  
  let { id } = $props<{ id: string }>();
  let email = $state("");
  let isLoading = $state(false);
  let message = $state("");
  let isSuccess = $state(false);
</script>

<Navbar />

<div class="min-h-screen flex items-center justify-center bg-background p-4">
  <Card.Root class="mx-auto w-full max-w-sm shadow-lg border">
    <Card.Header class="text-center">
      <Card.Title class="text-3xl font-bold">Forgot Password</Card.Title>
      <Card.Description>Enter your email to receive a password reset link</Card.Description>
    </Card.Header>
    <Card.Content>
      <form method="POST" use:enhance={() => {
        isLoading = true;
        message = "";
        return async ({ result }) => {
          isLoading = false;
          if (result.type === 'success') {
            const data = result.data as { message?: string; success?: boolean };
            message = data?.message || "Password reset email sent! Check your inbox and spam folder.";
            isSuccess = true;
          } else if (result.type === 'failure') {
            const data = result.data as { message?: string };
            message = data?.message || "An error occurred. Please try again.";
            isSuccess = false;
          }
        };
      }}>
        <div class="grid gap-4">
          <div class="grid gap-2">
            <Label for="email-{id}">Email</Label>
            <Input 
              id="email-{id}" 
              name="email"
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
            type="submit" 
            class="w-full" 
            disabled={isLoading}
          >
            {isLoading ? "Sending..." : "Send Reset Link"}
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
