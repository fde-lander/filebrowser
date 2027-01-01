/**
 * Returns true unless the user setting is explicitly false (nil/undefined = default ON).
 */
export function isSettingEnabled(value) {
  return value !== false;
}

/**
 * Pure decision helper for smooth image keyboard navigation.
 * Mirrors ExtendedImage.handleImageClick guards for click consistency.
 *
 * @param {object} eventLike - { key, ctrlKey, metaKey, altKey, repeat, targetTag, isContentEditable }
 * @param {object} ctx - { adKeyEnabled, arrowKeyEnabled, previewType, scale, hasPrompt, hasPrevious, hasNext }
 * @returns {'previous'|'next'|null}
 */
export function resolveImageKeyNavAction(eventLike, ctx) {
  if (!eventLike || !ctx) return null;
  if (eventLike.ctrlKey || eventLike.metaKey || eventLike.altKey) return null;
  if (eventLike.repeat) return null;
  if (ctx.hasPrompt) return null;
  if (ctx.previewType !== 'image') return null;
  if (!(ctx.scale <= 1)) return null;

  const key = eventLike.key;
  const isAdKey = key === 'a' || key === 'A' || key === 'd' || key === 'D';
  if (isAdKey) {
    const tag = String(eventLike.targetTag || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || eventLike.isContentEditable) {
      return null;
    }
  }

  if (key === 'a' || key === 'A') {
    return ctx.adKeyEnabled && ctx.hasPrevious ? 'previous' : null;
  }
  if (key === 'd' || key === 'D') {
    return ctx.adKeyEnabled && ctx.hasNext ? 'next' : null;
  }
  if (key === 'ArrowLeft') {
    return ctx.arrowKeyEnabled && ctx.hasPrevious ? 'previous' : null;
  }
  if (key === 'ArrowRight') {
    return ctx.arrowKeyEnabled && ctx.hasNext ? 'next' : null;
  }
  return null;
}
