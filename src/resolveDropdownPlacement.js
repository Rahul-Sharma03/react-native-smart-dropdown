/**
 * Picks whether the library dropdown should open above or below the field
 * based on visible space (window, keyboard, safe area, field position).
 */
export function resolveDropdownPlacement({
  pageY,
  fieldHeight,
  windowHeight,
  listHeight,
  keyboardInset,
  safeTopInset,
  safeBottomInset,
  gap = 8,
}) {
  const visibleViewportBottom =
    windowHeight - keyboardInset - safeBottomInset;
  const fieldBottom = pageY + fieldHeight;
  const spaceBelow = visibleViewportBottom - fieldBottom - gap;
  const spaceAbove = pageY - safeTopInset - gap;
  const needed = listHeight + gap;

  if (spaceBelow >= needed) return 'bottom';
  if (spaceAbove >= needed) return 'top';
  return spaceBelow >= spaceAbove ? 'bottom' : 'top';
}
