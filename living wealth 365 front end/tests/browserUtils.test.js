import test from 'node:test';
import assert from 'node:assert/strict';
import {
  readRawStorage,
  writeRawStorage,
  removeStorage,
  readJsonStorage,
  writeJsonStorage,
} from '../src/utils/safeStorage.js';
import { copyText } from '../src/utils/copyText.js';
import { downloadBlob } from '../src/utils/downloadBlob.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('safeStorage: works with normal local/session storage and recovers cleanly when getters throw SecurityError', () => {
  const origWindow = globalThis.window;
  try {
    // 1. Normal storage round-trip
    globalThis.window = {
      localStorage: createMemoryStorage(),
      sessionStorage: createMemoryStorage(),
    };
    assert.equal(writeRawStorage('k1', 'v1'), true);
    assert.equal(readRawStorage('k1'), 'v1');
    assert.equal(writeJsonStorage('obj', { a: 1 }, 'session'), true);
    assert.deepEqual(readJsonStorage('obj', null, 'session'), { a: 1 });
    assert.equal(removeStorage('k1'), true);
    assert.equal(readRawStorage('k1', 'default'), 'default');

    // 2. Corrupted JSON falls back cleanly
    globalThis.window.localStorage.setItem('bad', '{not-json');
    assert.deepEqual(readJsonStorage('bad', { fallback: true }), { fallback: true });

    // 3. Restricted WebView: property access itself throws SecurityError
    const hostileWindow = {};
    Object.defineProperty(hostileWindow, 'localStorage', {
      get() {
        throw new Error('SecurityError: The operation is insecure.');
      },
    });
    Object.defineProperty(hostileWindow, 'sessionStorage', {
      get() {
        throw new Error('SecurityError: The operation is insecure.');
      },
    });
    globalThis.window = hostileWindow;

    assert.equal(readRawStorage('k1', 'th'), 'th');
    assert.equal(writeRawStorage('k1', 'en'), false);
    assert.equal(removeStorage('k1'), false);
    assert.deepEqual(readJsonStorage('obj', [], 'session'), []);
    assert.equal(writeJsonStorage('obj', [1], 'session'), false);
  } finally {
    globalThis.window = origWindow;
  }
});

test('copyText: uses navigator.clipboard first and falls back to execCommand when clipboard throws', async () => {
  const origNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const origDoc = globalThis.document;
  try {
    // 1. Async Clipboard API succeeds
    let written = '';
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        clipboard: {
          writeText: async (txt) => {
            written = txt;
          },
        },
      },
    });
    assert.equal(await copyText('hello world'), true);
    assert.equal(written, 'hello world');

    // 2. Async Clipboard rejects -> falls back to execCommand and restores focus
    let focusRestored = false;
    let appended = false;
    let removed = false;
    let execCalledWith = '';
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        clipboard: {
          writeText: async () => {
            throw new Error('NotAllowedError');
          },
        },
      },
    });
    globalThis.document = {
      activeElement: {
        focus: () => {
          focusRestored = true;
        },
      },
      body: {
        append: () => {
          appended = true;
        },
      },
      createElement: () => ({
        value: '',
        style: { cssText: '' },
        setAttribute: () => {},
        focus: () => {},
        select: () => {},
        setSelectionRange: () => {},
        remove: () => {
          removed = true;
        },
      }),
      execCommand: (cmd) => {
        execCalledWith = cmd;
        return true;
      },
    };

    assert.equal(await copyText('fallback text'), true);
    assert.equal(execCalledWith, 'copy');
    assert.equal(appended, true);
    assert.equal(removed, true);
    assert.equal(focusRestored, true);

    // 3. Both fail -> returns false cleanly
    globalThis.document.execCommand = () => false;
    assert.equal(await copyText('fail text'), false);
  } finally {
    if (origNav) {
      Object.defineProperty(globalThis, 'navigator', origNav);
    } else {
      delete globalThis.navigator;
    }
    globalThis.document = origDoc;
  }
});

test('downloadBlob: appends anchor to body, clicks, removes, and defers URL.revokeObjectURL', async () => {
  const origDoc = globalThis.document;
  const origCreate = URL.createObjectURL;
  const origRevoke = URL.revokeObjectURL;
  try {
    let appended = false;
    let clicked = false;
    let removed = false;
    let revokedUrl = null;

    URL.createObjectURL = () => 'blob:test-url-123';
    URL.revokeObjectURL = (u) => {
      revokedUrl = u;
    };
    globalThis.document = {
      body: {
        appendChild: () => {
          appended = true;
        },
      },
      createElement: () => ({
        href: '',
        download: '',
        style: {},
        click: () => {
          clicked = true;
        },
        remove: () => {
          removed = true;
        },
      }),
    };

    downloadBlob(new Blob(['{}']), 'test.json', 20);
    assert.equal(appended, true);
    assert.equal(clicked, true);
    assert.equal(removed, true);
    assert.equal(revokedUrl, null, 'must NOT revoke synchronously before WebKit download handoff');

    await new Promise((r) => setTimeout(r, 40));
    assert.equal(revokedUrl, 'blob:test-url-123');
  } finally {
    globalThis.document = origDoc;
    URL.createObjectURL = origCreate;
    URL.revokeObjectURL = origRevoke;
  }
});
