<script lang="ts">
  import Navbar from "$lib/components/navbar/navbar.svelte";
  import { Button } from "$lib/components/ui/button/index.js";
  import * as Card from "$lib/components/ui/card/index.js";
  import { Input } from "$lib/components/ui/input/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
  import { useSession } from "$lib/auth-client";
  import { goto } from "$app/navigation";

  // Get user session data
  const session = useSession();

  // Form state
  let name = $state("");
  let email = $state("");
  let currentPassword = $state("");
  let newPassword = $state("");
  let confirmPassword = $state("");
  let isLoading = $state(false);
  let errorMessage = $state("");
  let successMessage = $state("");

  // Initialize form with current user data
  $effect(() => {
    if ($session.data?.user) {
      name = $session.data.user.name || "";
      email = $session.data.user.email || "";
    }
  });

  async function handleUpdateProfile(event: SubmitEvent) {
    event.preventDefault();
    
    if (!name || !email) {
      errorMessage = "Please fill in all fields";
      return;
    }

    isLoading = true;
    errorMessage = "";
    successMessage = "";

    try {
      // TODO: Implement profile update API call
      console.log("Updating profile:", { name, email });
      successMessage = "Profile updated successfully!";
    } catch (error) {
      console.error("Profile update error:", error);
      errorMessage = "Failed to update profile. Please try again.";
    } finally {
      isLoading = false;
    }
  }

  async function handleChangePassword(event: SubmitEvent) {
    event.preventDefault();
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      errorMessage = "Please fill in all password fields";
      return;
    }

    if (newPassword !== confirmPassword) {
      errorMessage = "New passwords do not match";
      return;
    }

    if (newPassword.length < 8) {
      errorMessage = "New password must be at least 8 characters";
      return;
    }

    isLoading = true;
    errorMessage = "";
    successMessage = "";

    try {
      // TODO: Implement password change API call
      console.log("Changing password");
      successMessage = "Password changed successfully!";
      currentPassword = "";
      newPassword = "";
      confirmPassword = "";
    } catch (error) {
      console.error("Password change error:", error);
      errorMessage = "Failed to change password. Please try again.";
    } finally {
      isLoading = false;
    }
  }
</script>

<Navbar />

<div class="min-h-screen bg-gray-50 py-8">
  <div class="max-w-4xl mx-auto px-4">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Account Settings</h1>
      <p class="text-gray-600 mt-2">Manage your account information and preferences</p>
    </div>

    <div class="grid gap-8">
      <!-- Profile Information -->
      <Card.Root class="shadow-sm">
        <Card.Header>
          <Card.Title>Profile Information</Card.Title>
          <Card.Description>
            Update your personal information and contact details
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <form onsubmit={handleUpdateProfile}>
            <div class="grid gap-4">
              {#if successMessage}
                <div class="text-sm text-green-600 bg-green-50 p-3 rounded border border-green-200">
                  {successMessage}
                </div>
              {/if}
              
              {#if errorMessage}
                <div class="text-sm text-red-600 bg-red-50 p-3 rounded border border-red-200">
                  {errorMessage}
                </div>
              {/if}

              <div class="grid gap-2">
                <Label for="name">Full Name</Label>
                <Input 
                  id="name" 
                  type="text" 
                  bind:value={name}
                  placeholder="Enter your full name"
                  disabled={isLoading}
                  required 
                />
              </div>
              
              <div class="grid gap-2">
                <Label for="email">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  bind:value={email}
                  placeholder="Enter your email"
                  disabled={isLoading}
                  required 
                />
              </div>

              <Button type="submit" disabled={isLoading}>
                {#snippet children()}
                  {#if isLoading}
                    <span class="animate-spin mr-2">⏳</span>
                  {/if}
                  Update Profile
                {/snippet}
              </Button>
            </div>
          </form>
        </Card.Content>
      </Card.Root>

      <!-- Change Password -->
      <Card.Root class="shadow-sm">
        <Card.Header>
          <Card.Title>Change Password</Card.Title>
          <Card.Description>
            Update your password to keep your account secure
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <form onsubmit={handleChangePassword}>
            <div class="grid gap-4">
              <div class="grid gap-2">
                <Label for="current-password">Current Password</Label>
                <Input 
                  id="current-password" 
                  type="password" 
                  bind:value={currentPassword}
                  placeholder="Enter current password"
                  disabled={isLoading}
                  required 
                />
              </div>
              
              <div class="grid gap-2">
                <Label for="new-password">New Password</Label>
                <Input 
                  id="new-password" 
                  type="password" 
                  bind:value={newPassword}
                  placeholder="Enter new password"
                  disabled={isLoading}
                  required 
                />
              </div>
              
              <div class="grid gap-2">
                <Label for="confirm-password">Confirm New Password</Label>
                <Input 
                  id="confirm-password" 
                  type="password" 
                  bind:value={confirmPassword}
                  placeholder="Confirm new password"
                  disabled={isLoading}
                  required 
                />
              </div>

              <Button type="submit" disabled={isLoading}>
                {#snippet children()}
                  {#if isLoading}
                    <span class="animate-spin mr-2">⏳</span>
                  {/if}
                  Change Password
                {/snippet}
              </Button>
            </div>
          </form>
        </Card.Content>
      </Card.Root>

      <!-- Account Actions -->
      <Card.Root class="shadow-sm">
        <Card.Header>
          <Card.Title>Account Actions</Card.Title>
          <Card.Description>
            Manage your account and data
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <div class="space-y-4">
            <div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h3 class="font-medium text-gray-900">Delete Account</h3>
                <p class="text-sm text-gray-600">Permanently delete your account and all data</p>
              </div>
              <Button variant="destructive" size="sm">
                Delete Account
              </Button>
            </div>
          </div>
        </Card.Content>
      </Card.Root>
    </div>
  </div>
</div>
