import { useLayoutEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeftRight, BookOpen, Check, CheckCheck, CircleCheck, ClipboardCheck, FileClock, FileText, GitPullRequest, History, ListChecks, Package, RotateCw, UserRound } from 'lucide-react'
import { checks, pairs, resultFor, type PageNumber, type CheckId, type MatchDecision, type Snapshot } from './fixture'
import { Pager, Paper, type Source } from './Paper'
import { Counts, Modal, PairLabel, StatusLabel, Tick } from './ui'

type Revision = Exclude<Snapshot, 'initial'>
const revisions: Record<Revision, { title: string; owner: string; rows: string[][]; note: string; confirmation: string }> = {
  invoiceFixed: {
    title: 'Revised commercial invoice', owner: 'Commercial team · Invoice issuer',
    rows: [['Grand total · CI p2', 'USD 13,300.00', 'USD 13,200.00']],
    note: 'The issuer corrected the printed grand total. The six line amounts, USD 24 discount and USD 0 other charges carry forward.',
    confirmation: 'I reviewed the revised invoice total',
  },
  corrected: {
    title: 'Corrected packing list', owner: 'Factory dispatch · Packing-list issuer',
    rows: [['Carton 60 · P4', '1 DZ / 12 pcs', '2 DZ / 24 pcs'], ['Navy subtotal', '588 pcs', '600 pcs'], ['Shipment total', '2,160 pcs', '2,172 pcs']],
    note: 'Dispatch checked the packing tally and confirmed 24 pieces in carton 60. The issuer supplied a legible page 2 with the revised row and subtotals.',
    confirmation: 'I reviewed P4, the navy subtotal and shipment total',
  },
  unreadable: {
    title: 'Unreadable replacement', owner: 'Factory dispatch · Packing-list issuer',
    rows: [['Carton 60 · P4', '1 DZ / 12 pcs', 'Illegible'], ['Navy subtotal', '588 pcs', 'Illegible'], ['Shipment footer', '2,160 pcs', '2,172 pcs']],
    note: 'In this alternative, dispatch confirmation is outstanding. The replacement footer is readable, but the carton-60 quantity, row pieces and navy subtotal are obscured.',
    confirmation: 'I reviewed the missing evidence on page 2',
  },
}

function RevisionDialog({ revision, close, apply }: { revision: Revision; close: () => void; apply: (revision: Revision) => void }) {
  const [reviewed, setReviewed] = useState(false)
  const [page, setPage] = useState<PageNumber>(2)
  const entry = revisions[revision]
  const doc = revision === 'invoiceFixed' ? 'invoice' : 'packing'
  return <Modal title={entry.title} meta={'Simulated revision · EC-026 · ' + pairs[revision][doc]} close={close} wide footer={<>
      <Tick checked={reviewed} change={setReviewed}>{entry.confirmation}</Tick>
      <div className="action-row"><button className="btn secondary" onClick={close}>Cancel</button><button disabled={!reviewed} className="btn primary" onClick={() => apply(revision)}><RotateCw />Rerun sample checks</button></div>
    </>}>
    <div className="modal-body"><p className="owner"><UserRound />{entry.owner}</p><p>{entry.note}</p>
      <table className="diff-table"><caption className="sr-only">Document revision values</caption><thead><tr><th>Page 2 field</th><th>Original v1</th><th>Replacement {pairs[revision][doc]}</th></tr></thead>
        <tbody>{entry.rows.map(([field, before, after]) => <tr key={field}><th scope="row">{field}</th><td>{before}</td><td>{after}</td></tr>)}</tbody></table>
      <details className="revision-paper"><summary><BookOpen />Inspect replacement document</summary><div className="dialog-paging"><span>Replacement {pairs[revision][doc]}</span><Pager page={page} setPage={setPage} name={doc} /></div><Paper doc={doc} page={page} snapshot={revision} target={page === 2 ? doc === 'invoice' ? 'grand' : 'P4' : undefined} /></details>
    </div></Modal>
}

interface Props {
  snapshot: Snapshot; match: MatchDecision; apply: (snapshot: Snapshot) => void; compare: (check?: CheckId) => void; inspect: (source: Source) => void
}
export default function Resolve({ snapshot, match, apply, compare, inspect }: Props) {
  const [revision, setRevision] = useState<Revision | null>(null)
  const previousSnapshot = useRef(snapshot)
  const summary = useRef<HTMLHeadingElement>(null)
  const packingHeading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    if (snapshot === previousSnapshot.current) return
    previousSnapshot.current = snapshot
    const destination = snapshot === 'invoiceFixed' ? packingHeading.current : summary.current
    if (!destination) return
    destination.focus({ preventScroll: true })
    const card = destination.closest('article, aside')!
    const navbar = document.querySelector('.app-header')!
    window.scrollBy({ top: card.getBoundingClientRect().top - navbar.getBoundingClientRect().bottom - 16, behavior: 'instant' })
  }, [snapshot])
  const confirmed = match === 'Confirmed'
  const invoiceDone = snapshot !== 'initial'
  const quantityDone = snapshot === 'corrected' && confirmed
  const damaged = snapshot === 'unreadable'
  const openCount = Number(!quantityDone) + Number(!invoiceDone)
  const packingAction = damaged ? 'Review legible replacement' : 'Review corrected packing list'
  const issueStatus = resultFor(snapshot, confirmed, 'style')
  return <>
    <header className="view-heading"><div><p className="eyebrow"><GitPullRequest />Fictional shipment EC-026 <i>/</i> Resolve</p><h1>Review findings</h1><p>Review issuer corrections and rerun the four sample checks.</p></div>
      <button className="btn secondary" onClick={() => compare()}><ArrowLeftRight />Back to comparison</button></header>
    <div className="resolve-grid"><section className="issue-section"><div className="section-label"><h2>Finding register</h2><span>{openCount} open · {2 - openCount} resolved</span></div>
      <article className="issue"><div className="issue-top"><span className="issue-symbol"><FileText /></span><div><p className="micro">Commercial invoice · Page 2</p><h3>Invoice total mismatch</h3></div>
        <span className={'issue-state ' + (invoiceDone ? 'agree' : 'conflict')}>{invoiceDone ? <CircleCheck /> : <AlertTriangle />}{invoiceDone ? 'Resolved' : 'Open'}</span></div>
        <div className="issue-body"><div className="issue-values"><div><small>Original v1</small><strong>13,300 <em>USD</em></strong></div><ArrowLeftRight /><div><small>{invoiceDone ? 'Revised v2' : 'Calculated total'}</small><strong>13,200 <em>USD</em></strong></div></div>
          <p>{!invoiceDone && <strong className="difference conflict">USD 100 difference</strong>}{invoiceDone ? 'The simulated rerun confirms the revised grand total agrees with the line amounts and discount.' : 'Ask commercial to verify the printed total and issue a corrected invoice.'}</p>
          <p className="owner"><UserRound />Commercial team <i>·</i> Invoice issuer</p>
          <div className="issue-actions">{!invoiceDone && <button className="btn primary" onClick={() => setRevision('invoiceFixed')}><FileClock />Review revised invoice</button>}
            <button className="text-button" onClick={() => inspect({ doc: 'invoice', page: 2, target: 'grand', edition: 'initial' })}><BookOpen />View original invoice</button>
            {invoiceDone && <button className="text-button" onClick={() => inspect({ doc: 'invoice', page: 2, target: 'grand', agreed: true })}><BookOpen />View revised invoice</button>}</div>
        </div></article>
      <article className="issue"><div className="issue-top"><span className="issue-symbol"><Package /></span><div><p className="micro">PO 7402 · Navy rib tee</p><h3 ref={packingHeading} tabIndex={-1}>{confirmed ? 'Quantity mismatch · Carton 60' : 'Quantity review · Carton 60'}</h3></div>
        <span className={'issue-state ' + (quantityDone ? 'agree' : issueStatus === 'Manual review' ? 'manual' : 'conflict')}>{quantityDone ? <CircleCheck /> : <AlertTriangle />}{quantityDone ? 'Resolved' : 'Open'}</span></div>
        <div className="issue-body"><div className="issue-values"><div><small>Invoiced</small><strong>600 <em>pcs</em></strong></div><ArrowLeftRight /><div><small>{damaged ? 'PL v2-U subtotal' : 'Packed · ' + pairs[snapshot].packing}</small><strong>{damaged ? 'Illegible' : snapshot === 'corrected' ? '600' : '588'} <em>{!damaged && 'pcs'}</em></strong></div></div>
          <p>{confirmed && !quantityDone && !damaged && <strong className="difference conflict">12-piece difference</strong>}{damaged ? 'Request a legible page 2 from the packing-list issuer. The readable footer cannot settle the original 12-piece discrepancy.' : !confirmed ? (match === 'Rejected' ? 'The reviewer rejected the T31/R31 match. Revisit the buyer’s cross-reference to verify the style.' : 'Verify the buyer’s T31/R31 style reference before settling this finding.') : quantityDone ? 'Dispatch confirmed 24 pieces in carton 60. The revised packing list now accounts for all 600 navy tees.' : 'Ask dispatch to check the physical tally for carton 60 and the issuer to confirm the packing breakdown.'}</p>
          <p className="owner"><UserRound />Factory dispatch <i>·</i> Packing-list issuer</p>
          <div className="issue-actions">
            {!confirmed && <button className="btn secondary" onClick={() => compare('style')}>Review style match</button>}
            {invoiceDone && snapshot !== 'corrected' && <button className="btn primary" onClick={() => setRevision('corrected')}><FileClock />{packingAction}</button>}
            <button className="text-button" onClick={() => inspect({ doc: 'packing', page: 2, target: 'P4' })}><BookOpen />View carton 60</button>
          </div>
          {!invoiceDone && <p className="step-note">This sample follows a scripted sequence. Review the invoice correction first, then the packing-list replacement.</p>}
          {invoiceDone && !damaged && <div className="alternate"><span>Alternative ending</span><button className="text-button" onClick={() => setRevision('unreadable')}>Review unreadable replacement</button></div>}
        </div></article>
    </section><aside className="review-summary"><div className="summary-title"><ClipboardCheck /><h2 ref={summary} tabIndex={-1}>Review summary</h2></div>
      <PairLabel snapshot={snapshot} /><div className="summary-counts"><Counts snapshot={snapshot} confirmed={confirmed} /></div>
      <div className="summary-list">{checks.map(check => <button key={check.id} onClick={() => compare(check.id)}><span>{check.title}</span><StatusLabel status={resultFor(snapshot, confirmed, check.id)} /></button>)}</div>
      <div className="summary-bottom"><ListChecks /><span>{quantityDone ? 'All four checks agree. The corrected shipment totals 2,172 pieces.' : 'Open findings carry forward until the evidence is sufficient.'}</span></div>
      <section className="history"><h3><History />Resolved history</h3>
        {!invoiceDone && <p>No findings resolved in this review.</p>}
        {invoiceDone && <div><Check /><p><strong>Invoice total · CI v2</strong><span>USD 13,300 corrected to USD 13,200</span></p></div>}
        {quantityDone && <div><CheckCheck /><p><strong>Navy quantity · PL v2</strong><span>588 corrected to 600 pieces after the carton-60 tally</span></p></div>}
      </section>
    </aside></div>
    {revision && <RevisionDialog revision={revision} close={() => setRevision(null)} apply={value => { apply(value); setRevision(null) }} />}
  </>
}

