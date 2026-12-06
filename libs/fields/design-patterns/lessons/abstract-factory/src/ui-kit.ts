export interface Button {
  render(): string;
}

export interface Dialog {
  render(body: string): string;
}

/** The abstract factory: one creation method per product in the family. */
export interface UiKit {
  createButton(label: string): Button;
  createDialog(title: string): Dialog;
}

/** A concrete factory: every product it makes belongs to the web family. */
export class WebKit implements UiKit {
  createButton(label: string): Button {
    return { render: () => `<button>${label}</button>` };
  }

  createDialog(title: string): Dialog {
    return { render: (body) => `<dialog><h2>${title}</h2>${body}</dialog>` };
  }
}

/** Another concrete factory: the terminal family. */
export class TerminalKit implements UiKit {
  createButton(label: string): Button {
    return { render: () => `[ ${label} ]` };
  }

  createDialog(title: string): Dialog {
    return { render: (body) => `== ${title} ==\n${body}` };
  }
}

/** The client knows only UiKit, so every part it builds comes from one family. */
export function confirmDelete(kit: UiKit): string {
  const dialog = kit.createDialog("Delete file?");
  const button = kit.createButton("Delete");
  return dialog.render(button.render());
}
