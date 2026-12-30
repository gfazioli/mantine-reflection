/** What a form owns, so what it submits and validates. */
const FIELDS = 'button, fieldset, input, object, output, select, textarea';

type Field = HTMLInputElement;

/** A group has one choice: the last radio drawn as checked, the copy's, took it from the original. */
function restoreRadios(original: HTMLElement) {
  const radios = Array.from(original.querySelectorAll<Field>('input[type="radio"]'));
  radios
    .filter((radio) => radio.defaultChecked && !radio.checked)
    .forEach((radio) => {
      const group = radio.getRootNode() as ParentNode;
      const taken = Array.from(group.querySelectorAll<Field>('input[type="radio"]:checked')).some(
        (other) => other.name === radio.name && other.form === radio.form
      );
      radio.checked = !taken;
    });
}

/**
 * Leaves the page as if the copy were not there: an `id` of the original stays only on the original,
 * and the fields of the copy belong to an empty form of their own, so the form around them doesn't
 * submit or validate them and a radio of the copy never takes the choice of the original.
 */
function separate(original: HTMLElement, copy: HTMLElement, form: HTMLFormElement) {
  const ids = new Set(Array.from(original.querySelectorAll('[id]'), (node) => node.id));
  copy.querySelectorAll('[id]').forEach((node) => {
    if (ids.has(node.id)) {
      node.removeAttribute('id');
    }
  });

  // A Reflection inside the copy has already given its fields a form in there
  const shared = Array.from(copy.querySelectorAll<Field>(FIELDS)).filter(
    (field) => field.form !== form && !(field.form && copy.contains(field.form))
  );
  if (shared.length > 0) {
    if (!form.isConnected) {
      copy.after(form);
    }
    shared.forEach((field) => field.setAttribute('form', form.id));
    restoreRadios(original);
  }
}

/** Keeps the copy separate from the original while both of them change. Returns the cleanup. */
export function keepSeparate(original: HTMLElement, copy: HTMLElement, id: string) {
  const form = copy.ownerDocument.createElement('form');
  form.id = id;
  form.hidden = true;

  const observer = new MutationObserver(() => separate(original, copy, form));
  separate(original, copy, form);
  observer.observe(copy, { attributeFilter: ['form', 'id'], childList: true, subtree: true });

  return () => {
    observer.disconnect();
    form.remove();
  };
}
