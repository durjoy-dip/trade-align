import { ArrowRightLeft, Box, Factory, FileCheck2, FileStack, MapPin, Maximize2, ScanLine, Store } from 'lucide-react'
import { docs, docNames, pairs, versionLabel, type Doc, type Snapshot } from './fixture'
import Hero from './Hero'
import { DocIcon, Paper, type Source } from './Paper'
import { Tick } from './ui'

export type Selection = Record<Doc, boolean>
interface Props {
  snapshot: Snapshot
  selected: Selection
  select: (doc: Doc, on: boolean) => void
  compare: () => void
  inspect: (source: Source) => void
}
export default function Documents({ snapshot, selected, select, compare, inspect }: Props) {
  const count = docs.filter(doc => selected[doc]).length
  return <>
    <Hero explore={compare} />
    <section className="shipment-section" aria-labelledby="shipment-title">
      <div className="section-heading"><div><p className="eyebrow"><Box />Fictional shipment</p>
        <h2 id="shipment-title">Shipment EC-026</h2>
        <p>Meghloom Apparel is reviewing invoice {pairs[snapshot].invoice} and packing list {versionLabel(pairs[snapshot].packing)}.</p>
      </div><button className="btn secondary" disabled={count !== 2} onClick={compare}><ArrowRightLeft />Compare documents</button></div>
      <div className="shipment-grid"><div className="file-section">
        <div className="section-label"><h3>Source documents</h3><span><FileCheck2 />{count} of 2 selected</span></div>
        <div className="file-pair">{docs.map(doc => <article className={'file-card ' + doc} key={doc}>
          <div className={'file-preview ' + doc}>
            <div className="thumbnail" aria-hidden="true" inert><Paper doc={doc} page={1} snapshot={snapshot} /></div>
            <button className="preview-open" onClick={() => inspect({ doc, page: 1 })} aria-label={'Preview ' + docNames[doc].toLowerCase()}>
              <span className="preview-affordance"><Maximize2 /></span>
            </button>
          </div>
          <div className="file-caption"><span className="file-meta">{doc === 'invoice' ? 'CI' : 'PL'}-EC-026 <i> / </i> 2 pages</span>
            <h4><button onClick={() => inspect({ doc, page: 1 })}>{docNames[doc]}</button></h4>
            <div className="file-selection"><span className="version"><DocIcon doc={doc} />{versionLabel(pairs[snapshot][doc])}</span>
              <Tick checked={selected[doc]} change={value => select(doc, value)}><span className="sr-only">{docNames[doc]} </span>{selected[doc] ? 'Selected' : 'Select'}</Tick></div>
          </div>
        </article>)}</div>
        {count !== 2 && <p className="selection-note" role="status">Select both source documents to compare this shipment.</p>}
      </div>
      <aside className="shipment-details"><div className="section-label"><h3>Shipment details</h3><FileStack /></div>
        <dl><div><dt><Factory />Exporter</dt><dd>Meghloom Apparel</dd></div>
          <div><dt><Store />Buyer</dt><dd>Alder Quay Clothing</dd></div>
          <div><dt><MapPin />Origin</dt><dd>Bangladesh</dd></div></dl>
        <div className="shipment-numbers">{[['6', 'Styles'], ['3', 'Purchase orders'], ['88', 'Cartons']].map(([n, label]) => <div key={label}><strong>{n}</strong><span>{label}</span></div>)}</div>
        <div className="scope-note"><ScanLine /><span>Four simulated checks across two documents</span></div>
      </aside></div>
    </section>
  </>
}

