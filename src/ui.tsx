import { useLayoutEffect, useId, useRef, type ReactNode } from 'react'
import { AlertTriangle, Check, CircleCheck, CircleHelp, Columns2, FileStack, Monitor, ListChecks, RotateCcw, X } from 'lucide-react'
import { disclosure, pairs, versionLabel, reviewCounts, type Snapshot, type Status, type View } from './fixture'

export function BrandMark({ className = '' }: { className?: string }) {
  return <svg className={'brand-mark ' + className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M11 10h19l-3 5H8zM10 18h14l-3 5H7zM8 26h11l-3 5H5z" fill="currentColor" />
    <path d="M29 18h5l-8 13h-5z" className="mark-last" fill="currentColor" />
  </svg>
}
const navigation = [{ name: 'Documents', icon: FileStack }, { name: 'Compare', icon: Columns2 }, { name: 'Resolve', icon: ListChecks }] as const
export function Header({ view, go }: { view: View; go: (view: View) => void }) {
  return <header className="app-header"><div className="header-inner">
    <button className="brand" onClick={() => go('Documents')} aria-label="TradeAlign documents"><span className="brand-tile"><BrandMark /></span>TradeAlign</button>
    <nav aria-label="Workspace">{navigation.map(({ name, icon: Icon }) =>
      <a key={name} href={'#' + name.toLowerCase()} aria-current={view === name ? 'page' : undefined}
        onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); go(name) }}><Icon />{name}</a>
    )}</nav>
    <span className="disclosure"><Monitor />Demo workspace · Simulated AI</span>
  </div></header>
}
export function Footer({ restart }: { restart: () => void }) {
  return <footer className="footer"><span>TradeAlign <i> / </i> EC-026</span><button className="text-button" onClick={restart}><RotateCcw />Restart sample</button></footer>
}
export function StatusLabel({ status }: { status: Status }) {
  const Icon = status === 'Agrees' ? CircleCheck : status === 'Conflict' ? AlertTriangle : CircleHelp
  return <span className={'status ' + statusClass(status)}><Icon />{status}</span>
}
export function statusClass(status: Status) {
  return { 'Agrees': 'agree', 'Conflict': 'conflict', 'Manual review': 'manual' }[status]
}
export function Counts({ snapshot, confirmed }: { snapshot: Snapshot; confirmed: boolean }) {
  return <span className="counts">{reviewCounts(snapshot, confirmed).map(({ status, text }) =>
    <span key={status} className={statusClass(status)}><i />{text}</span>
  )}</span>
}
export function PairLabel({ snapshot }: { snapshot: Snapshot }) {
  return <span className="pair-label">Invoice {pairs[snapshot].invoice} <i> / </i> Packing list {versionLabel(pairs[snapshot].packing)}</span>
}
export function Modal({ title, meta, children, close, footer, wide = false }: { title: string; meta?: string; children: ReactNode; close: () => void; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useLayoutEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog.showModal()
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = before
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])
  return <dialog ref={ref} className={'modal' + (wide ? ' wide' : '')} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); close() }}
    onClick={event => { if (event.target === ref.current) {
      const r = ref.current.getBoundingClientRect()
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close()
    } }}>
    <header className="modal-head"><div>{meta && <div className="micro">{meta}</div>}<h2 id={titleId}>{title}</h2></div><button className="icon-button" aria-label="Close dialog" onClick={close}><X /></button></header>
    {children}
    {footer && <footer className="dialog-actions">{footer}</footer>}
    <div className="modal-disclosure">{disclosure}</div>
  </dialog>
}
export function Tick({ children, checked, change }: { children: ReactNode; checked: boolean; change: (value: boolean) => void }) {
  return <label className="tick"><input type="checkbox" checked={checked} onChange={event => change(event.target.checked)} /><span className="check-box" aria-hidden="true">{checked && <Check />}</span>{children}</label>
}

