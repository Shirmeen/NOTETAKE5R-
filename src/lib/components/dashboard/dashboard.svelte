<script lang="ts">
  import Navbar from "$lib/components/navbar/navbar.svelte";
  import { Button } from "$lib/components/ui/button/index.js";
</script>

<Navbar />

<!-- Top notification bar -->
<div class="bg-gray-800 text-white px-4 py-3 flex items-center justify-between">
  <div class="flex items-center space-x-2">
    <div class="w-6 h-6 bg-white rounded flex items-center justify-center">
      <span class="text-blue-600 font-bold text-xs">Z</span>
    </div>
    <span>Connect your Zoom account so Notetaker can join meetings you host</span>
  </div>
  <div class="flex items-center space-x-3">
    <button class="text-white hover:underline">Learn more</button>
    <Button size="sm" class="bg-blue-600 hover:bg-blue-700 text-white">Connect</Button>
    <button class="text-white hover:text-gray-300">✕</button>
  </div>
</div>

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
      
      <div class="flex items-center space-x-2 mb-3">
        <div class="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
          <span class="text-white font-bold text-sm">S</span>
        </div>
        <div>
          <div class="font-semibold text-sm">Shirmeen Amir</div>
          <div class="text-xs text-gray-600">shirmeen.amir@bigi...</div>
        </div>
        <span class="text-gray-400">▼</span>
      </div>
      
      <Button size="sm" variant="outline" class="w-full">
        <span class="mr-2">👤</span>
        Invite Teammates
      </Button>
    </div>

    <!-- Navigation -->
    <div class="p-4 space-y-2">
      <div class="flex items-center space-x-2 text-sm hover:bg-gray-200 p-2 rounded cursor-pointer">
        <span>🏠</span>
        <span>Home</span>
      </div>
      <div class="flex items-center space-x-2 text-sm hover:bg-gray-200 p-2 rounded cursor-pointer">
        <div class="w-4 h-4 bg-blue-600 rounded flex items-center justify-center">
          <span class="text-white text-xs font-bold">N</span>
        </div>
        <span>Notetaker AI Chat</span>
      </div>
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
      
      <div class="flex items-center space-x-3">
        <Button variant="outline" size="sm">
          <span class="mr-2">💬</span>
          Post to Slack
        </Button>
        <Button size="sm" class="bg-blue-600 hover:bg-blue-700 text-white">
          <span class="mr-2">👥</span>
          Share
        </Button>
        <button class="p-2 hover:bg-gray-100 rounded">🔗</button>
        <button class="p-2 hover:bg-gray-100 rounded">💎</button>
        <button class="p-2 hover:bg-gray-100 rounded">⋯</button>
      </div>
    </div>

    <!-- Meeting Information -->
    <div class="p-6">
      <h1 class="text-2xl font-bold mb-4">Project Discussion - Sales Pitch AI</h1>
      
      <div class="flex items-center space-x-6 mb-4">
        <div class="flex items-center space-x-2">
          <div class="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <span class="text-white text-xs font-bold">H</span>
          </div>
          <span class="text-sm">Haris Ahmed</span>
        </div>
        <div class="flex items-center space-x-1 text-sm text-gray-600">
          <span>📅</span>
          <span>Sep 12 at 1:16 pm</span>
        </div>
        <div class="flex items-center space-x-1 text-sm text-gray-600">
          <span>⏱️</span>
          <span>11 min</span>
        </div>
        <div class="flex items-center space-x-1 text-sm text-gray-600">
          <span>📷</span>
          <span>3 screenshots</span>
        </div>
        <div class="flex items-center space-x-1 text-sm text-gray-600 cursor-pointer hover:text-blue-600">
          <span>📋</span>
          <span>copy summary</span>
        </div>
      </div>

      <div class="text-sm text-gray-600 mb-6">
        <span class="font-medium">Shared with:</span> haris.ahmed@company.com, sarah.johnson@company.com, mike.chen@company.com
      </div>

      <!-- Content Tabs -->
      <div class="flex items-center justify-between mb-6">
        <div class="flex space-x-6">
          <button class="text-blue-600 border-b-2 border-blue-600 pb-2 font-medium">Summary</button>
          <button class="text-gray-600 hover:text-blue-600 pb-2">Transcript</button>
        </div>
        
        <div>
          <select class="border border-gray-300 rounded px-3 py-1 text-sm">
            <option>Template: General</option>
          </select>
        </div>
      </div>

      <!-- Main Content Body -->
      <div class="flex-1 min-h-96 flex items-center justify-center">
        <div class="text-center">
          <Button variant="outline" class="mb-4">
            + Add action item
          </Button>
        </div>
      </div>
    </div>

    <!-- Bottom Right Logo -->
    <div class="absolute bottom-6 right-6">
      <div class="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
        <span class="text-white font-bold text-sm">N</span>
      </div>
    </div>
  </div>
</div>
