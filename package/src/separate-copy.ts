/** What a form owns, so what it submits and validates. */
const FIELDS = 'button, fieldset, input, object, output, select, textarea';

/** A group has one choice: the last radio drawn as checked, the copy's, took it from the original. */
function restoreRadios(original: HTMLElement) {
  original.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((radio) => {
    if (!radio.defaultChecked || radio.checked) {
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

function takeSharedIds(original: HTMLElement, copy: HTMLElement) {
  const copies = copy.querySelectorAll('[id]');
  if (copies.length === 0) {
    return;
  }
  const ids = new Set(Array.from(original.querySelectorAll('[id]'), (node) => node.id));
  copies.forEach((node) => {
    if (ids.has(node.id)) {
      node.removeAttribute('id');
    }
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
    restoreRadios(original);
  }
}

/** Keeps the copy separate from the original while both of them change. Returns the cleanup. */
export function keepSeparate(original: HTMLElement, copy: HTMLElement, id: string) {
  const form = copy.ownerDocument.createElement('form');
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
  observer.observe(copy, { attributeFilter: ['form', 'id'], childList: true, subtree: true });

  return () => {
    observer.disconnect();
    form.remove();
  };
}
