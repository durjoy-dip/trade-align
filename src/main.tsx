import { createRoot } from 'react-dom/client'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import Documents, { type Selection } from './Documents'
import Compare from './Compare'
import Resolve from './Resolve'
import { SourceDialog, type Source } from './Paper'
import { checks, pairs, reviewCounts, type CheckId, type MatchDecision, type Snapshot, type View } from './fixture'
import { Footer, Header, Modal } from './ui'
import './style.css'
import './review.css'
import './responsive.css'

function readRoute(): { view: View; check: CheckId } {
  const [name, id] = location.hash.slice(1).split('/')
  const view = name === 'compare' ? 'Compare' : name === 'resolve' ? 'Resolve' : 'Documents'
  return { view, check: checks.find(item => item.id === id)?.id ?? 'style' }
}
function App() {
  const [route, setRoute] = useState(readRoute)
  const [snapshot, setSnapshot] = useState<Snapshot>('initial')
  const [match, setMatch] = useState<MatchDecision>('Pending')
  const confirmed = match === 'Confirmed'
  const [selected, setSelected] = useState<Selection>({ invoice: true, packing: true })
  const [source, setSource] = useState<Source | null>(null)
  const [restartOpen, setRestartOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [generation, setGeneration] = useState(0)
  const main = useRef<HTMLElement>(null)
  const firstVisit = useRef(true)
  const lastCheck = useRef<CheckId>(route.check)
  const ready = selected.invoice && selected.packing
  const view = ready ? route.view : 'Documents'

  useEffect(() => {
    function sync() {
      setRoute(readRoute())
      setSource(null)
      setRestartOpen(false)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (view === 'Compare') lastCheck.current = route.check
  }, [view, route.check])
  useLayoutEffect(() => {
    document.title = 'TradeAlign · ' + view
    if (firstVisit.current) {
      firstVisit.current = false
      return
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    main.current?.focus({ preventScroll: true })
  }, [view, generation])

  function go(dest: View, check: CheckId = lastCheck.current) {
    if (dest !== 'Documents' && !ready) {
      setMessage('Select both sample documents to continue.')
      document.querySelector('.file-section')?.scrollIntoView({ block: 'center' })
      document.querySelector<HTMLInputElement>('.file-selection input:not(:checked)')?.focus({ preventScroll: true })
      return
    }
    const hash = '#' + dest.toLowerCase() + (dest === 'Compare' && check !== 'style' ? '/' + check : '')
    if (location.hash !== hash) {
      history.pushState(null, '', hash)
      setRoute(readRoute())
    }
  }
  function select(doc: keyof Selection, on: boolean) {
    if (route.view !== 'Documents') location.hash = 'documents'
    setSelected(old => ({ ...old, [doc]: on }))
  }
  function restart() {
    setSnapshot('initial')
    setMatch('Pending')
    setSelected({ invoice: true, packing: true })
    setSource(null)
    setRestartOpen(false)
    setGeneration(old => old + 1)
    lastCheck.current = 'style'
    go('Documents')
    setMessage('Sample restarted with invoice v1 and packing list v1.')
  }
  return <><a className="skip-link" href="#workspace" onClick={event => { event.preventDefault(); main.current?.focus() }}>Skip to workspace</a>
    <Header view={view} go={go} /><main id="workspace" ref={main} tabIndex={-1} className={'main ' + view.toLowerCase()} key={generation}>
      {view === 'Documents' && <Documents snapshot={snapshot} selected={selected} select={select} compare={() => go('Compare', 'style')} inspect={setSource} />}
      {view === 'Compare' && <Compare snapshot={snapshot} confirmed={confirmed} match={match} setMatch={value => { setMatch(value); setMessage(value === 'Confirmed' ? 'Style match confirmed. Sample findings updated.' : 'Style match left in manual review.') }}
        check={route.check} selectCheck={check => go('Compare', check)} resolve={() => go('Resolve')} inspect={setSource} />}
      {view === 'Resolve' && <Resolve snapshot={snapshot} confirmed={confirmed} apply={value => {
        setSnapshot(value)
        const outcome = reviewCounts(value, confirmed).map(item => item.text).join(', ')
        setMessage('Simulated rerun complete. Invoice ' + pairs[value].invoice + ', packing list ' + pairs[value].packing + '. ' + outcome + '.')
      }} compare={check => go('Compare', check)} inspect={setSource} />}
      <Footer restart={() => setRestartOpen(true)} />
    </main>
    <div className="sr-only" role="status" aria-live="polite">{message}</div>
    {source && <SourceDialog source={source} snapshot={source.edition ?? snapshot} close={() => setSource(null)} />}
    {restartOpen && <Modal title="Restart sample shipment?" meta="EC-026" close={() => setRestartOpen(false)}>
      <div className="modal-body"><p>Return to the original invoice and packing list. Your review choices for this demonstration will reset.</p>
        <div className="action-row"><button className="btn secondary" onClick={() => setRestartOpen(false)}>Keep reviewing</button><button className="btn primary" onClick={restart}><RotateCcw />Restart sample</button></div>
      </div></Modal>}
  </>
}
createRoot(document.getElementById('root')!).render(<App />)

