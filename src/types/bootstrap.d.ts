/**
 * Глобальные типы для Bootstrap
 */

declare namespace bootstrap {
  class Modal {
    constructor(element: HTMLElement, options?: ModalOptions);
    show(): void;
    hide(): void;
    toggle(): void;
    dispose(): void;
  }

  class Toast {
    constructor(element: HTMLElement, options?: ToastOptions);
    show(): void;
    hide(): void;
    dispose(): void;
  }

  interface ModalOptions {
    backdrop?: boolean | 'static';
    keyboard?: boolean;
    focus?: boolean;
    show?: boolean;
  }

  interface ToastOptions {
    animation?: boolean;
    autohide?: boolean;
    delay?: number;
  }
}

declare const bootstrap: typeof bootstrap;
