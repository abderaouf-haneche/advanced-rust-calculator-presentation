import test from 'node:test';
import assert from 'node:assert/strict';

import { applyTranslations } from '../src/i18n.js';

class FakeElement {
  constructor(dataset = {}) {
    this.nodeType = 1;
    this.dataset = dataset;
    this.children = [];
    this.innerHTML = '';
    this.attributes = {};
  }

  matches(selector) {
    return selector.split(',').some((part) => {
      const normalized = part.trim();
      if (normalized === '[data-i18n]') return this.dataset.i18n !== undefined;
      if (normalized === '[data-i18n-html]') return this.dataset.i18nHtml !== undefined;
      if (normalized === '[data-i18n-attr]') return this.dataset.i18nAttr !== undefined;
      return false;
    });
  }

  querySelectorAll(selector) {
    return this.children.filter((child) => child.matches(selector));
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }
}

test('translates a root element and its descendants', () => {
  const button = new FakeElement({ i18n: 'ctl.copy' });
  const root = new FakeElement({ i18n: 'ctl.copied', i18nAttr: 'aria-label:ctl.copyAria' });
  root.children.push(button);

  applyTranslations(root);

  assert.equal(root.innerHTML, 'تم النسخ');
  assert.equal(root.attributes['aria-label'], 'نسخ الأمر إلى الحافظة');
  assert.equal(button.innerHTML, 'نسخ');
});
