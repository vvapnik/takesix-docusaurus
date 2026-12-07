import type { Code, Root, RootContent } from 'mdast'

// Turns ```takesix code blocks in MDX into <TakeSix json="…" />, and imports
// the component once per file. The JSON is checked in the browser, where the
// component shows what to fix; the build never fails on a diagram.

const COMPONENT = '__TakeSixDiagram'
const SOURCE = '@takesix/docusaurus/TakeSix'

export interface RemarkTakeSixOptions {
  /** Code block language to look for. Default "takesix". */
  lang?: string
}

type Node = { type: string; children?: Node[] } & Record<string, unknown>

function importNode(): RootContent {
  const value = `import ${COMPONENT} from '${SOURCE}'`
  return {
    type: 'mdxjsEsm',
    value,
    data: {
      estree: {
        type: 'Program',
        sourceType: 'module',
        body: [
          {
            type: 'ImportDeclaration',
            specifiers: [{ type: 'ImportDefaultSpecifier', local: { type: 'Identifier', name: COMPONENT } }],
            source: { type: 'Literal', value: SOURCE, raw: `'${SOURCE}'` },
          },
        ],
      },
    },
  } as unknown as RootContent
}

function diagramNode(code: Code): RootContent {
  // The meta after the language, e.g. ```takesix height=600 view=in=api
  const attributes = [{ type: 'mdxJsxAttribute', name: 'json', value: code.value }]
  for (const [, name, value] of (code.meta ?? '').matchAll(/(height|view|theme)=("[^"]*"|\S+)/g)) {
    attributes.push({ type: 'mdxJsxAttribute', name: name!, value: value!.replace(/^"|"$/g, '') })
  }
  return { type: 'mdxJsxFlowElement', name: COMPONENT, attributes, children: [] } as unknown as RootContent
}

/** remark plugin for Docusaurus (MDX): ```takesix code blocks become diagrams. */
export default function remarkTakeSix(options: RemarkTakeSixOptions = {}) {
  const lang = options.lang ?? 'takesix'
  return (tree: Root) => {
    let found = false
    const walk = (node: Node) => {
      if (!node.children) return
      node.children = node.children.map(child => {
        if (child.type === 'code' && (child as unknown as Code).lang === lang) {
          found = true
          return diagramNode(child as unknown as Code) as unknown as Node
        }
        walk(child)
        return child
      })
    }
    walk(tree as unknown as Node)
    if (found) tree.children.unshift(importNode())
  }
}
