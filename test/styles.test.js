const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { JSDOM } = require('jsdom');

// Importing the npm entry point must not require a browser.
const EJLaTeX = require('..');

for (const entry of ['npm', 'editorjs-latex.bundle.js', 'editorjs-latex.bundle-min.js']) {
    test(entry + ' renders styled math without external assets', (t) => {
        const dom = new JSDOM('<!doctype html>', { runScripts: 'outside-only' });
        const { window } = dom;
        const { document } = window;
        global.document = document;
        t.after(() => {
            delete global.document;
            window.close();
        });

        if (entry !== 'npm') {
            window.eval(fs.readFileSync(path.join(__dirname, '../dist', entry), 'utf8'));
        }
        const Tool = entry === 'npm' ? EJLaTeX : window.EJLaTeX;
        const data = { math: '\\frac{1}{2}' };
        new Tool({ data, config: { injectStyles: false } }).render();
        assert.equal(document.head.querySelector('style'), null);

        const block = new Tool({ data });
        const wrapper = block.render();
        document.body.appendChild(wrapper);
        assert.ok(wrapper.querySelector('.katex .mfrac'));
        assert.equal(block.save(wrapper).math, data.math);
        assert.equal(window.getComputedStyle(wrapper).display, 'flex');
        // jsdom does not expand KaTeX's font shorthand into fontFamily.
        const katex = wrapper.querySelector('.katex');
        assert.doesNotMatch(window.getComputedStyle(katex).fontFamily, /KaTeX_Math/i);

        new Tool({ data }).render();
        assert.equal(document.head.querySelectorAll('style').length, 1);
        assert.equal(document.head.querySelectorAll('link, script').length, 0);
        const css = document.head.querySelector('style').textContent;
        assert.ok(/\.katex\{[^}]*KaTeX_Main/.test(css));
        assert.ok(css.includes('@font-face'));
        const urls = Array.from(css.matchAll(/url\(([^)]+)\)/g), match => match[1]);
        const fontDir = path.join(path.dirname(require.resolve('katex')), 'fonts');
        const fonts = fs.readdirSync(fontDir).filter(name => name.endsWith('.woff2'));
        assert.equal(urls.length, fonts.length);
        for (const name of fonts) {
            const font = fs.readFileSync(path.join(fontDir, name), 'base64');
            assert.ok(urls.includes('data:font/woff2;base64,' + font), name);
        }

        const config = { css: '.math-input-wrapper { padding: 12px; }' };
        new Tool({ data, config }).render();
        assert.equal(window.getComputedStyle(wrapper).padding, '12px');
    });
}
