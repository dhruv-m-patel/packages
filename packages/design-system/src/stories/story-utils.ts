/** Builders shared by the foundation stories. Plain DOM, no framework. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  children: (Node | string)[] = []
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'style') {
      node.setAttribute('style', value);
    } else {
      node.setAttribute(key, value);
    }
  }
  for (const child of children) {
    node.append(child);
  }
  return node;
}

export function section(heading: string, body: Node): HTMLElement {
  return el('section', { style: 'margin-block-end:2rem' }, [
    el('h2', { style: 'font-size:1rem;margin-block-end:0.75rem' }, [heading]),
    body,
  ]);
}

export function grid(minColumn = '12rem'): HTMLElement {
  return el('div', {
    style: `display:grid;gap:0.75rem;grid-template-columns:repeat(auto-fill,minmax(${minColumn},1fr))`,
  });
}
