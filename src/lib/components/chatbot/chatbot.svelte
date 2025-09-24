<script lang="ts">
  import Navbar from "$lib/components/navbar/navbar.svelte";
  import { Button } from "$lib/components/ui/button/index.js";
  import { Input } from "$lib/components/ui/input/index.js";
  import { useSession } from "$lib/auth-client";

  // Get user session data
  const session = useSession();

  // Chat state
  let messages = $state([
    {
      id: 1,
      type: "bot",
      content: "Hello! I'm your Notetaker AI assistant. How can I help you today?",
      timestamp: new Date()
    }
  ]);
  let currentMessage = $state("");
  let isLoading = $state(false);

  async function sendMessage() {
    if (!currentMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: currentMessage.trim(),
      timestamp: new Date()
    };

    messages = [...messages, userMessage];
    const messageToSend = currentMessage.trim();
    currentMessage = "";
    isLoading = true;

    // Simulate AI response (replace with actual API call)
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + 1,
        type: "bot",
        content: `I received your message: "${messageToSend}". This is a placeholder response. In a real implementation, this would connect to an AI service.`,
        timestamp: new Date()
      };
      messages = [...messages, botResponse];
      isLoading = false;
    }, 1000);
  }

  function handleKeyPress(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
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
      <button class="flex items-center space-x-2 text-sm bg-blue-100 text-blue-700 p-2 rounded cursor-pointer w-full text-left">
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

  <!-- Main Chat Area -->
  <div class="flex-1 bg-white flex flex-col">
    <!-- Chat Header -->
    <div class="border-b p-4 flex items-center justify-between">
      <div class="flex items-center space-x-3">
        <div class="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
          <span class="text-white font-bold text-sm">N</span>
        </div>
        <div>
          <h1 class="text-lg font-semibold">Notetaker AI Chat</h1>
          <p class="text-sm text-gray-600">AI-powered assistant for your notes</p>
        </div>
      </div>
    </div>

    <!-- Messages Area -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4">
      {#each messages as message}
        <div class="flex {message.type === 'user' ? 'justify-end' : 'justify-start'}">
          <div class="max-w-xs lg:max-w-md px-4 py-2 rounded-lg {
            message.type === 'user' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-100 text-gray-900'
          }">
            <p class="text-sm">{message.content}</p>
            <p class="text-xs opacity-70 mt-1">
              {message.timestamp.toLocaleTimeString()}
            </p>
          </div>
        </div>
      {/each}
      
      {#if isLoading}
        <div class="flex justify-start">
          <div class="max-w-xs lg:max-w-md px-4 py-2 rounded-lg bg-gray-100 text-gray-900">
            <div class="flex items-center space-x-2">
              <div class="animate-spin w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full"></div>
              <span class="text-sm">AI is typing...</span>
            </div>
          </div>
        </div>
      {/if}
    </div>

    <!-- Message Input -->
    <div class="border-t p-4">
      <div class="flex items-center space-x-3">
        <div class="flex-1">
          <Input 
            type="text" 
            bind:value={currentMessage}
            placeholder="Type your message here..."
            onkeypress={handleKeyPress}
            disabled={isLoading}
            class="w-full"
          />
        </div>
        <Button 
          onclick={sendMessage}
          disabled={!currentMessage.trim() || isLoading}
          class="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {#snippet children()}
            {#if isLoading}
              <span class="animate-spin mr-2">⏳</span>
            {/if}
            Send
          {/snippet}
        </Button>
      </div>
    </div>
  </div>
</div>
