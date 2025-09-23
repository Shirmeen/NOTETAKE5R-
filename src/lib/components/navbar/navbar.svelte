<script lang="ts"> 
  import { Button } from "$lib/components/ui/button/index.js"; 
  import { useSession, signOut } from "$lib/auth-client";
  import { goto } from "$app/navigation";
  
  const session = useSession();

  async function handleSignOut() {
    await signOut();
    goto('/');
  }
</script> 

<nav class="flex items-center justify-between p-4 border-b"> 
  <div class="flex items-center space-x-2"> 
    <a href="/" class="text-xl font-bold cursor-pointer hover:text-primary">NoteTaker</a>
  </div> 
  <div class="flex items-center space-x-2"> 
    {#if $session.data}
      <Button variant="ghost" onclick={handleSignOut}>Logout</Button>
    {:else}
      <Button variant="ghost" onclick={() => window.location.href = '/login'}>Login</Button> 
      <Button variant="outline" onclick={() => window.location.href = '/signup'}>Sign Up</Button>
    {/if}
  </div> 
</nav>