<script lang="ts">
  import ForgotPassword from "$lib/components/forgot-password/forgot-password.svelte";
  import type { PageData } from './$types';
  
  let { data }: { data: PageData } = $props();
</script>

<ForgotPassword form={data.form} />
