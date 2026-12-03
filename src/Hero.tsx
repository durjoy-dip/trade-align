import { Focus } from 'lucide-react'
import { BrandMark } from './ui'

function HeroDrawing() {
  return <svg className="hero-drawing" viewBox="0 0 578 303" role="img" aria-label="Original invoice, 600 pieces. Packing list, 588 pieces. A 12-piece difference.">
    <defs>
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#9eeadf" strokeOpacity=".13" /></pattern>
      <linearGradient id="paper" x2="1" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#e2efed" /></linearGradient>
      <linearGradient id="mintpaper" x2="1" y2="1"><stop stopColor="#f1fff8" /><stop offset="1" stopColor="#b5e5d7" /></linearGradient>
      <filter id="paper-shadow" x="-35%" y="-35%" width="175%" height="190%"><feDropShadow dx="0" dy="9" stdDeviation="7" floodColor="#001c2a" floodOpacity=".27" /></filter>
    </defs>
    <rect x="6" y="8" width="558" height="284" rx="3" fill="url(#grid)" />
    <g stroke="#80d8cb" opacity=".6" fill="none"><path d="M16 28V16h12m523 0h12v12M16 272v12h12m523 0h12v-12" /></g>
    <g transform="translate(66 41) rotate(-8 106 102)">
      <path d="M-5 6h207l20 20v183H-5z" fill="#89adaf" stroke="#538689" />
      <path d="M0 0h200l22 22v182H0z" fill="url(#paper)" filter="url(#paper-shadow)" />
      <path d="M200 0v22h22" stroke="#acc3c5" fill="#d5e4e4" />
      <g fill="#173c52"><text x="16" y="24" className="art-ref">CI / EC-026</text><text x="16" y="53" className="art-title">Commercial invoice</text></g>
      <g stroke="#abc0c2"><path d="M16 66h186M16 75h61M88 75h42M146 75h56" /></g>
      <rect x="12" y="91" width="198" height="72" fill="#e5f3f0" />
      <path d="M12 91v72" stroke="#087b76" strokeWidth="3" />
      <g fill="#123c4f"><text x="22" y="110" className="art-ref">T31 · Navy rib tee</text><text x="20" y="149" className="art-n">600</text><text x="105" y="145" className="art-unit">pcs</text></g>
      <path d="M16 178h184M16 187h76m67 0h41" stroke="#b4c7c8" />
    </g>
    <g transform="translate(277 63) rotate(7 103 100)">
      <path d="M4 4h179l26 26v174H4z" fill="#83c0b7" />
      <path d="M0 0h183l22 22v180H0z" fill="url(#mintpaper)" filter="url(#paper-shadow)" />
      <path d="M183 0v22h22" stroke="#98c3b6" fill="#b0d6cb" />
      <g fill="#164b49"><text x="16" y="24" className="art-ref">PL / EC-026</text><text x="16" y="53" className="art-title">Packing list</text></g>
      <path d="M16 66h173M16 75h76m21 0h76" stroke="#98bdb1" />
      <rect x="12" y="91" width="181" height="71" fill="#f2fff9" />
      <path d="M12 91v71" stroke="#087b76" strokeWidth="3" />
      <g fill="#124746"><text x="22" y="110" className="art-ref">R31 · Navy rib top</text><text x="20" y="149" className="art-n">588</text><text x="105" y="145" className="art-unit">pcs</text></g>
      <path d="M16 177h173M16 186h59m69 0h45" stroke="#96b7af" />
    </g>
    <path d="M129 214v40q0 7 7 7h54m184-26v18q0 8-8 8h-28" stroke="#8ee4d1" strokeDasharray="3 4" fill="none" />
    <g transform="translate(180 247)"><rect width="169" height="30" rx="4" fill="#06383f" stroke="#79cabb" /><path d="M12 10v10m-3-3 3 3 3-3" fill="none" stroke="#a2efdb" strokeWidth="1.5" /><text x="23" y="19.5" fill="#cefff1" className="art-ref">12-piece difference</text></g>
  </svg>
}
export default function Hero({ explore }: { explore: () => void }) {
  return <section className="hero" aria-labelledby="hero-title"><div className="hero-copy">
    <p className="hero-kicker"><BrandMark /> AI-assisted export document reconciliation</p>
    <h1 id="hero-title">Align documents.<br /><span>Resolve discrepancies.</span></h1>
    <p className="hero-intro">Compare commercial invoices and packing lists. Identify mismatches, inspect source evidence and review corrections.</p>
    <button className="btn hero-action" onClick={explore}><Focus />Explore sample shipment</button>
  </div><figure className="hero-visual"><HeroDrawing />
    <div className="compact-drawing" aria-hidden="true">
      <div className="mini-pair"><div><span>Invoice</span><strong>600 <small>pcs</small></strong></div>
        <div><span>Packing list</span><strong>588 <small>pcs</small></strong></div></div>
      <span className="mini-delta">12-piece difference</span>
    </div>
    <figcaption>Original fictional v1 pair · AI-generated illustration</figcaption>
  </figure></section>
}

