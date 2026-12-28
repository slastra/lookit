<script setup lang="ts">
defineProps<{
  modelValue: string | null;
  label?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string | null];
}>();

const toast = useToast();
const fileInput = ref<HTMLInputElement | null>(null);
const dragging = ref(false);

async function readSvg(file: File) {
  if (file.type !== 'image/svg+xml' && !file.name.toLowerCase().endsWith('.svg')) {
    toast.add({ title: 'That file is not an SVG', description: file.name, color: 'error' });
    return;
  }
  emit('update:modelValue', await file.text());
}

function onPick(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) readSvg(file);
  // Lets the same file be picked again after it has been edited on disk.
  input.value = '';
}

/** Accepting the dragover is what tells the browser this is a drop target. */
function onDragOver(e: DragEvent) {
  if (!hasFiles(e)) return;
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  dragging.value = true;
}

function onDragLeave(e: DragEvent) {
  // Also fires when crossing onto a child, which is still inside the slot.
  if ((e.currentTarget as Element).contains(e.relatedTarget as Node | null)) return;
  dragging.value = false;
}

function onDrop(e: DragEvent) {
  dragging.value = false;
  if (!hasFiles(e)) return;
  e.preventDefault();
  const file = e.dataTransfer?.files[0];
  if (file) readSvg(file);
}
</script>

<template>
  <div
    @dragenter="onDragOver"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <p
      v-if="label"
      class="mb-1 text-sm font-medium text-zinc-700 dark:text-zinc-300"
    >
      {{ label }}
    </p>

    <template v-if="modelValue">
      <div
        class="rounded-lg border bg-white p-4"
        :class="dragging ? 'border-primary ring-2 ring-primary' : 'border-zinc-200 dark:border-zinc-700'"
      >
        <div
          v-dompurify-html="modelValue"
          class="h-16 w-full [&>svg]:h-full [&>svg]:w-full"
        />
      </div>
      <div class="mt-2 flex gap-2">
        <UButton
          icon="i-lucide-upload"
          label="Replace"
          :aria-label="`Replace ${label ?? 'SVG'}`"
          size="xs"
          color="neutral"
          variant="outline"
          class="flex-1 justify-center"
          @click="fileInput?.click()"
        />
        <UButton
          icon="i-lucide-trash-2"
          label="Remove"
          :aria-label="`Remove ${label ?? 'SVG'}`"
          size="xs"
          color="neutral"
          variant="outline"
          class="flex-1 justify-center"
          @click="emit('update:modelValue', null)"
        />
      </div>
    </template>

    <button
      v-else
      type="button"
      :aria-label="`Upload ${label ?? 'SVG'}`"
      class="flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-6 transition-colors"
      :class="dragging ? 'border-primary bg-primary/10' : 'border-zinc-300 hover:border-zinc-400 dark:border-zinc-600'"
      @click="fileInput?.click()"
    >
      <UIcon
        name="i-lucide-upload"
        class="size-6 text-zinc-400"
      />
      <span class="text-sm text-zinc-600 dark:text-zinc-400">
        Drop SVG here or <span class="font-medium text-primary">browse</span>
      </span>
    </button>

    <input
      ref="fileInput"
      type="file"
      accept=".svg,image/svg+xml"
      class="hidden"
      @change="onPick"
    />
  </div>
</template>
