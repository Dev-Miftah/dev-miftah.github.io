/**
 * One page, one URL. Anchors still carry a real href so they can be opened in
 * a new tab and read by assistive tech, but the click is handled here instead
 * of letting the browser push `#section` onto the address bar.
 */

const HEADER = 72; // the fixed nav, so a section heading does not land under it

export function scrollToId(id: string) {
  if (id === "top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const el = document.getElementById(id);
  if (!el) return;

  const y = el.getBoundingClientRect().top + window.scrollY - HEADER;
  window.scrollTo({ top: Math.max(y, 0), behavior: "smooth" });

  // Keyboard users land on the section, not back at the top of the document
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export function navClick(id: string) {
  return (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    scrollToId(id);
  };
}
