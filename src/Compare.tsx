import { useRef, useState } from 'react'
import { ArrowLeftRight, BookOpenCheck, Calculator, ChevronDown, CircleCheck, ClipboardList, FileSearch, Fingerprint, Link2, ListChecks, PackageCheck, Scale, ScanLine } from 'lucide-react'
import { checks, docCodes, docs, docNames, invoiceTotals, packingEditions, pairs, resultFor, type CheckId, type Doc, type PageNumber, type MatchDecision, type Snapshot } from './fixture'
import { SourcePane, sourceTarget, type Source } from './Paper'
import { Counts, Modal, PairLabel, StatusLabel } from './ui'

const icons = { style: ArrowLeftRight, arithmetic: Calculator, packing: PackageCheck, weights: Scale }
type Reading = { label: string; value: string; unit?: string; source: Source | 'breakdown'; ref: string }

function finding(check: CheckId, snapshot: Snapshot, confirmed: boolean): { title: string; readings: Reading[]; note: string } {
  const pair = pairs[snapshot]
  const pack = packingEditions[pair.packing]
  const unclear = snapshot === 'unreadable'
  switch (check) {
    case 'style': return { title: 'Navy rib tee · PO 7402', readings: [
      { label: 'Invoiced', value: '600', unit: 'pcs', source: { doc: 'invoice', page: 1, target: 'I3' }, ref: 'CI p1 · I3' },
      { label: 'Packed', value: pack.navy, unit: unclear ? undefined : 'pcs', source: { doc: 'packing', page: 2, target: 'navy' }, ref: 'PL p2 · Subtotal' },
    ], note: !confirmed ? 'The style codes differ. Verify the buyer’s cross-reference before comparing these quantities.' : unclear ? 'Page 2 obscures the carton-60 quantity and navy subtotal. Dispatch must supply a legible replacement.' : snapshot === 'corrected' ? 'Cartons 36–59 hold 576 pieces. The corrected carton 60 adds 24, bringing the navy subtotal to 600.' : 'Cartons 36–59 account for 576 pieces. Carton 60 adds 12, leaving the packing list 12 pieces below the invoice.' }
    case 'arithmetic': return { title: 'Invoice grand total', readings: [
      { label: 'Printed total', value: invoiceTotals[pair.invoice].replace('.00', ''), unit: 'USD', source: { doc: 'invoice', page: 2, target: 'grand' }, ref: 'CI p2 · Total' },
      { label: 'Calculated total', value: '13,200', unit: 'USD', source: 'breakdown', ref: 'CI pp1–2 · I1–I6 and adjustments' },
    ], note: 'Six line extensions total USD 13,224. Subtract the USD 24 discount and add USD 0 in charges. ' + (pair.invoice === 'v1' ? 'The printed total is USD 100 high.' : 'The revised printed total agrees with USD 13,200.') }
    case 'packing': return { title: 'Carton detail and packing totals', readings: [
      { label: 'Row total', value: unclear ? 'Unverified' : pack.pieces, unit: unclear ? undefined : 'pcs', source: 'breakdown', ref: 'PL pp1–2 · P1–P7' },
      { label: 'Printed total', value: pack.pieces, unit: 'pcs', source: { doc: 'packing', page: 2, target: 'pieces' }, ref: 'PL p2 · Total pieces' },
    ], note: unclear ? 'The total is legible, but P4 and the navy subtotal are unreadable. The printed footer alone cannot verify the row sum.' : 'Rows P1–P7 cover cartons 01–88 and total ' + pack.pieces + ' pieces within the packing list. The Style and quantity check compares those quantities with the invoice.' }
    case 'weights': return { title: 'Carton and weight summaries', readings: [
      { label: 'Invoice footer', value: '88', unit: 'cartons', source: { doc: 'invoice', page: 2, target: 'weights' }, ref: 'CI p2 · Footer' },
      { label: 'Packing footer', value: '88', unit: 'cartons', source: { doc: 'packing', page: 2, target: 'weights' }, ref: 'PL p2 · Footer' },
    ], note: 'Both page-2 footers agree on carton count and recorded shipment weights.' }
  }
}

function referenceLinks(check: CheckId): [string, Source][] {
  switch (check) {
    case 'style': return [['I3 · Invoice line', { doc: 'invoice', page: 1, target: 'I3' }], ['P3 · Cartons 36–59', { doc: 'packing', page: 1, target: 'P3' }], ['P4 · Carton 60', { doc: 'packing', page: 2, target: 'P4' }]]
    case 'arithmetic': return [['I1–I3 · Page 1', { doc: 'invoice', page: 1, target: 'lines' }], ['I4–I6 · Page 2', { doc: 'invoice', page: 2, target: 'lines' }], ['Discount', { doc: 'invoice', page: 2, target: 'discount' }], ['Grand total', { doc: 'invoice', page: 2, target: 'grand' }]]
    case 'packing': return [['P1–P3 · Page 1', { doc: 'packing', page: 1, target: 'lines' }], ['P4 · Carton 60', { doc: 'packing', page: 2, target: 'P4' }], ['Navy subtotal', { doc: 'packing', page: 2, target: 'navy' }], ['Printed total', { doc: 'packing', page: 2, target: 'pieces' }]]
    case 'weights': return [['Invoice footer', { doc: 'invoice', page: 2, target: 'weights' }], ['Packing footer', { doc: 'packing', page: 2, target: 'weights' }]]
  }
}
// Each row is a scripted reading with a link back to the printed evidence.
function calculationRows(doc: Doc, snapshot: Snapshot): [string, string, PageNumber, string][] {
  if (doc === 'invoice') return [
    ['I1–I3 · Page 1', '2,040 + 2,340 + 2,880', 1, 'lines'],
    ['I4–I6 · Page 2', '1,980 + 2,160 + 1,824', 2, 'lines'],
    ['Merchandise subtotal', '13,224', 2, 'subtotal'],
    ['Discount', '−24', 2, 'discount'], ['Other charges', '+0', 2, 'charges'],
  ]
  const pack = packingEditions[pairs[snapshot].packing]
  return [
    ['P1–P3 · Page 1', '480 + 360 + 576', 1, 'lines'],
    ['P4–P7 · Page 2', pack.row + ' + 240 + 300 + 192', 2, 'lines'],
    ['Navy subtotal · P3 + P4', pack.navy, 2, 'navy'],
    ['Printed shipment total', pack.pieces, 2, 'pieces'],
  ]
}

function defaultSources(check: CheckId): Record<Doc, Source> {
  function source(doc: Doc): Source {
    const page = check === 'weights' || (check === 'arithmetic' && doc === 'invoice') || (check === 'packing' && doc === 'packing') ? 2 : 1
    return { doc, page, target: sourceTarget(check, doc, page) }
  }
  return { invoice: source('invoice'), packing: source('packing') }
}
interface Props {
  snapshot: Snapshot; confirmed: boolean; match: MatchDecision; setMatch: (value: MatchDecision) => void
  check: CheckId; selectCheck: (check: CheckId) => void; resolve: () => void; inspect: (source: Source) => void
}
export default function Compare(props: Props) {
  const { check, selectCheck, snapshot, confirmed, resolve } = props
  return <>
    <header className="view-heading"><div><p className="eyebrow"><ScanLine />Fictional shipment EC-026 <i>/</i> Compare</p><h1>Compare documents</h1><PairLabel snapshot={snapshot} /></div>
      <button className="btn primary" onClick={resolve}><ListChecks />Review findings</button></header>
    <div className="workbench">
      <aside className="check-rail"><div className="rail-title"><h2>Consistency checks</h2><span>4</span></div>
        <div className="check-options">{checks.map(item => { const Icon = icons[item.id]; return <button key={item.id} aria-pressed={item.id === check} onClick={() => selectCheck(item.id)}>
          <Icon /><span><strong>{item.title}</strong><StatusLabel status={resultFor(snapshot, confirmed, item.id)} /></span></button> })}</div>
        <div className="rail-foot"><ClipboardList /><div><strong>Current review</strong><Counts snapshot={snapshot} confirmed={confirmed} /></div></div>
      </aside>
      <label className="mobile-check"><span>Consistency check</span><div><select value={check} onChange={e => selectCheck(e.target.value as CheckId)}>{checks.map(item =>
        <option key={item.id} value={item.id}>{item.title} · {resultFor(snapshot, confirmed, item.id)}</option>)}</select><ChevronDown /></div></label>
      <div className="evidence-area"><Evidence key={check} {...props} /></div>
    </div>
  </>
}

function Evidence({ check, snapshot, confirmed, match, setMatch, inspect }: Props) {
  const [sources, setSources] = useState(() => defaultSources(check))
  const [active, setActive] = useState<Doc>(check === 'packing' ? 'packing' : 'invoice')
  const [jumps, setJumps] = useState({ invoice: 0, packing: 0 })
  const [matchOpen, setMatchOpen] = useState(false)
  const [locationNote, setLocationNote] = useState('')
  const sourceArea = useRef<HTMLDivElement>(null)
  const breakdown = useRef<HTMLElement>(null)
  const singleDoc: Doc | null = check === 'arithmetic' ? 'invoice' : check === 'packing' ? 'packing' : null
  const content = finding(check, snapshot, confirmed)
  const status = resultFor(snapshot, confirmed, check)
  function locate(source: Source) {
    setSources(old => ({ ...old, [source.doc]: source }))
    setActive(source.doc)
    setJumps(old => ({ ...old, [source.doc]: old[source.doc] + 1 }))
    setLocationNote(docNames[source.doc] + ', page ' + source.page + ', ' + source.target + ' highlighted.')
    sourceArea.current?.querySelector('[data-pane="' + source.doc + '"]')?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }
  function pageTo(doc: Doc, page: PageNumber) {
    setSources(old => ({ ...old, [doc]: { doc, page, target: sourceTarget(check, doc, page), scrollToTarget: false } }))
  }
  return <>
    <div className="finding-title"><div><p className="eyebrow">Simulated finding</p><h2>{content.title}</h2></div><StatusLabel status={status} /></div>
    <div className="reading-pair">{content.readings.map(reading => <button key={reading.label} onClick={() => {
        if (reading.source !== 'breakdown') return locate(reading.source)
        breakdown.current?.focus({ preventScroll: true })
        breakdown.current?.scrollIntoView({ block: 'center' })
      }} title={'Show source for ' + reading.label.toLowerCase()}>
      <span className="reading-label">{reading.label}</span><strong>{reading.value} <small>{reading.unit}</small></strong>
      {check === 'weights' && <span className="weight-readings"><span>476.0 kg net</span><span>520.0 kg gross</span></span>}
      <span className="reading-ref"><Link2 />{reading.ref}</span>
    </button>)}<span className="reading-divider"><ArrowLeftRight /></span></div>
    <div className="finding-note">{status === 'Conflict' && <strong className="difference conflict">{check === 'arithmetic' ? 'USD 100 difference' : '12-piece difference'}</strong>}{!confirmed && check === 'style' && pairs[snapshot].packing === 'v1' && <strong className="difference">12-piece difference if matched</strong>}<p>{content.note}</p></div>
    {check === 'style' && <div className="alias-review"><Fingerprint /><div><span id="match-title">T31 / R31 style match</span><strong id="match-decision">{match}</strong></div>
      <button className="alias-action" aria-labelledby="match-action match-title" aria-describedby="match-decision" onClick={() => setMatchOpen(true)}><span id="match-action">Review match</span></button></div>}
    <div className="source-area" ref={sourceArea}><div className="sources-heading"><h3>Source evidence</h3><span><FileSearch />{check === 'arithmetic' ? 'Invoice check' : check === 'packing' ? 'Packing-list check' : 'Aligned excerpts'}</span></div>
      <div className="source-links" aria-label="Jump to source">{referenceLinks(check).map(([label, source]) =>
        <button key={label} onClick={() => locate(source)} title={docCodes[source.doc] + ' · Page ' + source.page}><Link2 />{label}</button>)}</div>
      {!singleDoc && <div className="mobile-doc-tabs" aria-label="Source document">{docs.map(doc => <button key={doc} aria-pressed={doc === active} onClick={() => setActive(doc)}>{docNames[doc]}</button>)}</div>}
      <div className="pane-pair">{(singleDoc ? [singleDoc] : docs).map(doc => <div data-pane={doc} className={'pane-slot' + (active === doc ? ' active' : '')} key={doc}>
        <SourcePane source={{ ...sources[doc], agreed: status === 'Agrees' }} snapshot={snapshot} setPage={page => pageTo(doc, page)} open={inspect} jump={jumps[doc]} /></div>)}
        {singleDoc && <section className="calculation" tabIndex={-1} ref={breakdown}><h3>Calculation breakdown</h3>
          <p>{singleDoc === 'invoice' ? 'CI pp1–2 · I1–I6 and adjustments · USD' : 'PL pp1–2 · P1–P7 · Pieces'}</p>
          {calculationRows(singleDoc, snapshot).map(([label, value, page, target]) => <button key={label} onClick={() => locate({ doc: singleDoc, page, target })}><span><Link2 />{label}</span><strong>{value}</strong></button>)}
          <div className="calc-result" data-status={status}><span>{singleDoc === 'invoice' ? 'Calculated total' : 'Row total'}</span><strong>{singleDoc === 'invoice' ? 'USD 13,200' : snapshot === 'unreadable' ? 'Unverified' : packingEditions[pairs[snapshot].packing].pieces + ' pcs'}</strong></div>
        </section>}</div>
      <div className="sr-only" role="status">{locationNote}</div>
    </div>
    {matchOpen && <Modal title="Review the style match" meta="Simulated match · PO 7402" close={() => setMatchOpen(false)}>
      <div className="modal-body"><div className="alias-lines"><div><small>CI p1 · I3</small><strong>T31 Rib tee, navy</strong></div><div><small>PL pp1–2 · P3 and P4</small><strong>Navy rib top / R31</strong></div></div>
        <p>The proposed match shares a purchase order, colour and garment description. The style codes differ.</p>
        <div className="note-block"><BookOpenCheck /><div><strong>Buyer’s style cross-reference</strong><p>“PO 7402, T31 corresponds to factory R31, navy, all sizes.”</p><small>Fictional reviewer note · Documentation officer</small></div></div>
        <p>Confirm that this note covers both packing rows, or reject the proposed match and leave it in manual review.</p>
        <div className="action-row"><button className="btn secondary" onClick={() => { setMatch('Rejected'); setMatchOpen(false) }}>Reject match</button><button className="btn primary" onClick={() => { setMatch('Confirmed'); setMatchOpen(false) }}><CircleCheck />Confirm match</button></div>
      </div></Modal>}
  </>
}

