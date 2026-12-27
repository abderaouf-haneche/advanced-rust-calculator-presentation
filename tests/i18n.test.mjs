import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyTranslations, setLang } from '../src/i18n.js';

function element(dataset = {}, children = []) {
  return {
    dataset, children, innerHTML: '', attrs: {},
    matches(selector) {
      return selector === '[data-i18n-attr]' ? !!this.dataset.i18nAttr : !!(this.dataset.i18n || this.dataset.i18nHtml);
    },
    querySelectorAll(selector) { return this.children.filter((child) => child.matches(selector)); },
    setAttribute(name, value) { this.attrs[name] = value; },
  };
}

test('translates the root and descendants, including attributes, in both languages', () => {
  const child = element({ i18n: 'ctl.copy' });
  const button = element({ i18n: 'ctl.copied', i18nAttr: 'aria-label:ctl.copyAria' });
  const container = element({}, [child]);
  const saved = new Map([['rustcalc.lang', 'en'], ['rustcalc.theme', 'dark']]);
  globalThis.localStorage = { getItem: (k) => saved.get(k), setItem: (k, v) => saved.set(k, v) };
  globalThis.document = { documentElement: {}, querySelectorAll: () => [], querySelector: () => null };
  try {
    for (const [lang, copied, copy] of [['en', 'Copied', 'Copy'], ['ar', 'تم النسخ', 'نسخ']]) {
      setLang(lang, { persist: false });
      applyTranslations(button);
      applyTranslations(container);
      assert.equal(button.innerHTML, copied);
      assert.equal(child.innerHTML, copy);
      assert.ok(button.attrs['aria-label']);
      button.dataset.i18n = 'ctl.copy';
      applyTranslations(button);
      assert.equal(button.innerHTML, copy);
      button.dataset.i18n = 'ctl.copied';
    }
    assert.equal(saved.get('rustcalc.lang'), 'en');
    assert.equal(saved.get('rustcalc.theme'), 'dark');
  } finally {
    delete globalThis.document;
    delete globalThis.localStorage;
  }
});
