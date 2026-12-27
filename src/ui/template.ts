/**
 * Clones the widget template `tpl-<name>` from index.html.
 *
 * Markup is written only in index.html. Code never builds elements itself, so the
 * look of every widget can be read and changed in one place.
 *
 * @param name - Template name without the `tpl-` prefix.
 * @returns A fresh copy that is not yet part of the document.
 */
export function cloneTemplate(name: string): DocumentFragment {
  const template = document.getElementById(`tpl-${name}`);
  if (!(template instanceof HTMLTemplateElement)) {
    throw new Error(`Template "tpl-${name}" is missing in index.html`);
  }
  return document.importNode(template.content, true);
}

/**
 * Finds the slot of a widget that code may fill with text, attributes or clones.
 *
 * @param root - The cloned template or the widget it was inserted into.
 * @param name - Value of the `data-part` attribute.
 * @returns The element that carries this part name.
 */
export function part(root: ParentNode, name: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(`[data-part="${name}"]`);
  if (!element) throw new Error(`Part "${name}" is missing in the template`);
  return element;
}
