/** What a form owns, so what it submits and validates. */
const FIELDS = 'button, fieldset, input, object, output, select, textarea';

/**
 * A group has one choice: the last radio drawn as checked, the copy's, took it from the original.
 * Only a checked radio can do that: with none, the group was cleared on purpose.
 */
function restoreRadios(original: HTMLElement, fields: Element[]) {
  const names = new Set(
    (fields as HTMLInputElement[])
      .filter((field) => field.type === 'radio' && field.checked && field.name)
      .map((field) => field.name)
  );
  original.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((radio) => {
    if (!names.has(radio.name) || !radio.defaultChecked || radio.checked) {
      return;
    }
    const checked = (radio.getRootNode() as ParentNode).querySelectorAll<HTMLInputElement>(
      'input[type="radio"]:checked'
    );
    radio.checked = !Array.from(checked).some(
      (other) => other.name === radio.name && other.form === radio.form
    );
  });
}

/** Takes the ids of the original off the copy, and the labels that would name its fields twice. */
function takeSharedIds(original: HTMLElement, copy: HTMLElement) {
  const copies = copy.querySelectorAll('[id], label[for]');
  if (copies.length === 0) {
    return;
  }
  const ids = new Set(Array.from(original.querySelectorAll('[id]'), (node) => node.id));
  copies.forEach((node) => {
    ['id', 'for'].forEach((name) => {
      if (ids.has(node.getAttribute(name) ?? '')) {
        node.removeAttribute(name);
      }
    });
  });
}

/** Read from the markup and not from `field.form`, which is empty outside the document. */
function sharedFields(copy: HTMLElement, form: HTMLFormElement) {
  const forms = new Set(Array.from(copy.querySelectorAll('form'), (node) => node.id));
  return Array.from(copy.querySelectorAll(FIELDS)).filter((field) => {
    const id = field.getAttribute('form');
    if (id !== null) {
      // A Reflection inside the copy has given its fields a form in there
      return id === '' || (id !== form.id && !forms.has(id));
    }
    return !copy.contains(field.closest('form'));
  });
}

/**
 * Leaves the page as if the copy were not there: an `id` of the original stays only on the original,
 * and the fields of the copy belong to an empty form of their own, so the form around them doesn't
 * submit or validate them and a radio of the copy never takes the choice of the original.
 */
function separate(original: HTMLElement, copy: HTMLElement, form: HTMLFormElement) {
  takeSharedIds(original, copy);

  const fields = sharedFields(copy, form);
  if (fields.length > 0) {
    if (!form.parentNode) {
      copy.after(form);
    }
    fields.forEach((field) => field.setAttribute('form', form.id));
    restoreRadios(original, fields);
  }
}

/** Keeps the copy separate from the original while both of them change. Returns the cleanup. */
export function keepSeparate(original: HTMLElement, copy: HTMLElement, id: string) {
  // React runs an effect again on the same nodes, in StrictMode and when a hidden tab is back
  const next = copy.nextElementSibling;
  const form = next?.id === id ? (next as HTMLFormElement) : document.createElement('form');
  form.id = id;
  form.hidden = true;
  separate(original, copy, form);

  const observer = new MutationObserver((records) => {
    // Not for a text that changes, which can happen on every frame
    const matters = records.some(
      ({ type, addedNodes }) =>
        type === 'attributes' || Array.from(addedNodes).some((node) => node instanceof Element)
    );
    if (matters) {
      separate(original, copy, form);
      // Its own changes ask for nothing more
      observer.takeRecords();
    }
  });
  observer.observe(copy, {
    attributeFilter: ['for', 'form', 'id'],
    childList: true,
    subtree: true,
  });

  // The form stays, since the fields still name it: it goes away with the component
  return () => observer.disconnect();
}
