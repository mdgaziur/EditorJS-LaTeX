# EditorJS-LaTeX
[![](https://data.jsdelivr.com/v1/package/gh/mdgaziur/EditorJS-LaTeX/badge)](https://www.jsdelivr.com/package/gh/mdgaziur/EditorJS-LaTeX)
Check the example: https://mdgaziur.github.io/EditorJS-LaTeX/example


### LaTeX block support for EditorJS
### Created By: MD Gaziur Rahman Noor

![Screenshot of EditorJS-LaTeX](./screenshot.png)

## Setting Up
Load Editor.js as usual. For a browser build, serve the bundle from this
repository's `dist` directory and load it before initializing the editor:

```html
<script src="/dist/editorjs-latex.bundle-min.js"></script>
```

With a module bundler, install `editorjs-latex` via npm and import it:

```javascript
const EJLaTeX = require('editorjs-latex');
```

Both entry points include KaTeX. The first math block adds the tool and
KaTeX styles to the document once, including the WOFF2 fonts. No extra
KaTeX script, stylesheet links or font hosting are needed.

Register the tool with Editor.js:

```javascript
tools: {
        Math: {
        class: EJLaTeX,
        shortcut: 'CMD+SHIFT+M'
    }, ...
}
```

Custom CSS in the tool config is applied after the default styles:

```javascript
tools: {
        Math: {
        class: EJLaTeX,
        shortcut: 'CMD+SHIFT+M',
        config: {
            css: '.math-input-wrapper { padding: 5px; }'
        }
    }, ...
}
```

If your page already loads the styles, or its Content Security Policy
restricts inline styles or `data:` fonts, set `config: { injectStyles: false }`.
In that case, load KaTeX's `dist/katex.min.css` with its adjacent `fonts/`
directory and the tool's `dist/editorjs-latex.bundle.css` yourself.
`config.css` still adds an inline style if provided.

## Building and testing
Run `npm install`, `npm run build` and `npm test` with Node.js 18 or newer.
The build generates `dist/editorjs-latex.styles.json` for the npm entry
point and embeds it in both browser bundles. Rebuild after changing
`src/style.css` or upgrading KaTeX. See [third-party notices](THIRD_PARTY_NOTICES.txt)
for the KaTeX and font licenses.

## Getting data
The output data of this plugin will look like bellow:

```json
{
    "type" : "Math",
    "data" : {
        "math" : "\\frac{a \\pm b}{(a+b)^2}"
    }
}
```

The "math" item contains the expression. You can use KaTeX to render that in your document.


## Conclusion
If there is any problem or bugs, create an issue in this repository. I'll try my best to help you.
