# TakeSix for Docusaurus

[TakeSix](https://takesix.vapnik.de/) diagrams on a [Docusaurus](https://docusaurus.io/) site: an MDX component and ` ```takesix ` code blocks. TakeSix is an open format that lets an AI agent answer with a diagram you can click into: at most six blocks per screen, and any block opens into up to six more.

- Works with the static build: the server renders an empty box of the right size, the diagram appears in the browser.
- Follows the site's light/dark switch.
- Files from `static/`, files next to the page, or JSON right in the Markdown.

## Install

```bash
npm install @takesix/docusaurus
```

For code blocks, add the remark plugin to the content you write diagrams in, in `docusaurus.config.js`:

```js
import remarkTakeSix from '@takesix/docusaurus/remark'

export default {
  presets: [
    ['classic', {
      docs: { remarkPlugins: [remarkTakeSix] },
      blog: { remarkPlugins: [remarkTakeSix] },
      pages: { remarkPlugins: [remarkTakeSix] },
    }],
  ],
}
```

The component needs no setup.

## Use

**A code block** (with the remark plugin):

````markdown
```takesix height=400
{
  "takesix": "1.3",
  "title": "Online shop",
  "blocks": [
    { "id": "web", "at": "A1:B2", "title": "Web app" },
    { "id": "api", "at": "C1:D2", "title": "API" }
  ]
}
```
````

**A file in `static/`:**

```mdx
import TakeSix from '@takesix/docusaurus/TakeSix'

<TakeSix src="/diagrams/architecture.takesix.json" />
```

**A file next to the page:**

```mdx
import TakeSix from '@takesix/docusaurus/TakeSix'
import architecture from './architecture.takesix.json'

<TakeSix document={architecture} height={600} />
```

## Options

| Prop | Code block meta | What it does |
|---|---|---|
| `src` | | A `.takesix.json` file: a path on the site (base URL added) or a full URL. |
| `document` | | The diagram as an object, e.g. an imported JSON file. |
| `json` | the block's text | The diagram as JSON text. |
| `height` | `height=600` | Height of the box: pixels, or any CSS length (`70vh`). Default 480. |
| `view` | `view=in=api` | The screen to open: `in=<block>` inside a block, `at=<block>` its level with the block outlined. |
| `theme` | `theme=dark` | `light` or `dark` instead of following the site. |

A diagram that cannot be shown says what to fix in its box; the build does not fail on it.

## Example

[`example/`](example) is a small Docusaurus site with all three ways and a broken diagram.

## License

MIT. This project is developed with the help of [Claude Code](https://claude.com/claude-code) (Anthropic).
