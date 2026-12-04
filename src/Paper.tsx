import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, FileText, Maximize2, PackageOpen } from 'lucide-react'
import { docCodes, docNames, invoicePages, invoiceTotals, packingEditions, packingFirstPage, packingSecondPage, pairs, versionLabel, type CheckId, type Doc, type PageNumber, type Snapshot } from './fixture'
import { Modal } from './ui'

export type Source = { doc: Doc; page: PageNumber; target?: string; edition?: Snapshot; agreed?: boolean; scrollToTarget?: boolean }
export const DocIcon = ({ doc }: { doc: Doc }) => doc === 'invoice' ? <FileText /> : <PackageOpen />

function FieldValue({ value }: { value?: string }) {
  return value === 'Illegible' ? <span className="illegible">Illegible</span> : <>{value}</>
}

function Ledger({ title, rows, active }: { title: string; rows: string[][]; active?: string }) {
  return <section className="ledger"><h4>{title}</h4><dl>{rows.map(([label, value, key]) =>
    <div key={label} data-line={key} className={key && (active === key || (active === 'weights' && ['cartons', 'net', 'gross'].includes(key))) ? 'marked' : undefined}><dt>{label}</dt><dd><FieldValue value={value} /></dd></div>
  )}</dl></section>
}

export function Paper({ doc, page, snapshot, target, agreed }: Source & { snapshot: Snapshot }) {
  const invoice = doc === 'invoice'
  const edition = pairs[snapshot]
  const pack = packingEditions[edition.packing]
  const rows = invoice ? invoicePages[page] : page === 1 ? packingFirstPage : packingSecondPage(snapshot)
  return <article className={'paper ' + doc + (agreed ? ' agreed-source' : '')} aria-label={docNames[doc] + ' ' + edition[doc] + ', page ' + page}>
    <div className="paper-id"><span className="paper-maker"><b>MA</b> Meghloom Apparel</span><span>EC-026</span></div>
    <h3>{docNames[doc]}</h3><div className="paper-meta"><span>{invoice ? 'Invoice issued to' : 'Packed for'} Alder Quay Clothing</span><span>{versionLabel(edition[doc])} · Page {page}/2</span></div>
    <div className="paper-rule" />
    <div className="paper-subhead"><span>{invoice ? 'Invoice line items' : 'Carton breakdown'}</span><span>{invoice ? 'Currency · USD' : '1 DZ = 12 pieces'}</span></div>
    <table className="line-table"><caption className="sr-only">{docNames[doc]} lines, page {page}</caption>
      <thead><tr><th scope="col">Style / PO</th>{(invoice ? ['Pieces', 'Unit USD', 'Amount USD'] : ['Cartons', 'Pack / ctn', 'Pieces']).map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody data-line="lines">{rows.map(row => {
        const [id, po, name, ...values] = row
        return <tr key={id} data-line={id} className={target === id || target === 'lines' ? 'marked' : undefined}>
          <th scope="row"><span>{name}</span><small>{id} · PO {po}</small></th>
          {values.map((value, i) => <td key={i}><span className={target === id && (invoice ? i === 0 : i === 2) ? 'marked-value' : undefined}><FieldValue value={value} /></span></td>)}
        </tr>
      })}</tbody>
    </table>
    {page === 1 && <p className="paper-cont">Continued on page 2</p>}
    {page === 2 && <>
      {invoice ? <Ledger title="Invoice totals · USD" active={target} rows={[
        ['Merchandise subtotal', '13,224.00', 'subtotal'], ['Discount', '−24.00', 'discount'], ['Other charges', '0.00', 'charges'], ['Printed grand total', invoiceTotals[edition.invoice], 'grand'],
      ]} /> : <Ledger title="Style subtotals · pieces" active={target} rows={[
        ['T-11 · Chalk crew', '480'], ['P21 · Pine polo', '360'], ['R31 · Navy rib top', pack.navy, 'navy'],
        ['S-41 · Ash sweat', '240'], ['J51 · Ink jog pant', '300'], ['H61 · Oat zip hood', '192'],
      ]} />}
      <div data-line="footer"><Ledger title="Shipment summary" active={target} rows={[
        ['Total pieces', invoice ? '2,172' : pack.pieces, 'pieces'], ['Total cartons', '88', 'cartons'], ['Net weight', '476.0 kg', 'net'], ['Gross weight', '520.0 kg', 'gross'],
      ]} /></div>
    </>}
    <footer className="paper-footer"><span>Fictional sample</span><span>{docCodes[doc]} / EC-026 <i>·</i> {page} of 2</span></footer>
  </article>
}

export function Pager({ page, setPage, name }: { page: PageNumber; setPage: (page: PageNumber) => void; name: string }) {
  return <div className="pager"><button aria-label={'Previous ' + name + ' page'} disabled={page === 1} onClick={() => setPage(1)}><ChevronLeft /></button><span>Page {page} of 2</span><button aria-label={'Next ' + name + ' page'} disabled={page === 2} onClick={() => setPage(2)}><ChevronRight /></button></div>
}

export function sourceTarget(check: CheckId, doc: Doc, page: PageNumber) {
  if (check === 'style') return doc === 'invoice' ? page === 1 ? 'I3' : undefined : page === 1 ? 'P3' : 'P4'
  if (check === 'arithmetic') return doc === 'invoice' ? page === 1 ? 'lines' : 'grand' : undefined
  if (check === 'packing') return doc === 'packing' ? page === 1 ? 'lines' : 'P4' : undefined
  return page === 2 ? 'weights' : undefined
}

export function DocumentScroll({ doc, page, snapshot, target, agreed, scrollToTarget = true, jump = 0 }: Source & { snapshot: Snapshot; jump?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const scroller = ref.current
    if (!scroller) return
    function showPage(container: HTMLDivElement) {
      container.scrollTop = 0
      if (!scrollToTarget || !target) return
      const key = target === 'weights' ? 'cartons' : target
      const element = Array.from(container.querySelectorAll<HTMLElement>('[data-line]')).find(el => el.dataset.line === key)
      if (element && (page === 2 || element.getBoundingClientRect().bottom > container.getBoundingClientRect().bottom - 8)) {
        container.scrollTop = element.getBoundingClientRect().top - container.getBoundingClientRect().top - 56
      }
    }
    if (scroller.clientHeight) showPage(scroller)
    else {
      // A native dialog acquires its layout after showModal().
      const frame = requestAnimationFrame(() => showPage(scroller))
      return () => cancelAnimationFrame(frame)
    }
  }, [doc, page, target, jump, snapshot, scrollToTarget])
  return <div className="doc-scroll" ref={ref} tabIndex={0} role="region" aria-label={docNames[doc] + ' scrollable source'}>
    <Paper doc={doc} page={page} snapshot={snapshot} target={target} agreed={agreed} />
  </div>
}

export function SourceDialog({ source, snapshot, close }: { source: Source; snapshot: Snapshot; close: () => void }) {
  const [current, setCurrent] = useState(source)
  return <Modal title={docNames[source.doc]} meta={'EC-026 · ' + versionLabel(pairs[snapshot][source.doc])} close={close} wide
    footer={<div className="dialog-paging"><span>{docCodes[source.doc]} · EC-026</span><Pager page={current.page} setPage={page => setCurrent({ ...source, page, target: page === source.page ? source.target : undefined, scrollToTarget: false })} name={source.doc} /></div>}>
    <DocumentScroll {...current} snapshot={snapshot} />
  </Modal>
}

export function SourcePane({ source, snapshot, setPage, open, jump }: {
  source: Source; snapshot: Snapshot; setPage: (page: PageNumber) => void; open: (source: Source) => void; jump: number
}) {
  return <div className="source-pane"><div className="pane-title"><span><DocIcon doc={source.doc} />{docNames[source.doc]}</span>
    <span className="version">{versionLabel(pairs[snapshot][source.doc])}</span></div>
    <DocumentScroll {...source} snapshot={snapshot} jump={jump} />
    <div className="pane-tools"><Pager page={source.page} setPage={setPage} name={source.doc} /><button onClick={() => open(source)} className="text-button"><Maximize2 />Full page</button></div>
  </div>
}

