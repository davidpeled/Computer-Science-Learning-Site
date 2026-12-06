/** The mediator: widgets report to it, and it alone decides how the others react. */
export interface Mediator {
  changed(sender: Widget): void;
}

/** A widget knows only its mediator, never the other widgets. */
export class Widget {
  constructor(protected readonly dialog: Mediator) {}

  protected notify() {
    this.dialog.changed(this);
  }
}

export class Checkbox extends Widget {
  checked = false;

  toggle() {
    this.checked = !this.checked;
    this.notify();
  }
}

export class TextField extends Widget {
  value = "";
  visible = true;

  type(text: string) {
    this.value = text;
    this.notify();
  }
}

export class Button extends Widget {
  enabled = false;
}

/** The concrete mediator: the one place that knows how the form's parts depend on each other. */
export class CheckoutForm implements Mediator {
  readonly sameAsBilling = new Checkbox(this);
  readonly shipping = new TextField(this);
  readonly submit = new Button(this);

  changed(sender: Widget) {
    if (sender === this.sameAsBilling) this.shipping.visible = !this.sameAsBilling.checked;
    this.submit.enabled = this.sameAsBilling.checked || this.shipping.value.trim() !== "";
  }
}
