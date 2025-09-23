<script lang="ts">
  import ResetPassword from "$lib/components/reset-password/reset-password.svelte";
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
</script>

<ResetPassword id="reset-password" token={data.token} />
