export type Doc = 'invoice' | 'packing'
export type PageNumber = 1 | 2
export type Snapshot = 'initial' | 'invoiceFixed' | 'corrected' | 'unreadable'
export type MatchDecision = 'Pending' | 'Rejected' | 'Confirmed'
export function versionLabel(version: string) {
  return version === 'v2-U' ? 'v2-U · Unreadable page 2 fields' : version
}
export type Status = 'Conflict' | 'Agrees' | 'Manual review'
export type CheckId = 'style' | 'arithmetic' | 'packing' | 'weights'
export type View = 'Documents' | 'Compare' | 'Resolve'

export const docNames = { invoice: 'Commercial invoice', packing: 'Packing list' }
export const docCodes = { invoice: 'CI', packing: 'PL' }
export const checks: { id: CheckId; title: string; detail: string }[] = [
  { id: 'style', title: 'Style and quantity', detail: 'Style identity and pieces per PO' },
  { id: 'arithmetic', title: 'Invoice arithmetic', detail: 'Line amounts and adjustments' },
  { id: 'packing', title: 'Packing-list consistency', detail: 'Carton ranges and style totals' },
  { id: 'weights', title: 'Cartons and weights', detail: 'Cross-document shipment totals' },
]

type Pair = { invoice: 'v1' | 'v2'; packing: 'v1' | 'v2' | 'v2-U'; results: Record<CheckId, Status> }
export const pairs: Record<Snapshot, Pair> = {
  initial: { invoice: 'v1', packing: 'v1', results: { style: 'Conflict', arithmetic: 'Conflict', packing: 'Agrees', weights: 'Agrees' } },
  invoiceFixed: { invoice: 'v2', packing: 'v1', results: { style: 'Conflict', arithmetic: 'Agrees', packing: 'Agrees', weights: 'Agrees' } },
  corrected: { invoice: 'v2', packing: 'v2', results: { style: 'Agrees', arithmetic: 'Agrees', packing: 'Agrees', weights: 'Agrees' } },
  unreadable: { invoice: 'v2', packing: 'v2-U', results: { style: 'Manual review', arithmetic: 'Agrees', packing: 'Manual review', weights: 'Agrees' } },
}

// All readings and findings are authored presentation fixtures.
export const packingEditions = {
  v1: { carton: '1 DZ', row: '12', navy: '588', pieces: '2,160' },
  v2: { carton: '2 DZ', row: '24', navy: '600', pieces: '2,172' },
  'v2-U': { carton: 'Illegible', row: 'Illegible', navy: 'Illegible', pieces: '2,172' },
}
export const invoiceTotals = { v1: '13,300.00', v2: '13,200.00' }
export const invoicePages = {
  1: [
    ['I1', '7401', 'T11 Crew tee, chalk', '480', '4.25', '2,040.00'],
    ['I2', '7401', 'P21 Piqué polo, pine', '360', '6.50', '2,340.00'],
    ['I3', '7402', 'T31 Rib tee, navy', '600', '4.80', '2,880.00'],
  ],
  2: [
    ['I4', '7402', 'S41 Sweatshirt, ash', '240', '8.25', '1,980.00'],
    ['I5', '7403', 'J51 Jogger, ink', '300', '7.20', '2,160.00'],
    ['I6', '7403', 'H61 Zip hoodie, oat', '192', '9.50', '1,824.00'],
  ],
}
export const packingFirstPage = [
  ['P1', '7401', 'T-11 chalk crew', '01–20', '2 DZ', '480'],
  ['P2', '7401', 'Pine PQ polo / P21', '21–35', '24 pcs', '360'],
  ['P3', '7402', 'Navy rib top / R31', '36–59', '2 DZ', '576'],
]
export function packingSecondPage(snapshot: Snapshot) {
  const edition = packingEditions[pairs[snapshot].packing]
  return [
    ['P4', '7402', 'Navy rib top / R31', '60', edition.carton, edition.row],
    ['P5', '7402', 'ASH sweat S-41', '61–70', '24 pcs', '240'],
    ['P6', '7403', 'Ink jog pant J51', '71–80', '30 pcs', '300'],
    ['P7', '7403', 'Oat zip hood H61', '81–88', '24 pcs', '192'],
  ]
}
export function resultFor(snapshot: Snapshot, confirmed: boolean, check: CheckId): Status {
  return check === 'style' && !confirmed ? 'Manual review' : pairs[snapshot].results[check]
}
export function reviewCounts(snapshot: Snapshot, confirmed: boolean) {
  const statuses = checks.map(check => resultFor(snapshot, confirmed, check.id))
  return (['Conflict', 'Manual review', 'Agrees'] as const).flatMap(status => {
    const count = statuses.filter(value => value === status).length
    const label = status === 'Agrees' ? 'agree' : status === 'Manual review' ? 'manual review' : count === 1 ? 'conflict' : 'conflicts'
    return count ? [{ status, text: count + ' ' + label }] : []
  })
}
export const disclosure = 'Fictional shipment · Simulated AI'
export const docs: Doc[] = ['invoice', 'packing']

