'use client';
import { useMemo, useState } from 'react';

type Wine = any;
const defaultInputs = `793504
7063101
7710701
153301
759801
Château Musar 2016`;

export default function Page(){
  const [text,setText]=useState(defaultInputs);
  const [mode,setMode]=useState<'open'|'semiBlind'|'blind'>('open');
  const [wines,setWines]=useState<Wine[]>([]);
  const [summary,setSummary]=useState<any>(null);
  const inputs = useMemo(()=>text.split(/\n|,|;/).map(x=>x.trim()).filter(Boolean),[text]);
  async function resolve(){
    const r=await fetch('/api/resolve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({inputs})});
    const j=await r.json(); setWines(j.wines); setSummary(j.verificationSummary);
  }
  async function pptx(){
    const r=await fetch('/api/export/pptx',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({inputs,mode})});
    const b=await r.blob(); const url=URL.createObjectURL(b); const a=document.createElement('a'); a.href=url; a.download='vinprovning-v243.pptx'; a.click(); URL.revokeObjectURL(url);
  }
  return <main className="wrap">
    <section className="hero">
      <div className="kicker">Vinprovningsappen · v24.3</div>
      <h1 className="title">Verified Layered Speaker Notes</h1>
      <p className="lead">Nu skärper vi blind- och halvblind dramaturgi: inga vinnamn eller flaskor före facit, tydligare ledtrådar och rikare föreläsaranteckningar med korta "Visste ni att…?"-guldkorn.</p>
      <div className="status"><span className="pill">XMPL Signature Wine</span><span className="pill">PPTX v24.3</span><span className="pill">Verifieringskedja</span><span className="pill">Bildplatshållare</span></div>
    </section>
    <section className="grid">
      <div className="card">
        <h2>1. Vinlista</h2>
        <p className="muted small">Artikelnummer från Systembolaget eller fria vinnamn, ett per rad.</p>
        <textarea value={text} onChange={e=>setText(e.target.value)} />
        <div className="row" style={{marginTop:12}}>
          <button className="btn" onClick={resolve}>Hämta och kontrollera</button>
          <button className="btn secondary" onClick={()=>setText(defaultInputs)}>Standardlista</button>
        </div>
      </div>
      <div className="card">
        <h2>2. Presentationstyp</h2>
        <select value={mode} onChange={e=>setMode(e.target.value as any)}>
          <option value="open">Öppen provning</option>
          <option value="semiBlind">Halvblind provning</option>
          <option value="blind">Helblind provning</option>
        </select>
        <div className="paper" style={{marginTop:16}}>
          <h3>Kontroll före export</h3>
          {summary ? <p>{summary.verifiedCount} verifierade · {summary.partialCount} behöver kontroll · {summary.warningCount} varningar</p> : <p>Hämta och kontrollera vinlistan innan export.</p>}
          <p className="small">Exporter ska aldrig krascha vid saknade fält. Hellre “Ej angivet” än fel.</p>
        </div>
        <div className="row" style={{marginTop:12}}><button className="btn" onClick={pptx} disabled={!wines.length}>Exportera v24.3-PPTX</button></div>
      </div>
    </section>
    {wines.length>0 && <section className="card" style={{marginTop:22}}>
      <h2>Kvällens viner — preview</h2>
      <div className="preview">{wines.map((w,i)=><div className="mini" key={i}><div className="miniBottle"></div><p>{mode==='open'?w.name:`Vin ${i+1}`}</p></div>)}</div>
    </section>}
    <section style={{marginTop:22}}>{wines.map((w,i)=><article className="wine" key={i}>
      <div className="bottle"><div className="label">{mode==='open'?'BILD':`VIN ${i+1}`}</div></div>
      <div><div className="kicker">{w.dataStatus==='verified'?'Verifierad':'Kontrollera'} · {w.sourceLabel}</div><h3>{mode==='open'?w.name:`Vin ${i+1}`}</h3><p className="muted">{mode==='open'?`${w.producer} · ${w.country} · ${w.region}`:mode==='semiBlind'?`${w.color} · ${w.type} · ledtrådar före facit`:'Helblind: identitet avslöjas i facitdelen'}</p>
      <div className="facts"><div className="fact"><span>Druvor/råvaror</span><b>{w.grapes}</b></div><div className="fact"><span>Volym/alkohol</span><b>{w.volume} · {w.alcohol}</b></div><div className="fact"><span>Bildyta</span><b>Flaska + region</b></div></div>
      <div className="warn"><b>Fantastisk fakta:</b> {w.amazingFacts?.[0]}</div>
      {w.warnings?.length>0 && <div className="warn"><b>Kontroll:</b> {w.warnings.join(' ')}</div>}
      <details style={{marginTop:10}}><summary>Föreläsaranteckningar</summary><pre style={{whiteSpace:'pre-wrap',color:'#f7efe2'}}>{w.speakerNotes}</pre></details></div>
    </article>)}</section>
  </main>
}
