import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react'
import BrowserOnly from '@docusaurus/BrowserOnly'
import useBaseUrl from '@docusaurus/useBaseUrl'
import { useColorMode } from '@docusaurus/theme-common'
import { formatIssues, parseDocument, parseViewAddress, type TakeSixDocument } from '@takesix/core'
import './style.css'

// A TakeSix diagram in a Docusaurus page. The server renders an empty box of
// the final size; the viewer loads in the browser only, so the static build
// never touches it. The colour follows the site's light/dark switch.

export interface TakeSixProps {
  /** A .takesix.json file: a path on the site ("/diagrams/arch.takesix.json", from static/) or a full URL. */
  src?: string
  /** The diagram itself: an object (`import arch from './arch.takesix.json'`) … */
  document?: TakeSixDocument | object
  /** … or its JSON text (what ```takesix code blocks pass). */
  json?: string
  /** Height of the box, a CSS length or a number of pixels. Default 480. */
  height?: string | number
  /** The screen to open, e.g. "in=api". */
  view?: string
  /** Fix the theme instead of following the site: "light" or "dark". */
  theme?: 'light' | 'dark'
  className?: string
}

const Viewer = lazy(async () => ({ default: (await import('@takesix/react')).TakeSix }))

type Loaded = { document: TakeSixDocument } | { error: string } | null

function read(text: string): Loaded {
  const result = parseDocument(text)
  if (result.ok) return { document: result.document }
  return { error: `This diagram cannot be shown:\n${formatIssues(result.issues.filter(i => i.severity === 'error'))}` }
}

function useDiagram(src: string | undefined, document: object | undefined, json: string | undefined): Loaded {
  const url = useBaseUrl(src ?? '')
  const [loaded, setLoaded] = useState<Loaded>(null)
  useEffect(() => {
    if (document) return setLoaded(read(JSON.stringify(document)))
    if (json !== undefined) return setLoaded(read(json))
    if (!src) return setLoaded({ error: 'No diagram: give the TakeSix component src, document or json.' })
    const controller = new AbortController()
    setLoaded(null)
    fetch(url, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`${response.status} ${response.statusText}`.trim())
        setLoaded(read(await response.text()))
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setLoaded({ error: `Cannot load ${src}: ${e instanceof Error ? e.message : String(e)}` })
      })
    return () => controller.abort()
  }, [src, url, document, json])
  return loaded
}

function Diagram({ src, document, json, view, theme }: TakeSixProps) {
  const { colorMode } = useColorMode()
  const loaded = useDiagram(src, document, json)
  // The reader moves between screens; `view` only says where to start
  const [screen, setScreen] = useState(() => (view ? parseViewAddress(`#${view}`) : null))
  if (!loaded) return null
  if ('error' in loaded) return <pre className="takesix-docusaurus__error" role="alert">{loaded.error}</pre>
  return (
    <Suspense fallback={null}>
      <Viewer
        className="takesix-docusaurus__viewer"
        document={loaded.document}
        theme={theme ?? colorMode}
        view={screen}
        onViewChange={setScreen}
      />
    </Suspense>
  )
}

/** A TakeSix diagram: from a file (`src`), an imported object (`document`) or JSON text (`json`). */
export default function TakeSix(props: TakeSixProps) {
  // A bare number, also as text from a code block's meta, means pixels
  const height = props.height === undefined ? '480px' : /^\d+(\.\d+)?$/.test(String(props.height)) ? `${props.height}px` : String(props.height)
  const style: CSSProperties = { height }
  return (
    <div className={['takesix-docusaurus', props.className].filter(Boolean).join(' ')} style={style}>
      <BrowserOnly>{() => <Diagram {...props} />}</BrowserOnly>
    </div>
  )
}
