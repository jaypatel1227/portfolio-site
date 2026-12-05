export function nextOptionIndex(key: string, index: number, count: number) {
  if (count === 0) return undefined;
  switch (key) {
    case "ArrowDown": return Math.min(index + 1, count - 1);
    case "ArrowUp": return Math.max(index - 1, 0);
    case "Home": return 0;
    case "End": return count - 1;
    default: return undefined;
  }
}

export function initArchiveListbox(root: HTMLElement) {
  const input = root.querySelector<HTMLInputElement>("input");
  const trigger = root.querySelector<HTMLButtonElement>("button");
  const label = trigger?.querySelector("[data-value-label]");
  const list = root.querySelector<HTMLElement>('[role="listbox"]');
  const options = [...root.querySelectorAll<HTMLElement>('[role="option"]')];
  if (!input || !trigger || !label || !list || options.length === 0) return;

  const select = (option: HTMLElement) => {
    input.value = option.dataset.value ?? "";
    label.textContent = option.textContent;
    for (const item of options) item.setAttribute("aria-selected", String(item === option));
  };
  select(options.find((option) => option.dataset.value === input.value) ?? options[0]);

  const close = (restoreFocus = false) => {
    trigger.setAttribute("aria-expanded", "false");
    if (restoreFocus) trigger.focus();
    list.hidden = true;
  };

  const open = () => {
    list.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    options.find((item) => item.getAttribute("aria-selected") === "true")?.focus();
  };

  const commit = (option: HTMLElement) => {
    const previous = input.value;
    select(option);
    close(true);
    if (input.value !== previous) input.dispatchEvent(new Event("input", { bubbles: true }));
  };

  trigger.addEventListener("click", () => {
    if (list.hidden) open();
    else close(true);
  });
  trigger.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    open();
  });
  list.addEventListener("keydown", (event) => {
    const index = options.indexOf(event.target as HTMLElement);
    if (index === -1) return;
    const next = nextOptionIndex(event.key, index, options.length);
    if (next !== undefined) {
      event.preventDefault();
      options[next].focus();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      commit(options[index]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      requestAnimationFrame(() => close());
    }
  });
  list.addEventListener("click", (event) => {
    const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
    if (option) commit(option);
  });
  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget as Node | null)) {
      close();
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (!root.contains(event.target as Node)) close();
  });
}
