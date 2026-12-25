<template>
  <div
    data-animated-background
    aria-hidden="true"
    class="animated-background print:hidden"
  >
    <div
      data-aurora-blob
      class="aurora-blob blob-1 motion-reduce:animate-none"
    />
    <div
      data-aurora-blob
      class="aurora-blob blob-2 motion-reduce:animate-none"
    />
    <div
      data-aurora-blob
      class="aurora-blob blob-3 motion-reduce:animate-none"
    />
    <DotPattern class="absolute inset-0 size-full fill-[var(--theme-dot-fill)] [mask-image:radial-gradient(white,transparent_85%)]" />
  </div>
</template>

<style>
/*
  Animated background tokens.
  Defined here (not in main.css) and keyed on the same theme selectors main.css
  uses, in the same source order, so specificity/cascade behaves identically.
*/
html.dark,
html[data-theme="dracula"] {
  --theme-aurora-1: rgb(189 147 249 / 0.45);
  --theme-aurora-2: rgb(255 121 198 / 0.38);
  --theme-aurora-3: rgb(139 233 253 / 0.35);
  --theme-aurora-opacity: 0.55;
}

html[data-theme="catppuccin-mocha"] {
  --theme-aurora-1: rgb(203 166 247 / 0.44);
  --theme-aurora-2: rgb(245 194 231 / 0.36);
  --theme-aurora-3: rgb(116 199 236 / 0.34);
  --theme-aurora-opacity: 0.55;
}

html[data-theme="catppuccin-macchiato"] {
  --theme-aurora-1: rgb(138 173 244 / 0.44);
  --theme-aurora-2: rgb(139 213 202 / 0.38);
  --theme-aurora-3: rgb(198 160 246 / 0.34);
  --theme-aurora-opacity: 0.55;
}

html[data-theme="catppuccin-frappe"] {
  --theme-aurora-1: rgb(239 159 118 / 0.42);
  --theme-aurora-2: rgb(238 190 190 / 0.36);
  --theme-aurora-3: rgb(186 187 241 / 0.34);
  --theme-aurora-opacity: 0.55;
}

html[data-theme="neo"] {
  --theme-aurora-1: rgb(168 85 247 / 0.45);
  --theme-aurora-2: rgb(236 72 153 / 0.38);
  --theme-aurora-3: rgb(56 189 248 / 0.35);
  --theme-aurora-opacity: 0.55;
}

html[data-theme="light"] {
  --theme-aurora-1: rgb(37 99 235 / 0.2);
  --theme-aurora-2: rgb(59 130 246 / 0.22);
  --theme-aurora-3: rgb(239 68 68 / 0.18);
  --theme-aurora-opacity: 0.6;
}

html[data-theme="dark"] {
  --theme-aurora-1: rgb(99 102 241 / 0.3);
  --theme-aurora-2: rgb(168 85 247 / 0.32);
  --theme-aurora-3: rgb(236 72 153 / 0.28);
  --theme-aurora-opacity: 0.55;
}

html.light,
html[data-theme="catppuccin-latte"] {
  --theme-aurora-1: rgb(136 57 239 / 0.2);
  --theme-aurora-2: rgb(114 135 253 / 0.22);
  --theme-aurora-3: rgb(221 120 120 / 0.18);
  --theme-aurora-opacity: 0.6;
}

/* Fixed, decorative layer: covers the large viewport (iOS/Android toolbars) at every scroll position. */
.animated-background {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 100vh;
  height: 100lvh;
  z-index: -10;
  pointer-events: none;
  overflow: hidden;
  contain: strict;
}

.aurora-blob {
  position: absolute;
  border-radius: 50%;
  opacity: var(--theme-aurora-opacity, 0.55);
  will-change: transform;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
}

.aurora-blob.blob-1 {
  top: -20vmax;
  left: -15vmax;
  width: 70vmax;
  height: 70vmax;
  background: radial-gradient(circle at center, var(--theme-aurora-1, transparent) 0%, transparent 65%);
  animation-name: aurora-drift-1;
  animation-duration: 28s;
  animation-delay: -7s;
}

.aurora-blob.blob-2 {
  bottom: -25vmax;
  right: -20vmax;
  width: 75vmax;
  height: 75vmax;
  background: radial-gradient(circle at center, var(--theme-aurora-2, transparent) 0%, transparent 65%);
  animation-name: aurora-drift-2;
  animation-duration: 36s;
  animation-delay: -18s;
}

.aurora-blob.blob-3 {
  top: 15vmax;
  left: 20vmax;
  width: 60vmax;
  height: 60vmax;
  background: radial-gradient(circle at center, var(--theme-aurora-3, transparent) 0%, transparent 65%);
  animation-name: aurora-drift-3;
  animation-duration: 44s;
  animation-delay: -30s;
}

@keyframes aurora-drift-1 {
  0% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
  50% { transform: translate3d(12vmax, 8vmax, 0) scale(1.12) rotate(8deg); }
  100% { transform: translate3d(4vmax, 14vmax, 0) scale(0.95) rotate(-6deg); }
}

@keyframes aurora-drift-2 {
  0% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
  50% { transform: translate3d(-14vmax, -6vmax, 0) scale(1.1) rotate(-10deg); }
  100% { transform: translate3d(-6vmax, -13vmax, 0) scale(0.92) rotate(6deg); }
}

@keyframes aurora-drift-3 {
  0% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
  50% { transform: translate3d(-10vmax, 10vmax, 0) scale(1.15) rotate(12deg); }
  100% { transform: translate3d(9vmax, -8vmax, 0) scale(0.9) rotate(-8deg); }
}

@media (prefers-reduced-motion: reduce) {
  [data-aurora-blob] {
    animation: none !important;
  }
}

@media print {
  [data-animated-background] {
    display: none !important;
  }
}
</style>
