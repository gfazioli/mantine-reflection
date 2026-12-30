import { render } from '@mantine-tests/core';
import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render as renderInto, waitFor } from '@testing-library/react';
import React from 'react';
import { Reflection } from './Reflection';

describe('Reflection', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Reflection>
        <div>Test</div>
      </Reflection>
    );
    expect(container).toBeTruthy();
  });

  it('renders children content', () => {
    const { container } = render(
      <Reflection>
        <div>Hello World</div>
      </Reflection>
    );
    expect(container.textContent).toContain('Hello World');
  });

  it('throws when no children provided', () => {
    expect(() => render(<Reflection />)).toThrow('must have exactly one child');
  });

  it('throws when multiple children provided', () => {
    expect(() =>
      render(
        <Reflection>
          <div>One</div>
          <div>Two</div>
        </Reflection>
      )
    ).toThrow('must have exactly one child');
  });

  it('renders shadow data-attribute when shadow is true (default)', () => {
    const { container } = render(
      <Reflection>
        <div>Test</div>
      </Reflection>
    );
    expect(container.querySelector('[data-shadow]')).toBeTruthy();
  });

  it('does not render shadow data-attribute when shadow is false', () => {
    const { container } = render(
      <Reflection shadow={false}>
        <div>Test</div>
      </Reflection>
    );
    expect(container.querySelector('[data-shadow]')).toBeNull();
  });

  it('reflection div has aria-hidden="true"', () => {
    const { container } = render(
      <Reflection>
        <div>Test</div>
      </Reflection>
    );
    const reflection = container.querySelector('[aria-hidden="true"]');
    expect(reflection).toBeTruthy();
  });

  it('reflection div has role="presentation"', () => {
    const { container } = render(
      <Reflection>
        <div>Test</div>
      </Reflection>
    );
    const reflection = container.querySelector('[role="presentation"]');
    expect(reflection).toBeTruthy();
  });

  it('keeps only the reflected controls inert', () => {
    const { container } = render(
      <Reflection>
        <div>
          <a href="#details">Details</a>
          <button type="button">Save</button>
          <input aria-label="Name" />
        </div>
      </Reflection>
    );

    for (const selector of ['a', 'button', 'input']) {
      const [original, copy] = container.querySelectorAll(selector);
      expect(original.closest('[inert]')).toBeNull();
      expect(copy.closest('[inert]')).toBeTruthy();
    }
  });

  it('keeps the look of the copy with disableChildren, and nothing in it can be used', () => {
    const Actions = () => (
      <div>
        <a href="#details">Details</a>
        <button type="button">Save</button>
      </div>
    );
    const { container } = render(
      <Reflection disableChildren>
        <Actions />
      </Reflection>
    );
    const [original, copy] = container.querySelectorAll('button');
    const plain = copy.cloneNode(true) as HTMLElement;
    plain.removeAttribute('form');
    expect(plain.outerHTML).toBe(original.outerHTML);
    expect(copy.closest('[inert]')).toBeTruthy();
    expect(container.querySelectorAll('a')[1].closest('[inert]')).toBeTruthy();
    expect(container.querySelector('[disablechildren]')).toBeNull();
  });

  it('leaves each id on the original only, whenever it appears', async () => {
    const Content = ({ late }: { late?: boolean }) => (
      <Reflection>
        <div>
          <label htmlFor="name">Name</label>
          <input id="name" />
          {late && <h2 id="offers">Offers</h2>}
        </div>
      </Reflection>
    );
    const { container, rerender, getByLabelText } = renderInto(<Content />, {
      wrapper: MantineProvider,
    });
    expect(container.querySelectorAll('#name')).toHaveLength(1);
    expect(getByLabelText('Name').closest('[inert]')).toBeNull();
    expect(container.querySelector<HTMLInputElement>('#name')?.labels).toHaveLength(1);

    rerender(<Content late />);
    await waitFor(() => expect(container.querySelectorAll('#offers')).toHaveLength(1));
    expect(container.querySelector('#offers')?.closest('[inert]')).toBeNull();
    expect(container.querySelectorAll('h2')).toHaveLength(2);
  });

  it('keeps an id that only the copy has', () => {
    const Field = () => {
      const id = React.useId();
      return <input id={id} />;
    };
    const { container } = render(
      <Reflection>
        <Field />
      </Reflection>
    );
    expect(container.querySelectorAll('input[id]')).toHaveLength(2);
  });

  it('submits and validates the original fields only', () => {
    const { container } = render(
      <form>
        <Reflection>
          <div>
            <input name="email" required defaultValue="a@b.it" />
            <textarea name="note" defaultValue="Hi" />
          </div>
        </Reflection>
      </form>
    );
    const form = container.querySelector('form')!;
    expect(Array.from(new FormData(form).entries())).toEqual([
      ['email', 'a@b.it'],
      ['note', 'Hi'],
    ]);
    const [original, copy] = container.querySelectorAll('input');
    expect(original.form).toBe(form);
    copy.value = '';
    expect(form.checkValidity()).toBe(true);
  });

  it.each([true, false])('leaves the choice to the original radio, in a form: %s', (inForm) => {
    const Wrapper = inForm ? 'form' : 'div';
    const { container } = render(
      <Wrapper>
        <Reflection>
          <div>
            <input type="radio" name="size" value="s" />
            <input type="radio" name="size" value="m" defaultChecked />
          </div>
        </Reflection>
      </Wrapper>
    );
    // A group is a name in a form. jsdom looks at the ancestors instead, so the forms are compared
    const [small, medium, , copy] = Array.from(
      container.querySelectorAll<HTMLInputElement>('input')
    );
    expect(copy.form).not.toBe(medium.form);
    expect(medium.checked).toBe(true);
    fireEvent.click(small);
    expect([small.checked, medium.checked]).toEqual([true, false]);
  });

  it('adds a form for the copy only when it has fields, and takes it away', () => {
    const App = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
    const { container, rerender } = render(
      <App>
        <Reflection>
          <p>Text</p>
        </Reflection>
      </App>
    );
    expect(container.querySelector('form')).toBeNull();
    rerender(
      <App>
        <Reflection key="fields">
          <input />
        </Reflection>
      </App>
    );
    expect(container.querySelectorAll('form[hidden]')).toHaveLength(1);
    rerender(<App />);
    expect(document.querySelector('form')).toBeNull();
  });

  it.each([true, false])(
    'settles with a Reflection inside another, in the page: %s',
    async (page) => {
      const target = document.createElement('div');
      if (page) {
        document.body.append(target);
      }
      const { container } = renderInto(
        <MantineProvider>
          <form>
            <Reflection>
              <div>
                <Reflection>
                  <input id="q" name="q" defaultValue="1" />
                </Reflection>
              </div>
            </Reflection>
          </form>
        </MantineProvider>,
        { container: target }
      );
      expect(container.querySelectorAll('#q')).toHaveLength(1);
      expect(Array.from(new FormData(container.querySelector('form')!).keys())).toEqual(['q']);

      let changes = 0;
      const observer = new MutationObserver((records) => (changes += records.length));
      observer.observe(container, { attributes: true, childList: true, subtree: true });
      await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
      observer.disconnect();
      expect(changes).toBe(0);
      target.remove();
    }
  );

  // React cleans the effects up and runs them again, on the same nodes, in both cases
  describe('when the effects run twice', () => {
    const Sizes = () => (
      <Reflection>
        <div>
          <input type="radio" name="size" value="s" />
          <input type="radio" name="size" value="m" defaultChecked />
        </div>
      </Reflection>
    );
    const read = (container: HTMLElement) => {
      const [small, medium, copy] = Array.from(
        container.querySelectorAll<HTMLInputElement>('input')
      );
      expect(container.querySelectorAll('form')).toHaveLength(1);
      expect(copy.form).toBe(container.querySelector('form'));
      return [small.checked, medium.checked];
    };

    it('keeps the choice of the original in StrictMode', () => {
      const { container } = renderInto(
        <React.StrictMode>
          <MantineProvider>
            <Sizes />
          </MantineProvider>
        </React.StrictMode>
      );
      expect(read(container)).toEqual([false, true]);
    });

    it('keeps the choice of the original in a tab that is hidden and shown', () => {
      const Tab = ({ mode }: { mode: 'hidden' | 'visible' }) => (
        <MantineProvider>
          <React.Activity mode={mode}>
            <Sizes />
          </React.Activity>
        </MantineProvider>
      );
      const { container, rerender } = renderInto(<Tab mode="visible" />);
      fireEvent.click(container.querySelector('input')!);
      rerender(<Tab mode="hidden" />);
      rerender(<Tab mode="visible" />);
      expect(read(container)).toEqual([true, false]);
    });
  });

  it.each([
    ['a field', <input key="late" className="late" name="late" />],
    ['an option of the same group', <input key="late" className="late" type="radio" name="size" />],
  ])('leaves a cleared radio cleared when %s appears', async (_, late) => {
    for (const name of ['size', undefined]) {
      const Content = ({ value, more }: { value: string | null; more?: boolean }) => (
        <Reflection>
          <div>
            <input type="radio" name={name} checked={value === 'm'} onChange={() => {}} />
            {more && late}
          </div>
        </Reflection>
      );
      const { container, rerender, unmount } = renderInto(<Content value="m" />, {
        wrapper: MantineProvider,
      });
      expect(container.querySelector('input')?.checked).toBe(true);
      rerender(<Content value={null} />);
      rerender(<Content value={null} more />);
      await waitFor(() => expect(container.querySelectorAll('.late')[1]).toHaveAttribute('form'));
      expect(container.querySelector('input')?.checked).toBe(false);
      unmount();
    }
  });

  it('places the reflection from the original, not from a root the parent can stretch', () => {
    const { container } = render(
      <Reflection>
        <p className="content">Text</p>
      </Reflection>
    );
    const wrapper = container.querySelector('.content')?.closest('.mantine-Reflection-root > *');
    expect(container.querySelector('[inert]')?.parentElement).toBe(wrapper);
  });

  it('forwards ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Reflection ref={ref}>
        <div>Test</div>
      </Reflection>
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  // Ripple tests
  it('renders SVG filter when ripple is true', () => {
    const { container } = render(
      <Reflection ripple>
        <div>Test</div>
      </Reflection>
    );
    expect(container.querySelector('filter')).toBeTruthy();
  });

  it('starts and stops the ripple animation when the motion preference changes', () => {
    const matchMedia = window.matchMedia;
    const motion = Object.assign(new EventTarget(), {
      media: '(prefers-reduced-motion: reduce)',
      matches: true,
    });
    window.matchMedia = (query) =>
      query === motion.media ? (motion as MediaQueryList) : matchMedia(query);

    function setReducedMotion(matches: boolean) {
      motion.matches = matches;
      act(() => {
        motion.dispatchEvent(Object.assign(new Event('change'), { matches }));
      });
    }

    try {
      const { container } = render(
        <Reflection ripple rippleSpeed={4}>
          <div>Test</div>
        </Reflection>
      );
      expect(container.querySelector('animate')).toBeNull();
      setReducedMotion(false);
      expect(container.querySelector('animate')?.getAttribute('dur')).toBe('7s');
      setReducedMotion(true);
      expect(container.querySelector('animate')).toBeNull();
    } finally {
      window.matchMedia = matchMedia;
    }
  });

  it('keeps a zero-speed ripple static', () => {
    const { container } = render(
      <Reflection ripple rippleSpeed={0}>
        <div>Test</div>
      </Reflection>
    );
    expect(container.querySelector('filter')).toBeTruthy();
    expect(container.querySelector('animate')).toBeNull();
  });

  it('does not render SVG filter when ripple is false', () => {
    const { container } = render(
      <Reflection>
        <div>Test</div>
      </Reflection>
    );
    expect(container.querySelector('filter')).toBeNull();
  });

  it('renders with custom rippleStrength without crashing', () => {
    const { container } = render(
      <Reflection ripple rippleStrength={25}>
        <div>Test</div>
      </Reflection>
    );
    expect(container.firstChild).toBeTruthy();
  });

  // Responsive reflectionDistance
  it('accepts responsive reflectionDistance object', () => {
    const { container } = render(
      <Reflection reflectionDistance={{ base: 0, md: 20 }}>
        <div>Test</div>
      </Reflection>
    );
    expect(container.firstChild).toBeTruthy();
  });

  // Responsive reflectionOpacity
  it('accepts responsive reflectionOpacity object', () => {
    const { container } = render(
      <Reflection reflectionOpacity={{ base: 0.3, md: 0.5 }}>
        <div>Test</div>
      </Reflection>
    );
    expect(container.firstChild).toBeTruthy();
  });

  // Responsive reflectionBlur
  it('accepts responsive reflectionBlur object', () => {
    const { container } = render(
      <Reflection reflectionBlur={{ base: 0, md: 4 }}>
        <div>Test</div>
      </Reflection>
    );
    expect(container.firstChild).toBeTruthy();
  });

  // Responsive shadowSize
  it('accepts responsive shadowSize object', () => {
    const { container } = render(
      <Reflection shadowSize={{ base: 'sm', md: 'lg' }}>
        <div>Test</div>
      </Reflection>
    );
    expect(container.firstChild).toBeTruthy();
  });

  // Multiple responsive props at once
  it('accepts multiple responsive props simultaneously', () => {
    const { container } = render(
      <Reflection
        reflectionDistance={{ base: 0, md: 20 }}
        reflectionOpacity={{ base: 0.2, md: 0.5 }}
        reflectionBlur={{ base: 0, lg: 6 }}
        shadowSize={{ base: 5, md: 15 }}
      >
        <div>Test</div>
      </Reflection>
    );
    expect(container.firstChild).toBeTruthy();
  });

  // Shadow auto color test
  it('renders with data-shadow-auto when shadowColor="auto"', () => {
    const { container } = render(
      <Reflection shadowColor="auto">
        <div>Test</div>
      </Reflection>
    );
    expect(container.querySelector('[data-shadow-auto]')).toBeTruthy();
  });
});
