/* ==========================================================================
   Site-wide behaviour: dialogs, enquiry forms, search, scroll reveal.
   Everything is progressive enhancement over server-rendered HTML.
   ========================================================================== */

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel as any) as T | null;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel as any)) as T[];

/* ---------------- Dialogs ---------------- */

let lastTrigger: HTMLElement | null = null;

function selectOption(select: HTMLSelectElement | null, value?: string | null) {
  if (!select || !value) return;
  const match = Array.from(select.options).find((o) => o.value.toLowerCase() === value.toLowerCase());
  if (match) {
    select.value = match.value;
    return;
  }
  // Unknown value (e.g. an admin-added industry): add it so the choice isn't lost.
  const opt = new Option(value, value, true, true);
  select.prepend(opt);
  select.value = value;
}

function resetForms(dialog: HTMLDialogElement) {
  $$('[data-form-root]', dialog).forEach((root) => {
    const form = $('form', root) as HTMLFormElement | null;
    const success = $('[data-form-success]', root);
    if (form && success && !success.hidden) {
      form.reset();
      form.hidden = false;
      success.hidden = true;
    }
  });
}

function openDialog(name: string, trigger?: HTMLElement | null) {
  const dialog = document.getElementById(`dialog-${name}`) as HTMLDialogElement | null;
  if (!dialog) return;
  lastTrigger = trigger || (document.activeElement as HTMLElement);
  resetForms(dialog);

  if (name === 'consultation') {
    selectOption($('[data-service-select]', dialog) as HTMLSelectElement, trigger?.dataset.service);
    // e.g. the offer popup pre-fills the message so the team knows where the lead came from.
    const message = $('textarea[name="message"]', dialog) as HTMLTextAreaElement | null;
    if (message && trigger?.dataset.message) message.value = trigger.dataset.message;
  }
  if (name === 'quote') {
    selectOption($('[data-package-select]', dialog) as HTMLSelectElement, trigger?.dataset.package);
  }
  if (name === 'service') {
    const tpl = document.querySelector<HTMLTemplateElement>(
      `template[data-service-template="${trigger?.dataset.serviceId}"]`,
    );
    const body = $('[data-service-body]', dialog);
    if (!tpl || !body) return;
    body.replaceChildren(tpl.content.cloneNode(true));
  }

  // Close the mobile menu if it's open.
  if (document.getElementById('site-header')?.classList.contains('open')) document.getElementById('mobile-menu-toggle')?.click();

  dialog.showModal();
  if (name === 'search') {
    const input = $('#site-search-input', dialog) as HTMLInputElement | null;
    input?.focus();
    input?.select();
    renderSearch(input?.value || '');
  }
}

document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;

  const opener = target.closest<HTMLElement>('[data-open-dialog]');
  if (opener) {
    e.preventDefault();
    // Opening one dialog from inside another (e.g. service -> consultation).
    const current = opener.closest('dialog[open]') as HTMLDialogElement | null;
    current?.close();
    openDialog(opener.dataset.openDialog!, opener);
    return;
  }

  if (target.closest('[data-close-dialog]')) {
    (target.closest('dialog') as HTMLDialogElement | null)?.close();
    return;
  }

  // Click on the backdrop (outside the dialog box) closes it.
  if (target instanceof HTMLDialogElement && target.open) {
    const r = target.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) target.close();
  }
});

$$<HTMLDialogElement>('dialog.modal').forEach((d) =>
  d.addEventListener('close', () => {
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
  }),
);

// Ctrl/Cmd + K opens search.
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openDialog('search');
  }
});

/* ---------------- Enquiry forms ---------------- */

$$<HTMLFormElement>('form[data-enquiry]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const root = form.closest('[data-form-root]') as HTMLElement;
    const errorBox = $('[data-form-error]', root);
    const success = $('[data-form-success]', root);
    const button = $('[data-submit]', form) as HTMLButtonElement | null;
    if (!form.reportValidity() || button?.disabled) return;

    const setBusy = (busy: boolean) => {
      if (!button) return;
      button.disabled = busy;
      ($('[data-idle]', button) as HTMLElement).hidden = busy;
      ($('[data-busy]', button) as HTMLElement).hidden = !busy;
    };

    setBusy(true);
    if (errorBox) errorBox.hidden = true;

    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const res = await fetch(`/api/enquiries/${form.dataset.enquiry}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.error || 'Something went wrong. Please try again.');

      // Original quote confirmation names the selected plan.
      const successText = success?.querySelector('[data-success-text]');
      if (form.dataset.enquiry === 'package' && successText && typeof payload.selectedPackage === 'string') {
        const strong = document.createElement('strong');
        strong.className = 'text-accent-text';
        strong.textContent = payload.selectedPackage;
        successText.replaceChildren(
          'Thank you for selecting ',
          strong,
          '. A dedicated Callingdesk Global account manager will review your business requirements and contact you shortly.',
        );
      }

      form.reset();
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.focus();
      }
    } catch (err) {
      if (errorBox) {
        errorBox.textContent =
          err instanceof TypeError ? 'Network error — please check your connection and try again.' : (err as Error).message;
        errorBox.hidden = false;
        errorBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    } finally {
      setBusy(false);
    }
  });
});

// "Send another" buttons inside success panels.
document.addEventListener('click', (e) => {
  const again = (e.target as HTMLElement).closest('[data-form-again]');
  if (!again) return;
  const root = again.closest('[data-form-root]') as HTMLElement;
  const form = $('form', root) as HTMLFormElement;
  ($('[data-form-success]', root) as HTMLElement).hidden = true;
  form.hidden = false;
  (form.querySelector('input:not([type=hidden]):not([tabindex="-1"])') as HTMLInputElement | null)?.focus();
});

/* ---------------- Site search ---------------- */

type SearchEntry = { title: string; kind: string; href: string; text?: string };
let searchIndex: SearchEntry[] | null = null;

function renderSearch(query: string) {
  const list = document.getElementById('site-search-results');
  const empty = document.getElementById('site-search-empty');
  if (!list || !empty) return;
  if (!searchIndex) {
    try {
      searchIndex = JSON.parse(document.getElementById('site-search-index')?.textContent || '[]');
    } catch {
      searchIndex = [];
    }
  }

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = (searchIndex || [])
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const hay = `${title} ${entry.kind} ${entry.text || ''}`.toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return null;
      const score = terms.reduce((s, t) => s + (title.includes(t) ? 3 : 1), 0);
      return { entry, score };
    })
    .filter(Boolean)
    .sort((a, b) => b!.score - a!.score)
    .slice(0, terms.length ? 12 : 8) as { entry: SearchEntry }[];

  list.replaceChildren(
    ...results.map(({ entry }) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = entry.href;
      a.className =
        'flex items-center justify-between gap-4 rounded-xl px-4 py-3 text-fg hover:bg-surface focus:bg-surface focus:outline-none';
      const title = document.createElement('span');
      title.className = 'font-medium';
      title.textContent = entry.title;
      const kind = document.createElement('span');
      kind.className = 'shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-text';
      kind.textContent = entry.kind;
      a.append(title, kind);
      a.addEventListener('click', () => (a.closest('dialog') as HTMLDialogElement | null)?.close());
      li.append(a);
      return li;
    }),
  );
  empty.hidden = results.length > 0;
}

const searchInput = document.getElementById('site-search-input') as HTMLInputElement | null;
searchInput?.addEventListener('input', () => renderSearch(searchInput.value));
searchInput?.addEventListener('keydown', (e) => {
  // In a type="search" input the browser's first Escape only clears the text; close the dialog instead.
  if (e.key === 'Escape') {
    e.preventDefault();
    (searchInput.closest('dialog') as HTMLDialogElement | null)?.close();
    return;
  }
  if (e.key === 'Enter') {
    const first = document.querySelector<HTMLAnchorElement>('#site-search-results a');
    if (first) {
      e.preventDefault();
      first.click();
      window.location.href = first.href;
    }
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    document.querySelector<HTMLAnchorElement>('#site-search-results a')?.focus();
  }
});

/* ---------------- Open FAQ / details targeted by the URL hash ---------------- */

function openHashTarget() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const el = document.getElementById(id);
  if (el instanceof HTMLDetailsElement) el.open = true;
}
openHashTarget();
window.addEventListener('hashchange', openHashTarget);

/* ---------------- Scroll reveal ---------------- */

const revealEls = $$('[data-reveal]');
if ('IntersectionObserver' in window && revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- Statement: light up word by word while it scrolls through ---------- */

const statements = $$('[data-reveal-text]');
if (statements.length) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const words = statements.map((el) => $$('.w', el));
  const update = () => {
    const vh = window.innerHeight;
    statements.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      // 0 when the block's top reaches 85% of the viewport, 1 when its bottom reaches 45%.
      const p = still ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
      const lit = Math.round(p * words[i].length);
      words[i].forEach((w, idx) => w.classList.toggle('on', idx < lit));
    });
  };
  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    },
    { passive: true },
  );
  update();
}

/* ---------- Card spotlight that follows the cursor ---------- */

if (window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $$('[data-spot]').forEach((card) => {
    let pending = false;
    let x = 0;
    let y = 0;
    card.addEventListener(
      'pointermove',
      (e) => {
        const box = card.getBoundingClientRect();
        x = e.clientX - box.left;
        y = e.clientY - box.top;
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
          pending = false;
          card.style.setProperty('--mx', `${x}px`);
          card.style.setProperty('--my', `${y}px`);
        });
      },
      { passive: true },
    );
  });
}
