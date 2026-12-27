import { texts } from '../i18n/de';
import { cloneTemplate, part } from './template';

/** Root widget of the application. */
export class AppElement extends HTMLElement {
  /** Inserts the cloned template once the element is part of the document. */
  connectedCallback(): void {
    if (this.hasChildNodes()) return;
    const view = cloneTemplate('app');
    part(view, 'status').textContent = texts.inPreparation;
    this.append(view);
  }
}
