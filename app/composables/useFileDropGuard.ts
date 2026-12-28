/** A drag from the file manager, as opposed to dragged text or an element. */
export function hasFiles(e: DragEvent): boolean {
  return !!e.dataTransfer?.types.includes('Files');
}

/**
 * A file dropped anywhere that doesn't handle it makes the browser open it in
 * place of the page. Swallow those, so a near miss doesn't cost you the editor.
 */
export function useFileDropGuard() {
  function guard(e: DragEvent) {
    if (e.defaultPrevented || !hasFiles(e)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
  }

  onMounted(() => {
    window.addEventListener('dragover', guard);
    window.addEventListener('drop', guard);
  });
  onUnmounted(() => {
    window.removeEventListener('dragover', guard);
    window.removeEventListener('drop', guard);
  });
}
