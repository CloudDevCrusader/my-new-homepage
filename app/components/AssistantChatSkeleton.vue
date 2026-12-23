<template>
  <div
    data-testid="assistant-chat-skeleton"
    aria-hidden="true"
    class="flex w-full max-w-[90%] flex-col gap-2 rounded-2xl rounded-tr-none bg-elevated p-3 ring ring-default"
  >
    <USkeleton
      as="span"
      role="presentation"
      aria-hidden="true"
      class="block h-3 w-11/12 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:animate-none"
    />
    <USkeleton
      as="span"
      role="presentation"
      aria-hidden="true"
      class="block h-3 w-4/5 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:animate-none"
    />
    <USkeleton
      as="span"
      role="presentation"
      aria-hidden="true"
      class="block h-3 w-2/3 animate-pulse rounded-md bg-accented motion-reduce:animate-none print:animate-none"
    />
  </div>
</template>
