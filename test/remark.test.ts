import { describe, expect, it } from 'vitest'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkMdx from 'remark-mdx'
import remarkTakeSix from '../src/remark'

async function transform(markdown: string, options?: Parameters<typeof remarkTakeSix>[0]) {
  const processor = unified().use(remarkParse).use(remarkMdx).use(remarkTakeSix, options)
  return processor.run(processor.parse(markdown)) as unknown as Promise<{ children: Array<Record<string, any>> }>
}

const json = '{ "takesix": "1.2", "title": "Shop", "blocks": [] }'

describe('remarkTakeSix', () => {
  it('turns a takesix code block into the component and imports it once', async () => {
    const tree = await transform(`# Title\n\n\`\`\`takesix\n${json}\n\`\`\`\n\n\`\`\`takesix\n${json}\n\`\`\`\n`)
    const types = tree.children.map(c => c.type)
    expect(types).toEqual(['mdxjsEsm', 'heading', 'mdxJsxFlowElement', 'mdxJsxFlowElement'])
    expect(tree.children[0]!.value).toBe("import __TakeSixDiagram from '@takesix/docusaurus/TakeSix'")
    expect(tree.children[2]!.attributes).toEqual([{ type: 'mdxJsxAttribute', name: 'json', value: json }])
  })

  it('passes height, view and theme from the meta', async () => {
    const tree = await transform(`\`\`\`takesix height=600 view=in=api theme="dark"\n${json}\n\`\`\`\n`)
    const element = tree.children[1]!
    expect(element.attributes.map((a: { name: string; value: string }) => [a.name, a.value])).toEqual([
      ['json', json], ['height', '600'], ['view', 'in=api'], ['theme', 'dark'],
    ])
  })

  it('leaves other code blocks and files without diagrams alone', async () => {
    const tree = await transform('```json\n{}\n```\n')
    expect(tree.children.map(c => c.type)).toEqual(['code'])
  })

  it('finds blocks nested in lists and admonitions, and takes another language name', async () => {
    const tree = await transform(`- item\n\n  \`\`\`diagram\n  ${json}\n  \`\`\`\n`, { lang: 'diagram' })
    expect(JSON.stringify(tree)).toContain('mdxJsxFlowElement')
    expect(tree.children[0]!.type).toBe('mdxjsEsm')
  })
})
