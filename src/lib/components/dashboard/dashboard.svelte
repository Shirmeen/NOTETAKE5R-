<script lang="ts">
  import Navbar from "$lib/components/navbar/navbar.svelte";
  import { Button } from "$lib/components/ui/button/index.js";
  import { useSession } from "$lib/auth-client";
  
  type EventItem = {
    id: string;
    summary: string;
    description?: string;
    startDateTime?: string;
    endDateTime?: string;
    meetUrl?: string;
    attendees: Array<{ email?: string; responseStatus?: string; displayName?: string }>;
  };
  
  let events: EventItem[] = $state([]);
  let loadingEvents = $state(false);
  let eventsError = $state("");
  
  // Get user session data
  const session = useSession();
  
  // Dropdown state
  let showUserDropdown = $state(false);

  async function loadEvents() {
    loadingEvents = true;
    eventsError = "";
    try {
      const res = await fetch("/api/calendar/events?maxResults=5", { credentials: "include" });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      events = data.events || [];
    } catch (e) {
      eventsError = "Failed to load calendar events";
    } finally {
      loadingEvents = false;
    }
  }

  $effect(() => {
    void loadEvents();
  });

  // Handle logout
  async function handleLogout() {
    const { signOut } = await import("$lib/auth-client");
    await signOut();
    window.location.href = "/";
  }
</script>

<Navbar />


<div class="flex h-screen bg-gray-50">
  <!-- Left Sidebar -->
  <div class="w-64 bg-gray-100 flex flex-col">
    <!-- Brand/User Info -->
    <div class="p-4 border-b">
      <div class="flex items-center space-x-3 mb-4">
        <div class="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
          <span class="text-white font-bold text-sm">NT</span>
        </div>
        <div class="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
          🔔
        </div>
      </div>
      
      <div class="flex items-center space-x-2 mb-3 relative">
        <div class="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
          <span class="text-white font-bold text-sm">
            {$session.data?.user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </span>
        </div>
        <div class="flex-1">
          <div class="font-semibold text-sm">
            {$session.data?.user?.name || 'User'}
          </div>
          <div class="text-xs text-gray-600">
            {$session.data?.user?.email || 'user@example.com'}
          </div>
        </div>
        <button 
          class="text-gray-400 hover:text-gray-600 transition-colors"
          onclick={() => showUserDropdown = !showUserDropdown}
        >
          {showUserDropdown ? '▲' : '▼'}
        </button>
        
        <!-- Dropdown Menu -->
        {#if showUserDropdown}
          <div class="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
            <div class="py-1">
              <button 
                class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                onclick={() => {
                  showUserDropdown = false;
                  window.location.href = "/account-settings";
                }}
              >
                <span>⚙️</span>
                <span>Account Settings</span>
              </button>
              <button 
                class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                onclick={handleLogout}
              >
                <span>🚪</span>
                <span>Logout</span>
              </button>
            </div>
          </div>
        {/if}
      </div>
      
      <Button size="sm" variant="outline" class="w-full">
        <span class="mr-2">👤</span>
        Invite Teammates
      </Button>
    </div>

    <!-- Navigation -->
    <div class="p-4 space-y-2">
      <button 
        class="flex items-center space-x-2 text-sm hover:bg-gray-200 p-2 rounded cursor-pointer w-full text-left"
        onclick={() => window.location.href = "/dashboard"}
      >
        <span>🏠</span>
        <span>Home</span>
      </button>
      <button 
        class="flex items-center space-x-2 text-sm hover:bg-gray-200 p-2 rounded cursor-pointer w-full text-left"
        onclick={() => window.location.href = "/chatbot"}
      >
        <div class="w-4 h-4 bg-blue-600 rounded flex items-center justify-center">
          <span class="text-white text-xs font-bold">N</span>
        </div>
        <span>Notetaker AI Chat</span>
      </button>
      <div class="flex items-center space-x-2 text-sm hover:bg-gray-200 p-2 rounded cursor-pointer">
        <span>⊞</span>
        <span>Apps & Integrations</span>
      </div>
    </div>

    <!-- Channels -->
    <div class="px-4 py-2">
      <div class="flex items-center justify-between text-xs font-semibold text-gray-600 mb-2">
        <span>CHANNELS</span>
        <span>▼</span>
      </div>
      <div class="text-sm hover:bg-gray-200 p-2 rounded cursor-pointer">
        # General
      </div>
    </div>

    <!-- Direct Messages -->
    <div class="px-4 py-2">
      <div class="flex items-center justify-between text-xs font-semibold text-gray-600 mb-2">
        <span>DIRECT MESSAGES</span>
        <span>▼</span>
      </div>
    </div>

    <!-- Plan Details -->
    <div class="mt-auto p-4 border-t">
      <div class="text-xs text-gray-600 mb-2">Basic</div>
      <div class="text-xs text-gray-500 mb-3">0 of 300 monthly mins used</div>
      <Button size="sm" class="w-full bg-blue-600 hover:bg-blue-700 text-white">
        Get Notetaker Pro
      </Button>
    </div>
  </div>

  <!-- Main Content Area -->
  <div class="flex-1 bg-white flex flex-col">
    <!-- Header/Actions -->
    <div class="border-b p-4 flex items-center justify-between">
      <div class="flex-1 max-w-md">
        <div class="relative">
          <input 
            type="text" 
            placeholder="Ask or search" 
            class="w-full pl-10 pr-20 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span class="absolute left-3 top-2.5 text-gray-400">🔍</span>
          <span class="absolute right-3 top-2.5 text-xs text-gray-400">CtrlK</span>
        </div>
      </div>
      
    </div>

    <!-- Meeting Information / Upcoming Events -->
    <div class="p-6">
      <h1 class="text-2xl font-bold mb-4">Upcoming Google Calendar events</h1>

      {#if loadingEvents}
        <div class="text-sm text-gray-600">Loading events…</div>
      {:else if eventsError}
        <div class="text-sm text-red-600">{eventsError}</div>
      {:else if events.length === 0}
        <div class="text-sm text-gray-600">No upcoming events</div>
      {:else}
        <div class="space-y-4">
          {#each events as ev}
            <div class="border rounded-lg p-4">
              <div class="flex items-center justify-between">
                <div class="font-semibold">{ev.summary}</div>
                {#if ev.meetUrl}
                  <a href={ev.meetUrl} target="_blank" class="text-blue-600 hover:underline">Join</a>
                {/if}
              </div>
              <div class="text-sm text-gray-600 mt-1">
                {ev.startDateTime} – {ev.endDateTime}
              </div>
              {#if ev.attendees?.length}
                <div class="text-sm text-gray-700 mt-2">
                  <span class="font-medium">Participants:</span>
                  {ev.attendees.map(a => a.email || a.displayName).filter(Boolean).join(", ")}
                </div>
              {/if}
              {#if ev.description}
                <div class="text-sm text-gray-700 mt-2 line-clamp-3">{ev.description}</div>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
    </div>

    <!-- Bottom Right Logo -->
    <div class="absolute bottom-6 right-6">
      <div class="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
        <span class="text-white font-bold text-sm">N</span>
      </div>
    </div>
  </div>
</div>
