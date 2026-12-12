export function prepareVapor(hero: HTMLElement): void {
  const walker = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  let index = 0;
  const links = new Set<HTMLAnchorElement>();
  for (const node of nodes) {
    if (!node.textContent?.trim()) continue;
    const link = node.parentElement?.closest("a");
    if (link) {
      if (!links.has(link)) {
        link.classList.add("vapor-word");
        link.style.setProperty("--vapor-delay", `${Math.min(index++, 30) * 11}ms`);
        links.add(link);
      }
      continue;
    }
    const fragment = document.createDocumentFragment();
    for (const word of node.textContent.split(/(\s+)/)) {
      if (!word.trim()) { fragment.append(word); continue; }
      const span = document.createElement("span");
      span.className = "vapor-word";
      span.textContent = word;
      span.style.setProperty("--vapor-delay", `${Math.min(index++, 30) * 11}ms`);
      fragment.append(span);
    }
    node.replaceWith(fragment);
  }
}
