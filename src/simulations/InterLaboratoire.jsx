import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect, useRef } from "react";
import { FicheDispersion, FicheSeuils, FicheCompat, FicheEcriture, FicheJustesse } from "./InterLaboratoireFiches";
import { Frac, cardStyle, fmt, lireNombre, proche, CarteParcours, useEtatPersistant, KIT, styleBouton, styleBoite, Section, ORANGE_GUIDE, avecIndices, IndiceDefi, Formule, FormuleEnLigne, OngletExercices } from "../commun";
const vf = x => String(x).replace('.', ',');
import { Pic, AvecPicto } from "../Pictos";

const SIM_ID = 9;
declarerDefis(SIM_ID, [['principal', 'Interpréter une étude interlaboratoire (Cochran, Grubbs)']]);

// ============================================================
//  SIMULATION 9 — Fidélité d'une méthode : étude interlaboratoire (ISO 5725)
// ============================================================

// ── Tables valeurs critiques ──
const tableCochran = {
  // [p][n] = {p1, p5}  n de 2 à 6
  2:  {2:{p1:null,p5:null}, 3:{p1:0.995,p5:0.975}, 4:{p1:0.979,p5:0.939}, 5:{p1:0.959,p5:0.906}, 6:{p1:0.937,p5:0.877}},
  3:  {2:{p1:0.993,p5:0.967}, 3:{p1:0.942,p5:0.871}, 4:{p1:0.883,p5:0.798}, 5:{p1:0.834,p5:0.746}, 6:{p1:0.793,p5:0.707}},
  4:  {2:{p1:0.968,p5:0.906}, 3:{p1:0.864,p5:0.768}, 4:{p1:0.781,p5:0.684}, 5:{p1:0.721,p5:0.629}, 6:{p1:0.676,p5:0.590}},
  5:  {2:{p1:0.928,p5:0.841}, 3:{p1:0.788,p5:0.684}, 4:{p1:0.696,p5:0.598}, 5:{p1:0.633,p5:0.544}, 6:{p1:0.588,p5:0.506}},
  6:  {2:{p1:0.883,p5:0.781}, 3:{p1:0.722,p5:0.616}, 4:{p1:0.626,p5:0.532}, 5:{p1:0.564,p5:0.480}, 6:{p1:0.520,p5:0.445}},
  7:  {2:{p1:0.838,p5:0.727}, 3:{p1:0.664,p5:0.561}, 4:{p1:0.568,p5:0.480}, 5:{p1:0.508,p5:0.431}, 6:{p1:0.466,p5:0.397}},
  8:  {2:{p1:0.794,p5:0.680}, 3:{p1:0.615,p5:0.516}, 4:{p1:0.521,p5:0.438}, 5:{p1:0.463,p5:0.391}, 6:{p1:0.423,p5:0.360}},
  9:  {2:{p1:0.754,p5:0.638}, 3:{p1:0.573,p5:0.478}, 4:{p1:0.481,p5:0.403}, 5:{p1:0.425,p5:0.358}, 6:{p1:0.387,p5:0.329}},
  10: {2:{p1:0.718,p5:0.602}, 3:{p1:0.536,p5:0.445}, 4:{p1:0.447,p5:0.373}, 5:{p1:0.393,p5:0.331}, 6:{p1:0.357,p5:0.303}},
  11: {2:{p1:0.684,p5:0.570}, 3:{p1:0.504,p5:0.417}, 4:{p1:0.418,p5:0.348}, 5:{p1:0.366,p5:0.308}, 6:{p1:0.332,p5:0.281}},
  12: {2:{p1:0.653,p5:0.541}, 3:{p1:0.475,p5:0.392}, 4:{p1:0.392,p5:0.326}, 5:{p1:0.343,p5:0.288}, 6:{p1:0.310,p5:0.262}},
  13: {2:{p1:0.624,p5:0.515}, 3:{p1:0.450,p5:0.371}, 4:{p1:0.369,p5:0.307}, 5:{p1:0.322,p5:0.271}, 6:{p1:0.291,p5:0.243}},
  14: {2:{p1:0.599,p5:0.492}, 3:{p1:0.427,p5:0.352}, 4:{p1:0.349,p5:0.291}, 5:{p1:0.304,p5:0.255}, 6:{p1:0.274,p5:0.232}},
  15: {2:{p1:0.575,p5:0.471}, 3:{p1:0.407,p5:0.335}, 4:{p1:0.332,p5:0.276}, 5:{p1:0.288,p5:0.242}, 6:{p1:0.259,p5:0.220}},
  16: {2:{p1:0.553,p5:0.452}, 3:{p1:0.388,p5:0.319}, 4:{p1:0.316,p5:0.262}, 5:{p1:0.274,p5:0.230}, 6:{p1:0.246,p5:0.208}},
  17: {2:{p1:0.532,p5:0.434}, 3:{p1:0.372,p5:0.305}, 4:{p1:0.301,p5:0.250}, 5:{p1:0.261,p5:0.219}, 6:{p1:0.234,p5:0.198}},
  18: {2:{p1:0.514,p5:0.418}, 3:{p1:0.356,p5:0.293}, 4:{p1:0.288,p5:0.240}, 5:{p1:0.249,p5:0.209}, 6:{p1:0.223,p5:0.189}},
  19: {2:{p1:0.496,p5:0.403}, 3:{p1:0.343,p5:0.281}, 4:{p1:0.276,p5:0.230}, 5:{p1:0.238,p5:0.200}, 6:{p1:0.214,p5:0.181}},
  20: {2:{p1:0.480,p5:0.389}, 3:{p1:0.330,p5:0.270}, 4:{p1:0.265,p5:0.220}, 5:{p1:0.229,p5:0.192}, 6:{p1:0.205,p5:0.174}},
};

const tableGrubbs = {
  // p → {p1, p5}
  3:{p1:1.155,p5:1.155}, 4:{p1:1.496,p5:1.481}, 5:{p1:1.764,p5:1.715},
  6:{p1:1.973,p5:1.887}, 7:{p1:2.139,p5:2.020}, 8:{p1:2.274,p5:2.126},
  9:{p1:2.387,p5:2.215}, 10:{p1:2.482,p5:2.290}, 11:{p1:2.564,p5:2.355},
  12:{p1:2.636,p5:2.412}, 13:{p1:2.699,p5:2.462}, 14:{p1:2.755,p5:2.507},
  15:{p1:2.805,p5:2.549}, 16:{p1:2.852,p5:2.585}, 17:{p1:2.894,p5:2.620},
  18:{p1:2.932,p5:2.651}, 19:{p1:2.968,p5:2.681}, 20:{p1:3.001,p5:2.709},
};


function ExplorationInterlabo({ plotlyReady, visible = true }) {
  const [p, setP]               = useState(10);
  const [n, setN]               = useState(5);
  const [cible, setCible]       = useState(10);
  const [unite, setUnite]       = useState("mmol/L");
  const [donnees, setDonnees]   = useState(null);
  const [moyennes, setMoyennes] = useState([]);
  const [ecarts, setEcarts]     = useState([]);
  const [mode, setMode]         = useState("auto"); // "auto" | "manuel"
  const [etape, setEtape]       = useState("config"); // config | tableau | cochran | grubbs | resultats
  const [labosActifs, setLabosActifs]     = useState([]);
  const [labosDouteuxC, setLabosDouteuxC] = useState([]);
  const [labosDouteuxG, setLabosDouteuxG] = useState([]);
  const [labosEliminésC, setLabosEliminésC] = useState([]);
  const [labosEliminésG, setLabosEliminésG] = useState([]);
  const [reponseUser, setReponseUser]     = useState("");
  const [feedback, setFeedback]           = useState(null);
  const [questionActive, setQuestionActive] = useState(true);
  const [iterCochran, setIterCochran]     = useState(0);
  const [iterGrubbs, setIterGrubbs]       = useState(0);

  const plotRef = useRef(null);

  // ── Génération données aléatoires ──
  const genererDonnees = () => {
    const randn = (mu, sigma) => {
      let u=0, v=0;
      while(u===0) u=Math.random();
      while(v===0) v=Math.random();
      return mu + sigma * Math.sqrt(-2*Math.log(u)) * Math.cos(2*Math.PI*v);
    };

    // Paramètres par labo — un laboratoire très dispersé et un laboratoire biaisé, tirés une seule fois
    const iEcart = Math.floor(Math.random()*p);
    let iMoy = Math.floor(Math.random()*p);
    if (p > 1 && iMoy === iEcart) iMoy = (iMoy + 1) % p;
    const params = Array.from({length:p}, (_, i) => {
      const suspectEcart = i === iEcart;
      const suspectMoy   = i === iMoy;
      const mu    = suspectMoy ? cible * 1.15 : cible + (Math.random()-0.5)*cible*0.05;
      const sigma = suspectEcart ? cible*0.08 + Math.random()*cible*0.04
                                 : cible*0.01 + Math.random()*cible*0.02;
      return {mu, sigma};
    });

    const data = params.map(({mu, sigma}) =>
      Array.from({length:n}, () => parseFloat(randn(mu, sigma).toFixed(3)))
    );

    const moys = data.map(vals => parseFloat((vals.reduce((a,b)=>a+b,0)/n).toFixed(4)));
    const ecTs = data.map((vals, i) => {
      const m = moys[i];
      return parseFloat(Math.sqrt(vals.reduce((a,v)=>a+(v-m)**2,0)/(n-1)).toFixed(4));
    });

    setDonnees(data);
    setMoyennes(moys);
    setEcarts(ecTs);
    setLabosActifs(Array.from({length:p}, (_,i)=>i));
    setLabosDouteuxC([]);
    setLabosDouteuxG([]);
    setLabosEliminésC([]);
    setLabosEliminésG([]);
    setEtape("tableau");
    setFeedback(null);
    setQuestionActive(true);
    setIterCochran(0);
    setIterGrubbs(0);
  };

  // ── Calculs Cochran ──
  const calcCochran = (actifs) => {
    const s2 = actifs.map(i => ecarts[i]**2);
    const smax2 = Math.max(...s2);
    const C = smax2 / s2.reduce((a,b)=>a+b,0);
    const nCap = Math.min(n, 6);
    const pCap = Math.min(actifs.length, 20);
    const crit = tableCochran[pCap]?.[nCap];
    const idxMax = actifs[s2.indexOf(smax2)];
    return {C: parseFloat(C.toFixed(4)), crit, idxMax, smax: ecarts[idxMax]};
  };

  // ── Calculs Grubbs ──
  const calcGrubbs = (actifs) => {
    const moys_actifs = actifs.map(i => moyennes[i]);
    const ybar = moys_actifs.reduce((a,b)=>a+b,0) / actifs.length;
    const sy = Math.sqrt(moys_actifs.reduce((a,m)=>a+(m-ybar)**2,0) / (actifs.length-1));
    const Gmax = (Math.max(...moys_actifs) - ybar) / sy;
    const Gmin = Math.abs(Math.min(...moys_actifs) - ybar) / sy;
    const pCap = Math.min(actifs.length, 20);
    const crit = tableGrubbs[pCap];
    const idxMax = actifs[moys_actifs.indexOf(Math.max(...moys_actifs))];
    const idxMin = actifs[moys_actifs.indexOf(Math.min(...moys_actifs))];
    return {
      Gmax: parseFloat(Gmax.toFixed(4)),
      Gmin: parseFloat(Gmin.toFixed(4)),
      ybar: parseFloat(ybar.toFixed(4)),
      sy: parseFloat(sy.toFixed(4)),
      crit, idxMax, idxMin
    };
  };

  // ── Plotly Gauss ──
  useEffect(() => {
    if (!window.Plotly || !donnees || !visible) return;
    // Petit délai pour laisser le DOM se mettre à jour
    const timer = setTimeout(() => {
      if (!plotRef.current) return;
    const colors = ['#e63946','#2a9d8f','#e9a824','#2a6099','#6a4c93',
                    '#f4a261','#264653','#457b9d','#a8dadc','#e76f51',
                    '#2b9348','#d62828','#023e8a','#7b2d8b','#f72585',
                    '#4cc9f0','#4361ee','#3a0ca3','#560bad','#480ca8'];

    const xvals = Array.from({length:2000}, (_,i) => {
      const smaxVal = Math.max(...labosActifs.map(j => ecarts[j]));
      const ybarVal = labosActifs.reduce((a,j) => a + moyennes[j], 0) / labosActifs.length;
      const xmin = ybarVal - 12*smaxVal;
      const xmax = ybarVal + 12*smaxVal;
      return xmin + i*(xmax-xmin)/2000;
    });
    const traces = labosActifs.map(i => {
      const mu = moyennes[i];
      const sigma = ecarts[i];
      const y = xvals.map(x => (1/(sigma*Math.sqrt(2*Math.PI)))*Math.exp(-0.5*((x-mu)/sigma)**2));
      const elimC = labosEliminésC.includes(i);
      const elimG = labosEliminésG.includes(i);
      const doutC = labosDouteuxC.includes(i);
      const doutG = labosDouteuxG.includes(i);
      const elimine = elimC || elimG;
      const douteux = doutC || doutG;
      return {
        x: xvals, y,
        mode:'lines',
        name: `Labo ${i+1}`,
        line:{
          color: elimine ? '#ccc' : douteux ? '#aaa' : colors[i % colors.length],
          dash: elimine ? 'dot' : douteux ? 'dash' : 'solid',
          width: elimine ? 1 : 2
        },
        opacity: elimine ? 0.4 : 1,
      };
    });

    // Ligne cible
    traces.push({
      x:[cible,cible], y:[0, Math.max(...labosActifs.map(i=>{
        const sigma=ecarts[i];
        return 1/(sigma*Math.sqrt(2*Math.PI));
      }))],
      mode:'lines', line:{dash:'dash', color:'#333', width:1.5},
      name:`Cible = ${cible}`, showlegend:true
    });

    // Ligne moyenne des moyennes
    const ybar = labosActifs.reduce((a,i)=>a+moyennes[i],0)/labosActifs.length;
    traces.push({
      x:[ybar,ybar], y:[0, Math.max(...labosActifs.map(i=>{
        const sigma=ecarts[i];
        return 1/(sigma*Math.sqrt(2*Math.PI));
      }))],
      mode:'lines', line:{dash:'dot', color:'#e63946', width:1.5},
      name:`ȳ = ${ybar.toFixed(3)}`, showlegend:true
    });

    window.Plotly.react(plotRef.current, traces, {
      xaxis:{title:`Concentration (${unite})`, range:(() => {
        const smaxVal = Math.max(...labosActifs.map(i => ecarts[i]));
        const ybarVal = labosActifs.reduce((a,i) => a + moyennes[i], 0) / labosActifs.length;
        return [ybarVal - 10*smaxVal, ybarVal + 10*smaxVal];
      })()},
      yaxis:{title:'Densité de probabilité'},
      margin:{t:20,b:60,l:70,r:20},
      paper_bgcolor:'rgba(0,0,0,0)', plot_bgcolor:'#fafcff',
      legend:{orientation:'h', y:-0.25},
      autosize:true,
    }, {displayModeBar:false, responsive:true});
  }, 150);
    return () => clearTimeout(timer);
  }, [donnees, etape, labosActifs, labosEliminésC, labosEliminésG, labosDouteuxC, labosDouteuxG, plotlyReady, visible]);

  // ── Résultats finaux ──
  const calcResultats = (actifs) => {
    const k = actifs.length;
    const s2r = actifs.reduce((a,i)=>a+ecarts[i]**2,0) / k;
    const moys_actifs = actifs.map(i=>moyennes[i]);
    const ybar = moys_actifs.reduce((a,b)=>a+b,0) / k;
    const s2L = moys_actifs.reduce((a,m)=>a+(m-ybar)**2,0)/(k-1) - s2r/n;
    const s2R = Math.max(s2L, 0) + s2r;   // ISO 5725 : si s_L² < 0, s_L = 0 et s_R = s_r
    return {
      Sr: parseFloat(Math.sqrt(Math.max(s2r,0)).toFixed(4)),
      SR: parseFloat(Math.sqrt(Math.max(s2R,0)).toFixed(4)),
      SL: parseFloat(Math.sqrt(Math.max(s2L,0)).toFixed(4)),
      ybar: parseFloat(ybar.toFixed(4)),
      k
    };
  };

  // ── Styles ──
  const colors10 = ['#e63946','#2a9d8f','#e9a824','#2a6099','#6a4c93',
                    '#f4a261','#264653','#457b9d','#a8dadc','#e76f51',
                    '#2b9348','#d62828','#023e8a','#7b2d8b','#f72585',
                    '#4cc9f0','#4361ee','#3a0ca3','#560bad','#480ca8'];

  const tdStyle = {padding:"4px 8px", border:"1px solid #e0e0e0", fontSize:12, textAlign:"center"};
  const thStyle = {...tdStyle, background:"#f5f5f5", fontWeight:700};

  const StatutBadge = ({labo}) => {
    if (labosEliminésC.includes(labo))
      return <span style={{fontSize:10,background:"#e63946",color:"white",padding:"1px 5px",borderRadius:4}}><Pic n="ko"/>Écarté (C)</span>;
    if (labosEliminésG.includes(labo))
      return <span style={{fontSize:10,background:"#e9a824",color:"white",padding:"1px 5px",borderRadius:4}}><Pic n="ko"/>Écarté (G)</span>;
    if (labosDouteuxC.includes(labo))
      return <span style={{fontSize:10,background:"#f4a261",color:"white",padding:"1px 5px",borderRadius:4}}><Pic n="warn"/>Isolé (C)</span>;
    if (labosDouteuxG.includes(labo))
      return <span style={{fontSize:10,background:"#f4a261",color:"white",padding:"1px 5px",borderRadius:4}}><Pic n="warn"/>Isolé (G)</span>;
    return null;
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14,
      fontFamily:"Inter, system-ui, Arial",fontSize:14}}>

      {/* ── CONFIGURATION ── */}
      <div style={cardStyle}>
        <div style={{fontWeight:600,color:"#445",marginBottom:10}}>
          Configuration de l'étude
        </div>
        <div style={{display:"flex",gap:16,flexWrap:"wrap",alignItems:"flex-end"}}>
          <div style={{display:"flex",flexDirection:"column",gap:4}}>
            <span style={{fontSize:12,color:"#666"}}>Nombre de labos (p)</span>
            <input type="number" min="3" max="20" value={p}
              onChange={e=>{ const v = parseInt(e.target.value); setP(Number.isFinite(v) ? Math.min(20, Math.max(3, v)) : 3); setDonnees(null); setEtape("config"); }}
              style={{width:70,padding:"4px 8px",borderRadius:4,border:"1px solid #ccc",fontSize:13}}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:4}}>
            <span style={{fontSize:12,color:"#666"}}>Essais par labo (n)</span>
            <input type="number" min="2" max="6" value={n}
              onChange={e=>{ const v = parseInt(e.target.value); setN(Number.isFinite(v) ? Math.min(6, Math.max(2, v)) : 2); setDonnees(null); setEtape("config"); }}
              style={{width:70,padding:"4px 8px",borderRadius:4,border:"1px solid #ccc",fontSize:13}}/>
            <span style={{fontSize:10,color:"#999"}}>max 6 (table Cochran)</span>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:4}}>
            <span style={{fontSize:12,color:"#666"}}>Valeur cible</span>
            <div style={{display:"flex",gap:6,alignItems:"center"}}>
              <input type="number" min="1" step="0.1" value={cible}
                onChange={e=>setCible(parseFloat(e.target.value))}
                style={{width:80,padding:"4px 8px",borderRadius:4,border:"1px solid #ccc",fontSize:13}}/>
              <input type="text" value={unite}
                onChange={e=>setUnite(e.target.value)}
                placeholder="unité"
                style={{width:80,padding:"4px 8px",borderRadius:4,border:"1px solid #ccc",fontSize:13}}/>
            </div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>{setMode("auto"); genererDonnees();}}
              style={{padding:"6px 16px",borderRadius:6,border:"none",
                background:"#c0392b",color:"white",cursor:"pointer",fontWeight:600}}>
              <Pic n="puzzle"/>Générer aléatoirement
            </button>
            <button onClick={()=>{setMode("manuel"); setDonnees(null); setEtape("config");
              setLabosActifs([]); setLabosEliminésC([]); setLabosEliminésG([]);
              setLabosDouteuxC([]); setLabosDouteuxG([]);}}
              style={{padding:"6px 16px",borderRadius:6,border:"1px solid #c0392b",
                background:"white",color:"#c0392b",cursor:"pointer",fontWeight:600}}>
              <Pic n="pencil"/>Saisie manuelle
            </button>
          </div>
        </div>
      </div>

      <HypothesesInterlabo defaut={false}/>

      {/* ── SAISIE MANUELLE ── */}
      {mode==="manuel" && !donnees && (
        <div style={cardStyle}>
          <div style={{fontWeight:600,color:"#445",marginBottom:10}}>
            Saisie manuelle des données
          </div>
          <ManualInput p={p} n={n} cible={cible}
            onValidate={(data, moys, ects) => {
              setDonnees(data); setMoyennes(moys); setEcarts(ects);
              setLabosActifs(Array.from({length:p},(_,i)=>i));
              setEtape("tableau");
            }}/>
        </div>
      )}

      {/* ── TABLEAU + GRAPHIQUE ── */}
      {donnees && etape !== "config" && <>

        {/* Tableau */}
        <div style={cardStyle}>
          <div style={{fontWeight:600,color:"#445",marginBottom:8}}>
            Résultats des mesures {unite}
          </div>
          <div style={{overflowX:"auto"}}>
            <table style={{borderCollapse:"collapse", fontSize:12, minWidth:"100%"}}>
              <thead>
                <tr>
                  <th style={thStyle}>Essai</th>
                  {Array.from({length:p},(_,i)=>(
                    <th key={i} style={{
                      ...thStyle,
                      color: labosEliminésC.includes(i)||labosEliminésG.includes(i) ? "#aaa" : colors10[i],
                      background: labosEliminésC.includes(i)||labosEliminésG.includes(i) ? "#f5f5f5" : `${colors10[i]}15`
                    }}>
                      Labo {i+1}
                      <StatutBadge labo={i}/>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({length:n},(_,j)=>(
                  <tr key={j}>
                    <td style={{...tdStyle,fontWeight:600}}>{j+1}</td>
                    {donnees.map((col,i)=>(
                      <td key={i} style={{
                        ...tdStyle,
                        opacity: labosEliminésC.includes(i)||labosEliminésG.includes(i) ? 0.4 : 1
                      }}>
                        {col[j]}
                      </td>
                    ))}
                  </tr>
                ))}
                {/* Ligne moyenne */}
                <tr style={{background:"#f0f8ff"}}>
                  <td style={{...tdStyle,fontWeight:700}}>ȳᵢ</td>
                  {moyennes.map((m,i)=>(
                    <td key={i} style={{...tdStyle,fontWeight:700,
                      opacity:labosEliminésC.includes(i)||labosEliminésG.includes(i)?0.4:1}}>
                      {m}
                    </td>
                  ))}
                </tr>
                {/* Ligne écart-type */}
                <tr style={{background:"#fff8f0"}}>
                  <td style={{...tdStyle,fontWeight:700}}>sᵢ</td>
                  {ecarts.map((s,i)=>(
                    <td key={i} style={{...tdStyle,fontWeight:700,
                      color: "inherit",
                      opacity:labosEliminésC.includes(i)||labosEliminésG.includes(i)?0.4:1}}>
                      {s}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {etape==="tableau" && (
            <button onClick={()=>setEtape("gauss")}
              style={{marginTop:12,padding:"6px 16px",borderRadius:6,border:"none",
                background:"#c0392b",color:"white",cursor:"pointer",fontWeight:600}}>
              Visualiser les distributions →
            </button>
          )}
        </div>

        {/* Graphique Gauss */}
        {(etape==="gauss"||etape==="cochran"||etape==="grubbs"||etape==="resultats") && (
          <div style={cardStyle}>
            <div style={{fontWeight:600,color:"#445",marginBottom:6}}>
              Distributions gaussiennes des laboratoires
            </div>
            {plotlyReady && window.Plotly
              ? <div ref={plotRef} style={{height:320}}/>
              : <GaussiennesSVG data={donnees} cible={cible} unite={unite}
                  ecartes={[...labosEliminésC, ...labosEliminésG]} isoles={[...labosDouteuxC, ...labosDouteuxG]}/>}
            {etape==="gauss" && (
              <button onClick={()=>{setEtape("cochran"); setQuestionActive(true); setFeedback(null);}}
                style={{marginTop:12,padding:"6px 16px",borderRadius:6,border:"none",
                  background:"#c0392b",color:"white",cursor:"pointer",fontWeight:600}}>
                Passer au test de Cochran →
              </button>
            )}
          </div>
        )}

        {/* ── TEST COCHRAN ── */}
        {(etape==="cochran"||etape==="grubbs"||etape==="resultats") && (() => {
          const {C, crit, idxMax, smax} = calcCochran(labosActifs);
          const pActif = labosActifs.length;
          const nCap = Math.min(n,6);
          return (
            <div style={cardStyle}>
              <div style={{fontWeight:700,color:"#c0392b",fontSize:15,marginBottom:10}}>
                <Pic n="microscope"/>Test de Cochran — Itération {iterCochran+1}
              </div>

              {/* Formule et calcul */}
              <div style={{background:"#fff5f5",border:"1px solid #ffcccc",borderRadius:6,
                padding:"10px 14px",marginBottom:12,fontSize:13}}>
                <div style={{marginBottom:6}}>
                  <strong>C = {avecIndices('frac(s²_max|Σsᵢ²)')}</strong>
                  {" = "}
                  <strong style={{color:"#c0392b"}}><Frac haut={<>{vf(ecarts[idxMax])}²</>} bas="Σsᵢ²" /></strong>
                  {" = "}
                  <strong style={{color:"#c0392b",fontSize:15}}>{vf(C)}</strong>
                </div>
                <div style={{fontSize:12,color:"#555"}}>
                  Valeurs critiques (p={pActif}, n={nCap}) :
                  C₅% = <strong>{vf(crit?.p5 ?? "N/A")}</strong> &nbsp;|&nbsp;
                  C₁% = <strong>{vf(crit?.p1 ?? "N/A")}</strong>
                </div>
              </div>

              {/* Question pédagogique */}
              {questionActive && etape==="cochran" && (
                <div style={{background:"#f0f4ff",border:"1px solid #2a6099",
                  borderRadius:6,padding:"12px 14px",marginBottom:12}}>
                  <div style={{fontWeight:600,color:"#2a6099",marginBottom:8}}>
                    <Pic n="chat"/>Question : Si un laboratoire devait être éliminé par le test de Cochran, lequel serait-ce ?
                  </div>
                  <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                    {labosActifs.map(i=>(
                      <button key={i}
                        onClick={()=>{
                          const correct = i === idxMax;
                          setReponseUser(i);
                          setFeedback({correct,
                            msg: correct
                              ? `🎉 Bravo ! C'est bien le Labo ${i+1} qui est suspecté par le test de Cochran — c'est celui qui a le plus grand écart-type (s = ${vf(ecarts[i])}).`
                              : `❌ Pas tout à fait ! C'est en réalité le Labo ${idxMax+1} qui est suspecté, car c'est celui qui a le plus grand écart-type (s = ${vf(ecarts[idxMax])}).`
                          });
                        }}
                        style={{padding:"4px 12px",borderRadius:5,cursor:"pointer",
                          border:`1px solid ${colors10[i]}`,
                          background:`${colors10[i]}15`, color:colors10[i], fontWeight:600}}>
                        Labo {i+1}
                      </button>
                    ))}
                  </div>
                  {feedback && (
                    <div style={{marginTop:8,padding:"8px 12px",borderRadius:5,
                      background:feedback.correct?"#f0fff4":"#fff5f5",
                      border:`1px solid ${feedback.correct?"#2a9d8f":"#e63946"}`,
                      fontSize:12,color:feedback.correct?"#2a9d8f":"#e63946"}}>
                      <AvecPicto texte={feedback.msg}/>
                    </div>
                  )}
                  {/* Bouton continuer après réponse */}
                  {feedback && (
                    <button onClick={()=>setQuestionActive(false)}
                      style={{marginTop:8, padding:"4px 12px", borderRadius:5,
                        border:"none", background:"#2a6099", color:"white",
                        cursor:"pointer", fontSize:12, fontWeight:600}}>
                      Voir le résultat du test →
                    </button>
                  )}
                </div>
              )}

              {/* Verdict Cochran */}
              {(!questionActive || etape!=="cochran") && (
                <div style={{marginBottom:12}} data-actions={etape==="cochran" ? "1" : "0"}>
                  {!crit ? (
                    <div style={{padding:"8px 12px",borderRadius:6,background:"#f5f5f5",fontSize:13}}>
                      <Pic n="warn"/>Pas de valeur critique disponible pour ces paramètres.
                    </div>
                  ) : C <= crit.p5 ? (
                    <div style={{padding:"8px 12px",borderRadius:6,
                      background:"#f0fff4",border:"1px solid #2a9d8f",fontSize:13,color:"#2a9d8f",fontWeight:600}}>
                      <Pic n="ok"/>C = {vf(C)} ≤ C₅% = {vf(crit.p5)} → Aucun laboratoire rejeté. Test terminé !
                    </div>
                  ) : C > crit.p1 ? (
                    <div style={{padding:"8px 12px",borderRadius:6,
                      background:"#fff5f5",border:"1px solid #e63946",fontSize:13,color:"#e63946",fontWeight:600}}>
                      <Pic n="ko"/>C = {vf(C)} &gt; C₁% = {vf(crit.p1)} → Le Labo {idxMax+1} est <strong>aberrant</strong> : il est écarté.
                      <button onClick={()=>{
                        const newActifs = labosActifs.filter(i=>i!==idxMax);
                        setLabosActifs(newActifs);
                        setLabosEliminésC([...labosEliminésC, idxMax]);
                        setIterCochran(c=>c+1);
                        setQuestionActive(true);
                        setFeedback(null);
                      }}
                        style={{marginLeft:12,padding:"3px 10px",borderRadius:4,border:"none",
                          background:"#e63946",color:"white",cursor:"pointer",fontSize:12}}>
                        Écarter et recommencer →
                      </button>
                    </div>
                  ) : (
                    <div style={{padding:"8px 12px",borderRadius:6,
                      background:"#fff8f0",border:"1px solid #e9a824",fontSize:13,color:"#e9a824",fontWeight:600}}>
                      <Pic n="warn"/>C₅% = {vf(crit.p5)} &lt; C = {vf(C)} ≤ C₁% = {vf(crit.p1)} → Le Labo {idxMax+1} est <strong>isolé</strong> (douteux) : la norme le signale mais le <strong>conserve</strong>.
                      <div style={{marginTop:8,display:"flex",gap:8,flexWrap:"wrap"}}>
                      <button onClick={()=>{
                        if (!labosDouteuxC.includes(idxMax)) setLabosDouteuxC([...labosDouteuxC, idxMax]);
                        setEtape("grubbs"); setQuestionActive(true); setFeedback(null);
                      }}
                        style={{padding:"3px 10px",borderRadius:4,border:"none",
                          background:"#e9a824",color:"white",cursor:"pointer",fontSize:12}}>
                        Le conserver et passer à Grubbs →
                      </button>
                      <button onClick={()=>{
                        const newActifs = labosActifs.filter(i=>i!==idxMax);
                        setLabosActifs(newActifs);
                        setLabosEliminésC([...labosEliminésC, idxMax]);
                        setIterCochran(c=>c+1);
                        setQuestionActive(true);
                        setFeedback(null);
                      }}
                        title="À ne faire que si une cause technique est identifiée"
                        style={{padding:"3px 10px",borderRadius:4,border:"1px solid #e9a824",
                          background:"white",color:"#b7791f",cursor:"pointer",fontSize:12}}>
                        L'écarter quand même (cause technique identifiée) →
                      </button>
                      </div>
                    </div>
                  )}

                  {/* Bouton passer à Grubbs */}
                  {(C <= crit?.p5) && etape==="cochran" && (
                    <button onClick={()=>{setEtape("grubbs"); setQuestionActive(true); setFeedback(null);}}
                      style={{marginTop:10,padding:"6px 16px",borderRadius:6,border:"none",
                        background:"#2a6099",color:"white",cursor:"pointer",fontWeight:600}}>
                      Passer au test de Grubbs →
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* ── TEST GRUBBS ── */}
        {(etape==="grubbs"||etape==="resultats") && (() => {
          const {Gmax,Gmin,ybar,sy,crit,idxMax,idxMin} = calcGrubbs(labosActifs);
          const G = Math.max(Gmax,Gmin);
          const idxSusp = Gmax >= Gmin ? idxMax : idxMin;
          const pActif = labosActifs.length;
          return (
            <div style={cardStyle}>
              <div style={{fontWeight:700,color:"#2a6099",fontSize:15,marginBottom:10}}>
                <Pic n="bars"/>Test de Grubbs — Itération {iterGrubbs+1}
              </div>

              <div style={{background:"#f0f4ff",border:"1px solid #2a609933",borderRadius:6,
                padding:"10px 14px",marginBottom:12,fontSize:13}}>
                <div style={{marginBottom:4}}>
                  ȳ = <strong>{vf(ybar)}</strong> &nbsp;|&nbsp; s(ȳ) = <strong>{vf(sy)}</strong>
                </div>
                <div style={{marginBottom:4}}>
                  G<sub>max</sub> = <strong style={{color:"#e63946"}}>{vf(Gmax)}</strong>
                  &nbsp; (Labo {idxMax+1}, ȳ = {vf(moyennes[idxMax])})
                </div>
                <div style={{marginBottom:6}}>
                  G<sub>min</sub> = <strong style={{color:"#2a6099"}}>{vf(Gmin)}</strong>
                  &nbsp; (Labo {idxMin+1}, ȳ = {vf(moyennes[idxMin])})
                </div>
                <div style={{fontSize:12,color:"#555"}}>
                  Valeurs critiques (p={pActif}) :
                  G₅% = <strong>{vf(crit?.p5 ?? "N/A")}</strong> &nbsp;|&nbsp;
                  G₁% = <strong>{vf(crit?.p1 ?? "N/A")}</strong>
                </div>
              </div>

              {/* Question pédagogique */}
              {questionActive && etape==="grubbs" && (
                <div style={{background:"#f0fff4",border:"1px solid #2a9d8f",
                  borderRadius:6,padding:"12px 14px",marginBottom:12}}>
                  <div style={{fontWeight:600,color:"#2a9d8f",marginBottom:8}}>
                    <Pic n="chat"/>Question : Si un laboratoire devait être éliminé par le test de Grubbs, lequel serait-ce ?
                    <span style={{fontSize:11,color:"#888",marginLeft:6}}>
                      (regardez les courbes Gauss — lequel s'écarte le plus de ȳ = {vf(ybar)} ?)
                    </span>
                  </div>
                  <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                    {labosActifs.map(i=>(
                      <button key={i}
                        onClick={()=>{
                          const correct = i === idxSusp;
                          setReponseUser(i);
                          setFeedback({correct,
                            msg: correct
                              ? `🎉 Bravo ! C'est bien le Labo ${i+1} qui est suspecté par le test de Grubbs — c'est celui dont la moyenne (ȳ = ${vf(moyennes[i])}) s'écarte le plus de la moyenne des moyennes (ȳ = ${vf(ybar)}).`
                              : `❌ Pas tout à fait ! C'est en réalité le Labo ${idxSusp+1} qui est suspecté, car c'est celui dont la moyenne (ȳ = ${vf(moyennes[idxSusp])}) s'écarte le plus de la moyenne des moyennes (ȳ = ${vf(ybar)}).`
                          });
                        }}
                        style={{padding:"4px 12px",borderRadius:5,cursor:"pointer",
                          border:`1px solid ${colors10[i]}`,
                          background:`${colors10[i]}15`, color:colors10[i], fontWeight:600}}>
                        Labo {i+1}
                      </button>
                    ))}
                  </div>
                  {feedback && (
                    <div style={{marginTop:8,padding:"8px 12px",borderRadius:5,
                      background:feedback.correct?"#f0fff4":"#fff5f5",
                      border:`1px solid ${feedback.correct?"#2a9d8f":"#e63946"}`,
                      fontSize:12,color:feedback.correct?"#2a9d8f":"#e63946"}}>
                      <AvecPicto texte={feedback.msg}/>
                    </div>
                  )}
                  {feedback && (
                    <button onClick={()=>setQuestionActive(false)}
                      style={{marginTop:8, padding:"4px 12px", borderRadius:5,
                        border:"none", background:"#2a6099", color:"white",
                        cursor:"pointer", fontSize:12, fontWeight:600}}>
                      Voir le résultat du test →
                    </button>
                  )}
                </div>
              )}

              {/* Verdict Grubbs */}
              {(!questionActive || etape!=="grubbs") && (
                <div data-actions={etape==="grubbs" ? "1" : "0"}>
                  {!crit ? (
                    <div style={{padding:"8px 12px",borderRadius:6,background:"#f5f5f5"}}>
                      <Pic n="warn"/>Pas de valeur critique disponible.
                    </div>
                  ) : G <= crit.p5 ? (
                    <div style={{padding:"8px 12px",borderRadius:6,
                      background:"#f0fff4",border:"1px solid #2a9d8f",fontSize:13,color:"#2a9d8f",fontWeight:600}}>
                      <Pic n="ok"/>G = {vf(G)} ≤ G₅% = {vf(crit.p5)} → Aucun laboratoire rejeté. Test terminé !
                    </div>
                  ) : G > crit.p1 ? (
                    <div style={{padding:"8px 12px",borderRadius:6,
                      background:"#fff5f5",border:"1px solid #e63946",fontSize:13,color:"#e63946",fontWeight:600}}>
                      <Pic n="ko"/>G = {vf(G)} &gt; G₁% = {vf(crit.p1)} → Le Labo {idxSusp+1} est <strong>aberrant</strong> : il est écarté.
                      <button onClick={()=>{
                        const newActifs = labosActifs.filter(i=>i!==idxSusp);
                        setLabosActifs(newActifs);
                        setLabosEliminésG([...labosEliminésG, idxSusp]);
                        setIterGrubbs(g=>g+1);
                        setQuestionActive(true);
                        setFeedback(null);
                      }}
                        style={{marginLeft:12,padding:"3px 10px",borderRadius:4,border:"none",
                          background:"#e63946",color:"white",cursor:"pointer",fontSize:12}}>
                        Écarter et recommencer →
                      </button>
                    </div>
                  ) : (
                    <div style={{padding:"8px 12px",borderRadius:6,
                      background:"#fff8f0",border:"1px solid #e9a824",fontSize:13,color:"#e9a824",fontWeight:600}}>
                      <Pic n="warn"/>G₅% = {vf(crit.p5)} &lt; G = {vf(G)} ≤ G₁% = {vf(crit.p1)} → Le Labo {idxSusp+1} est <strong>isolé</strong> (douteux) : la norme le signale mais le <strong>conserve</strong>.
                      <div style={{marginTop:8,display:"flex",gap:8,flexWrap:"wrap"}}>
                      <button onClick={()=>{
                        if (!labosDouteuxG.includes(idxSusp)) setLabosDouteuxG([...labosDouteuxG, idxSusp]);
                        setEtape("resultats");
                      }}
                        style={{padding:"3px 10px",borderRadius:4,border:"none",
                          background:"#e9a824",color:"white",cursor:"pointer",fontSize:12}}>
                        Le conserver et calculer s<sub>r</sub> et s<sub>R</sub> →
                      </button>
                      <button onClick={()=>{
                        const newActifs = labosActifs.filter(i=>i!==idxSusp);
                        setLabosActifs(newActifs);
                        setLabosEliminésG([...labosEliminésG, idxSusp]);
                        setIterGrubbs(g=>g+1);
                        setQuestionActive(true);
                        setFeedback(null);
                      }}
                        title="À ne faire que si une cause technique est identifiée"
                        style={{padding:"3px 10px",borderRadius:4,border:"1px solid #e9a824",
                          background:"white",color:"#b7791f",cursor:"pointer",fontSize:12}}>
                        L'écarter quand même (cause technique identifiée) →
                      </button>
                      </div>
                    </div>
                  )}

                  {G <= crit?.p5 && etape==="grubbs" && (
                    <button onClick={()=>setEtape("resultats")}
                      style={{marginTop:10,padding:"6px 16px",borderRadius:6,border:"none",
                        background:"#2a9d8f",color:"white",cursor:"pointer",fontWeight:600}}>
                      Calculer Sr et SR →
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* ── RÉSULTATS FINAUX ── */}
        {etape==="resultats" && (() => {
          const {Sr, SR, SL, ybar, k} = calcResultats(labosActifs);
          return (
            <div style={cardStyle}>
              <div style={{fontWeight:700,color:"#2a9d8f",fontSize:15,marginBottom:12}}>
                <Pic n="ok"/>Résultats finaux — {k} laboratoires retenus
              </div>
              <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                {[
                  {label:"Moyenne générale ȳ", val:`${vf(ybar)} ${unite}`, color:"#333"},
                  {label:"Écart-type de répétabilité Sᵣ", val:`${Sr} ${unite}`, color:"#2a6099",
                   desc:"Variabilité intra-laboratoire"},
                  {label:"Écart-type inter-labo SL", val:`${SL} ${unite}`, color:"#e9a824",
                   desc:"Variabilité entre laboratoires"},
                  {label:"Écart-type de reproductibilité S_R", val:`${SR} ${unite}`, color:"#c0392b",
                   desc:"Variabilité globale (S²R = S²L + S²r)"},
                ].map(({label,val,color,desc})=>(
                  <div key={label} style={{flex:"1 1 200px",padding:"12px 16px",
                    borderRadius:8,border:`2px solid ${color}20`,background:`${color}08`}}>
                    <div style={{fontSize:12,color:"#888",marginBottom:4}}>{label}</div>
                    <div style={{fontSize:20,fontWeight:700,color}}>{val}</div>
                    {desc && <div style={{fontSize:11,color:"#aaa",marginTop:4}}>{desc}</div>}
                  </div>
                ))}
              </div>

              {(labosEliminésC.length + labosEliminésG.length) > 2*p/9 && (
                <div style={{marginTop:10,padding:"6px 10px",borderRadius:6,background:"#fff8f0",border:"1px solid #e9a824",fontSize:12,color:"#92400e"}}>
                  <Pic n="warn"/>Plus de 2/9 des laboratoires ont été écartés : la norme invite alors à s'interroger sur l'étude elle-même (méthode mal décrite, échantillon instable…), plutôt qu'à poursuivre le calcul.
                </div>
              )}
              {/* Résumé labos */}
              <div style={{marginTop:12,fontSize:12,color:"#555"}}>
                {labosEliminésC.length>0 && <div><Pic n="ko"/>Écartés (Cochran) : {labosEliminésC.map(i=>`Labo ${i+1}`).join(", ")}</div>}
                {labosDouteuxC.length>0 && <div><Pic n="warn"/>Isolés, conservés (Cochran) : {labosDouteuxC.map(i=>`Labo ${i+1}`).join(", ")}</div>}
                {labosEliminésG.length>0 && <div><Pic n="ko"/>Écartés (Grubbs) : {labosEliminésG.map(i=>`Labo ${i+1}`).join(", ")}</div>}
                {labosDouteuxG.length>0 && <div><Pic n="warn"/>Isolés, conservés (Grubbs) : {labosDouteuxG.map(i=>`Labo ${i+1}`).join(", ")}</div>}
              </div>

              <button onClick={()=>{
                setDonnees(null); setEtape("config"); setMode("auto");
                setLabosActifs([]); setLabosEliminésC([]); setLabosEliminésG([]);
                setLabosDouteuxC([]); setLabosDouteuxG([]);
              }}
                style={{marginTop:12,padding:"6px 16px",borderRadius:6,border:"none",
                  background:"#c0392b",color:"white",cursor:"pointer",fontWeight:600}}>
                <Pic n="refresh"/>Nouvelle étude
              </button>
            </div>
          );
        })()}
      </>}

    </div>
  );
}

// ── Composant saisie manuelle ──
export function ManualInput({p, n, cible, onValidate}) {
  const [inputMode, setInputMode] = useState("essais");
  const [pasteText, setPasteText] = useState("");
  const [pasteError, setPasteError] = useState("");
  const [vals, setVals] = useState(
    Array.from({length:p}, ()=>Array(n).fill(""))
  );
  const [moys, setMoys] = useState(Array(p).fill(""));
  const [ects, setEcts] = useState(Array(p).fill(""));

  const valider = () => {
    if (inputMode==="essais") {
      const data = vals.map(col=>col.map(v=>parseFloat(v)||0));
      const m = data.map(col=>parseFloat((col.reduce((a,b)=>a+b,0)/n).toFixed(4)));
      const e = data.map((col,i)=>parseFloat(Math.sqrt(col.reduce((a,v)=>a+(v-m[i])**2,0)/(n-1)).toFixed(4)));
      onValidate(data, m, e);
    } else {
      const m = moys.map(v=>parseFloat(v)||0);
      const e = ects.map(v=>parseFloat(v)||0);
      // Des essais fictifs qui ont exactement la moyenne et l'écart-type saisis (le tableau reste cohérent)
      const data = m.map((mu,i)=>{
        const z = Array.from({length:n},()=>Math.random()-0.5);
        const zm = z.reduce((a,b)=>a+b,0)/n;
        const zs = Math.sqrt(z.reduce((a,b)=>a+(b-zm)**2,0)/(n-1)) || 1;
        return z.map(x=>parseFloat((mu+(x-zm)/zs*e[i]).toFixed(4)));
      });
      onValidate(data, m, e);
    }
  };

  return (
    <div>
      {/* Boutons choix mode */}
      <div style={{display:"flex", gap:8, marginBottom:12, flexWrap:"wrap"}}>
        <button onClick={()=>setInputMode("essais")}
          style={{padding:"4px 12px", borderRadius:5, border:`1px solid #c0392b`,
            background:inputMode==="essais"?"#c0392b":"white",
            color:inputMode==="essais"?"white":"#c0392b", cursor:"pointer"}}>
          Saisir les essais individuels
        </button>
        <button onClick={()=>setInputMode("stats")}
          style={{padding:"4px 12px", borderRadius:5, border:`1px solid #c0392b`,
            background:inputMode==="stats"?"#c0392b":"white",
            color:inputMode==="stats"?"white":"#c0392b", cursor:"pointer"}}>
          Saisir moyenne + écart-type
        </button>
        <button onClick={()=>setInputMode("paste")}
          style={{padding:"4px 12px", borderRadius:5, border:`1px solid #c0392b`,
            background:inputMode==="paste"?"#c0392b":"white",
            color:inputMode==="paste"?"white":"#c0392b", cursor:"pointer"}}>
          <Pic n="clipboard"/>Coller depuis tableur
        </button>
      </div>

      {/* Saisie essais individuels */}
      {inputMode==="essais" && (
        <div style={{overflowX:"auto"}}>
          <table style={{borderCollapse:"collapse"}}>
            <thead>
              <tr>
                <th style={{padding:"4px 8px", border:"1px solid #ddd", background:"#f5f5f5"}}>Essai</th>
                {Array.from({length:p},(_,i)=>(
                  <th key={i} style={{padding:"4px 8px", border:"1px solid #ddd", background:"#f5f5f5"}}>
                    Labo {i+1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({length:n},(_,j)=>(
                <tr key={j}>
                  <td style={{padding:"4px 8px", border:"1px solid #ddd", fontWeight:600}}>{j+1}</td>
                  {Array.from({length:p},(_,i)=>(
                    <td key={i} style={{padding:"2px 4px", border:"1px solid #ddd"}}>
                      <input type="number" step="0.001" value={vals[i][j]}
                        onChange={e=>{
                          const nv=[...vals];
                          nv[i]=[...nv[i]]; nv[i][j]=e.target.value;
                          setVals(nv);
                        }}
                        style={{width:70, padding:"2px 4px", border:"none",
                          textAlign:"center", fontSize:12}}/>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={valider}
            style={{marginTop:12, padding:"6px 16px", borderRadius:6, border:"none",
              background:"#c0392b", color:"white", cursor:"pointer", fontWeight:600}}>
            <Pic n="ok"/>Valider les données →
          </button>
        </div>
      )}

      {/* Saisie moyenne + écart-type */}
      {inputMode==="stats" && (
        <div style={{overflowX:"auto"}}>
          <table style={{borderCollapse:"collapse"}}>
            <thead>
              <tr>
                <th style={{padding:"4px 8px", border:"1px solid #ddd", background:"#f5f5f5"}}>Stat</th>
                {Array.from({length:p},(_,i)=>(
                  <th key={i} style={{padding:"4px 8px", border:"1px solid #ddd", background:"#f5f5f5"}}>
                    Labo {i+1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{padding:"4px 8px", border:"1px solid #ddd", fontWeight:700}}>ȳᵢ</td>
                {Array.from({length:p},(_,i)=>(
                  <td key={i} style={{padding:"2px 4px", border:"1px solid #ddd"}}>
                    <input type="number" step="0.001" value={moys[i]}
                      onChange={e=>{const nv=[...moys]; nv[i]=e.target.value; setMoys(nv);}}
                      style={{width:70, padding:"2px 4px", border:"none",
                        textAlign:"center", fontSize:12}}/>
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{padding:"4px 8px", border:"1px solid #ddd", fontWeight:700}}>sᵢ</td>
                {Array.from({length:p},(_,i)=>(
                  <td key={i} style={{padding:"2px 4px", border:"1px solid #ddd"}}>
                    <input type="number" step="0.0001" value={ects[i]}
                      onChange={e=>{const nv=[...ects]; nv[i]=e.target.value; setEcts(nv);}}
                      style={{width:70, padding:"2px 4px", border:"none",
                        textAlign:"center", fontSize:12}}/>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <button onClick={valider}
            style={{marginTop:12, padding:"6px 16px", borderRadius:6, border:"none",
              background:"#c0392b", color:"white", cursor:"pointer", fontWeight:600}}>
            <Pic n="ok"/>Valider les données →
          </button>
        </div>
      )}

      {/* Coller depuis tableur */}
      {inputMode==="paste" && (
        <div style={{display:"flex", flexDirection:"column", gap:8}}>
          <div style={{fontSize:12, color:"#555", background:"#f8f8f8",
            padding:"8px 12px", borderRadius:6, border:"1px solid #ddd"}}>
            <strong>Instructions :</strong> Copiez vos données depuis Excel ou LibreOffice Calc,
            puis collez-les ci-dessous. Le tableau doit avoir <strong>{n} lignes</strong> et{" "}
            <strong>{p} colonnes</strong> (une colonne par labo, une ligne par essai). Pas d'en-têtes !
          </div>
          <textarea
            placeholder={`Collez ici vos données (${n} lignes × ${p} colonnes)`}
            value={pasteText}
            onChange={e=>{setPasteText(e.target.value); setPasteError("");}}
            style={{width:"100%", height:150, padding:"8px", fontFamily:"monospace",
              fontSize:12, borderRadius:6, border:"1px solid #ccc", boxSizing:"border-box"}}
          />
          {pasteError && (
            <div style={{color:"#e63946", fontSize:12, padding:"4px 8px",
              background:"#fff5f5", borderRadius:4, border:"1px solid #ffcccc"}}>
              <Pic n="warn"/>{pasteError}
            </div>
          )}
          <button onClick={()=>{
            const lignes = pasteText.trim().split("\n")
              .map(l=>l.trim().split(/\t|;/).map(v=>parseFloat(v.replace(",","."))));
            if (lignes.length !== n) {
              setPasteError(`${lignes.length} lignes trouvées, ${n} attendues.`); return;
            }
            if (lignes[0].length !== p) {
              setPasteError(`${lignes[0].length} colonnes trouvées, ${p} attendues.`); return;
            }
            if (lignes.some(l=>l.some(isNaN))) {
              setPasteError("Certaines valeurs ne sont pas des nombres."); return;
            }
            const data = Array.from({length:p},(_,i)=>
              lignes.map(ligne=>parseFloat(ligne[i].toFixed(3)))
            );
            const m = data.map(col=>parseFloat((col.reduce((a,b)=>a+b,0)/n).toFixed(4)));
            const e = data.map((col,i)=>parseFloat(Math.sqrt(col.reduce((a,v)=>a+(v-m[i])**2,0)/(n-1)).toFixed(4)));
            onValidate(data, m, e);
          }}
            style={{padding:"6px 16px", borderRadius:6, border:"none",
              background:"#c0392b", color:"white", cursor:"pointer", fontWeight:600,
              alignSelf:"flex-start"}}>
            <Pic n="ok"/>Importer les données →
          </button>
        </div>
      )}

    </div>
  );
}



// ════════════════════════════════════════════════════════════════
//  OUTILS COMMUNS : statistiques, procédure de la norme, dessins
// ════════════════════════════════════════════════════════════════
const moy = v => v.reduce((a, b) => a + b, 0) / v.length;
const ect = v => { const m = moy(v); return Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (v.length - 1)); };
// Garde seulement les pièges dont la valeur est franchement différente de la bonne réponse (sinon confusion avec la tolérance)
const piegesLoin = (liste, vrai) => liste.filter(([v]) => isFinite(v) && Math.abs(v - vrai) > 0.09 * Math.abs(vrai));
const COUL = ['#e63946', '#2a9d8f', '#e9a824', '#2a6099', '#6a4c93', '#f4a261', '#264653', '#457b9d', '#d62828', '#2b9348', '#023e8a', '#7b2d8b'];

// Une passe du test de Cochran sur les laboratoires `actifs` : C = s²max / Σ s²i
function passeCochran(s, actifs, n) {
  const s2 = actifs.map(i => s[i] ** 2), tot = s2.reduce((a, b) => a + b, 0), k = s2.indexOf(Math.max(...s2));
  const crit = tableCochran[actifs.length]?.[n];
  return { C: s2[k] / tot, lab: actifs[k], crit };
}
// Une passe du test de Grubbs (valeur aberrante isolée, la plus grande des deux : haute ou basse) sur les moyennes
function passeGrubbs(m, actifs) {
  const mm = actifs.map(i => m[i]), yb = moy(mm), sy = ect(mm);
  const gH = (Math.max(...mm) - yb) / sy, gB = (yb - Math.min(...mm)) / sy;
  const haut = gH >= gB;
  const lab = actifs[mm.indexOf(haut ? Math.max(...mm) : Math.min(...mm))];
  return { G: Math.max(gH, gB), lab, ybar: yb, sy, crit: tableGrubbs[actifs.length] };
}
const verdict = (x, crit) => !crit ? null : x <= crit.p5 ? 'correct' : x <= crit.p1 ? 'isole' : 'aberrant';

// Atelier manipulable : on décale ou on disperse un laboratoire et les deux tests réagissent en direct
const ALEA = [[-1.1, 0.4, 0.9, -0.2], [0.6, -0.8, 0.1, 0.2], [-0.3, 1.2, -0.7, -0.2], [0.8, 0.3, -0.4, -0.7], [-0.6, -0.1, 1.1, -0.4], [0.2, -1.0, -0.2, 1.0], [1.0, -0.3, -0.9, 0.2], [-0.8, 0.7, 0.3, -0.2]];
const COULEUR_V = { correct: ['#e7f6ec', '#1b6b36'], isole: ['#fdf1dc', '#8a5300'], aberrant: ['#fde8ea', '#a01020'] };
function AtelierLabos() {
  const [lab, setLab] = useState(2);
  const [biais, setBiais] = useState(Array(8).fill(0).map((_, i) => [0.02, -0.04, 0.01, 0.05, -0.02, 0.03, -0.01, -0.03][i]));
  const [disp, setDisp] = useState(Array(8).fill(0.05));
  const data = biais.map((b, i) => ALEA[i].map(a => 10 + b + a * disp[i]));
  const m = data.map(moy), sd = data.map(ect), actifs = [0, 1, 2, 3, 4, 5, 6, 7];
  const c = passeCochran(sd, actifs, 4), g = passeGrubbs(m, actifs);
  const jauge = (nom, val, crit, max, qui) => {
    const v = verdict(val, crit), [fond, txt] = COULEUR_V[v], pc = x => `${Math.min(100, x / max * 100)}%`;
    return (
      <div style={{ flex: '1 1 240px', background: fond, color: txt, borderRadius: 10, padding: '8px 10px' }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>{nom} = {fmt(val, 3)}</div>
        <div style={{ position: 'relative', height: 12, background: '#fff', borderRadius: 6, margin: '6px 0' }}>
          <div style={{ width: pc(val), height: '100%', background: txt, borderRadius: 6, transition: 'width .2s' }}/>
          {[crit.p5, crit.p1].map(x => <div key={x} style={{ position: 'absolute', left: pc(x), top: -3, width: 2, height: 18, background: '#0f172a' }}/>)}
        </div>
        <div style={{ fontSize: 13 }}>laboratoire {qui + 1} : <b>{NOM_VERDICT[v]}</b> (repères {fmt(crit.p5, 3)} et {fmt(crit.p1, 3)})</div>
      </div>);
  };
  const regle = (nom, val, set, min, max, aff) => (
    <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: KIT.txt, marginTop: 6 }}>{nom} : {aff}
      <input type="range" min={min} max={max} step="0.01" value={val} aria-label={nom} onChange={e => set(x => x.map((y, i) => i === lab ? +e.target.value : y))} style={{ width: '100%', minHeight: 32 }}/>
    </label>);
  return (
    <div style={{ ...styleBoite, marginBottom: 14 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt }}>Jouez avec un laboratoire</div>
      <div style={{ fontSize: 13, color: KIT.txt2, margin: '2px 0 8px' }}>8 laboratoires, 4 essais chacun. Choisissez-en un, puis décalez-le ou dispersez ses essais.</div>
      <NuagePoints compact data={data} moyennes cible={10} unite="mmol/L"/>
      <div style={{ fontSize: 13, color: KIT.txt2, textAlign: 'center' }}>Trait : moyenne du laboratoire. Pointillés : référence 10,00.</div>
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
        <label style={{ fontSize: 14, fontWeight: 600, color: KIT.txt }}>Laboratoire réglé{' '}
          <select value={lab} onChange={e => setLab(+e.target.value)} style={{ fontSize: 15, padding: '6px 10px', borderRadius: 8 }}>
            {actifs.map(i => <option key={i} value={i}>{i + 1}</option>)}
          </select>
        </label>
      </div>
      {regle('Décalage de sa moyenne (justesse)', biais[lab], setBiais, -0.5, 0.5, `${biais[lab] >= 0 ? '+' : ''}${fmt(biais[lab], 2)} mmol/L`)}
      {regle('Dispersion de ses essais (répétabilité)', disp[lab], setDisp, 0.01, 0.3, fmt(disp[lab], 2))}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
        {jauge('Cochran C', c.C, c.crit, 1, c.lab)}
        {jauge('Grubbs G', g.G, g.crit, 2.6, g.lab)}
      </div>
    </div>
  );
}

// Fidélité (ISO 5725-2) : s_r² = moyenne des s_i², s_L² = s²(ȳ) − s_r²/n, s_R² = s_L² + s_r²
function fidelite(m, s, actifs, n) {
  const sr2 = actifs.reduce((a, i) => a + s[i] ** 2, 0) / actifs.length;
  const sy2 = ect(actifs.map(i => m[i])) ** 2;
  const sL2 = Math.max(sy2 - sr2 / n, 0);
  return { ybar: moy(actifs.map(i => m[i])), sy: Math.sqrt(sy2), sr: Math.sqrt(sr2), sL: Math.sqrt(sL2), sR: Math.sqrt(sL2 + sr2) };
}
// La procédure complète de la norme : Cochran (répété tant qu'un laboratoire est aberrant), puis Grubbs (idem).
// Un laboratoire « isolé » est signalé mais conservé ; un laboratoire « aberrant » est écarté.
function procedureISO(data) {
  const n = data[0].length, m = data.map(moy), s = data.map(ect);
  let actifs = data.map((_, i) => i);
  const journal = [];
  for (let t = 0; t < 6; t++) {
    const r = passeCochran(s, actifs, n), v = verdict(r.C, r.crit);
    journal.push({ test: 'C', p: actifs.length, val: r.C, lab: r.lab, crit: r.crit, verdict: v });
    if (v !== 'aberrant') break;
    actifs = actifs.filter(i => i !== r.lab);
  }
  for (let t = 0; t < 6; t++) {
    const r = passeGrubbs(m, actifs), v = verdict(r.G, r.crit);
    journal.push({ test: 'G', p: actifs.length, val: r.G, lab: r.lab, crit: r.crit, verdict: v, ybar: r.ybar, sy: r.sy });
    if (v !== 'aberrant') break;
    actifs = actifs.filter(i => i !== r.lab);
  }
  return { m, s, n, actifs, journal, res: fidelite(m, s, actifs, n) };
}
const NOM_VERDICT = { correct: 'correct', isole: 'isolé (douteux)', aberrant: 'aberrant' };

// Les hypothèses de travail : elles sont explicites, car toute l'interprétation en dépend.
function HypothesesInterlabo({ defaut = true, focus = false }) {
  const [ouvert, setOuvert] = useState(defaut);
  const li = (t, d) => <li style={{ marginBottom: 4 }}><strong>{t}</strong> {d}</li>;
  return (
    <div style={focus ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {}}>
      <Section titre="Hypothèses de travail (ISO 5725)" ouvert={ouvert} onBascule={() => setOuvert(o => !o)}>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
          {li('Un échantillon homogène et stable,', 'envoyé à tous les laboratoires : les différences observées viennent de la méthode et des laboratoires, pas de l’échantillon.')}
          {li('Le modèle de la norme :', <>y<sub>ij</sub> = m + B<sub>i</sub> + e<sub>ij</sub>. Le résultat de l’essai j du laboratoire i est la valeur moyenne m, plus un écart propre au laboratoire B<sub>i</sub> (variance σ<sub>L</sub>²), plus un écart aléatoire e<sub>ij</sub> (variance σ<sub>r</sub>²).</>)}
          {li(<>Les écarts aléatoires suivent une loi normale</>, 'hypothèse admise par les deux tests (leurs valeurs critiques en dépendent), mais vérifiée par aucun des deux.')}
          {li(<>Même variance σ<sub>r</sub>² dans tous les laboratoires :</>, 'c’est ce que contrôle le test de Cochran (un laboratoire plus dispersé que les autres est suspect). Avec 3 à 6 essais, l’écart-type de chaque laboratoire est lui-même très imprécis.')}
          {li('Des laboratoires indépendants', 'les uns des autres (pas de méthode ni d’étalon communs qui biaiseraient tous les résultats dans le même sens).')}
          {li('Les moyennes des laboratoires suivent une loi normale.', 'Le test de Grubbs repère une moyenne trop éloignée des autres.')}
          {li('Des essais indépendants,', 'réalisés dans des conditions de répétabilité (même opérateur, même appareil, court intervalle de temps), et le même nombre n d’essais dans chaque laboratoire.')}
          {li('Au moins 8 laboratoires', 'sont recommandés par la norme ; les tests de Cochran et de Grubbs utilisent les tables de valeurs critiques de la norme (ici n ≤ 6 essais, p ≤ 20 laboratoires).')}
          {li('Aberrant ou isolé :', 'au-delà du seuil de 1 %, la valeur est aberrante et le laboratoire est écarté ; entre 5 % et 1 %, elle est isolée (douteuse) : on la signale mais on la conserve, sauf cause technique identifiée.')}
          {li('Seuls des tests sur une valeur à la fois sont traités', '(pas le double test de Grubbs de la norme). Si plus de 2/9 des laboratoires sont écartés, la norme invite à remettre en cause l’étude elle-même.')}
          {li('Un test statistique suspecte, il ne prouve pas :', 'on cherche la cause d’une anomalie avant d’écarter un laboratoire.')}
          {li('Fidélité n’est pas justesse :', 'cette étude mesure la dispersion (répétabilité s_r, reproductibilité s_R), pas l’écart à la valeur vraie.')}
        </ul>
      </Section>
    </div>
  );
}

// Les valeurs critiques de la norme (extraits) : Cochran pour n essais, Grubbs pour p laboratoires
function TablesCritiques({ pMin = 5, pMax = 12, nMin = 2, nMax = 6, surligne = false }) {
  const [ouvert, setOuvert] = useState(true);
  const ps = Array.from({ length: pMax - pMin + 1 }, (_, i) => pMin + i), ns = Array.from({ length: nMax - nMin + 1 }, (_, i) => nMin + i);
  const c = { padding: '3px 7px', border: `1px solid ${KIT.bord}`, textAlign: 'center', fontSize: 12.5 };
  const h = { ...c, background: '#f1f5f9', fontWeight: 700 };
  const cochran = cle => (
    <table style={{ borderCollapse: 'collapse' }}>
      <thead><tr><th style={h}>p \ n</th>{ns.map(n => <th key={n} style={h}>{n}</th>)}</tr></thead>
      <tbody>{ps.map(p => <tr key={p}><td style={h}>{p}</td>{ns.map(n => <td key={n} style={c}>{fmt(tableCochran[p][n][cle], 3)}</td>)}</tr>)}</tbody>
    </table>
  );
  return (
    <div style={surligne ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {}}>
      <Section titre="Valeurs critiques (norme ISO 5725-2)" ouvert={ouvert} onBascule={() => setOuvert(o => !o)}>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div><div style={{ fontWeight: 700, fontSize: 13, color: KIT.txt, marginBottom: 3 }}>Cochran, C₅ % (n essais par laboratoire, p laboratoires)</div>{cochran('p5')}</div>
          <div><div style={{ fontWeight: 700, fontSize: 13, color: KIT.txt, marginBottom: 3 }}>Cochran, C₁ %</div>{cochran('p1')}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: KIT.txt, marginBottom: 3 }}>Grubbs (p laboratoires)</div>
            <table style={{ borderCollapse: 'collapse' }}>
              <thead><tr><th style={h}>p</th><th style={h}>G₅ %</th><th style={h}>G₁ %</th></tr></thead>
              <tbody>{ps.map(p => <tr key={p}><td style={h}>{p}</td><td style={c}>{fmt(tableGrubbs[p].p5, 3)}</td><td style={c}>{fmt(tableGrubbs[p].p1, 3)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 6 }}>Statistique ≤ valeur à 5 % : laboratoire correct. Entre 5 % et 1 % : isolé (douteux). Au-delà de 1 % : aberrant.</div>
      </Section>
    </div>
  );
}

// Les résultats des laboratoires : chaque point est un essai, le trait est la moyenne du laboratoire
function NuagePoints({ data, ecartes = [], isoles = [], moyennes = false, cible = null, unite = '', surligne = false, compact = false }) {
  const p = data.length, W = compact ? 340 : 620, H = 270, ml = compact ? 46 : 54, mr = compact ? 6 : 12, mt = 14, mb = 36, demi = compact ? 14 : 22;
  const tous = data.flat();
  let lo = Math.min(...tous, cible ?? Infinity), hi = Math.max(...tous, cible ?? -Infinity);
  const pad = (hi - lo) * 0.08 || 0.1; lo -= pad; hi += pad;
  const X = i => ml + (i + 0.5) * (W - ml - mr) / p, Y = v => mt + (hi - v) / (hi - lo) * (H - mt - mb);
  // Graduations « rondes » (pas de 1, 2 ou 5 × une puissance de 10)
  const brut = (hi - lo) / 5, pw = Math.pow(10, Math.floor(Math.log10(brut))), pas = [1, 2, 5, 10].map(k => k * pw).find(x => x >= brut);
  const graduations = []; for (let g = Math.ceil(lo / pas) * pas; g <= hi + 1e-9; g += pas) graduations.push(parseFloat(g.toFixed(8)));
  const dec = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9));
  return (
    <div style={{ ...styleBoite, ...(surligne ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3 } : {}) }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Résultats des essais de chaque laboratoire" style={{ width: '100%', height: 'auto', display: 'block', maxWidth: compact ? 480 : undefined, margin: '0 auto' }}>
        {graduations.map((g, k) => <g key={k}><line x1={ml} x2={W - mr} y1={Y(g)} y2={Y(g)} stroke="#e2e8f0"/><text x={ml - 6} y={Y(g) + 4} textAnchor="end" fontSize="11.5" fill="#334155">{fmt(g, dec)}</text></g>)}
        {cible != null && <line x1={ml} x2={W - mr} y1={Y(cible)} y2={Y(cible)} stroke="#334155" strokeDasharray="5 4"/>}
        {data.map((essais, i) => {
          const ec = ecartes.includes(i), is = isoles.includes(i), col = ec ? '#94a3b8' : is ? '#d97706' : COUL[i % COUL.length];
          return (
            <g key={i} opacity={ec ? 0.55 : 1}>
              {essais.map((v, j) => <circle key={j} cx={X(i) + (j - (essais.length - 1) / 2) * (compact ? 6 : 9)} cy={Y(v)} r="3.6" fill={col}/>)}
              {moyennes && <line x1={X(i) - demi} x2={X(i) + demi} y1={Y(moy(essais))} y2={Y(moy(essais))} stroke={col} strokeWidth="2.5"/>}
              <text x={X(i)} y={H - 16} textAnchor="middle" fontSize="12" fontWeight="700" fill={col}>{i + 1}</text>
            </g>
          );
        })}
        <text x={(ml + W - mr) / 2} y={H - 2} textAnchor="middle" fontSize="11.5" fill="#334155">{compact ? `laboratoire (essais en ${unite})` : <>laboratoire{unite ? ` — essais en ${unite}` : ''}{moyennes ? ' — trait : moyenne' : ''}{cible != null ? ` — pointillés : référence ${fmt(cible, 2)}` : ''}</>}</text>
      </svg>
    </div>
  );
}

// Les lois normales N(ȳ_i ; s_i) de chaque laboratoire, tracées sans dépendance externe
function GaussiennesSVG({ data, ecartes = [], isoles = [], cible = null, unite = '', surligne = false }) {
  const p = data.length, W = 620, H = 250, ml = 46, mr = 12, mt = 14, mb = 40;
  const m = data.map(moy), s = data.map(ect), sMed = [...s].sort((a, b) => a - b)[Math.floor(p / 2)];
  const lo = Math.min(...m) - 4 * sMed, hi = Math.max(...m) + 4 * sMed;
  const pdf = (x, i) => Math.exp(-0.5 * ((x - m[i]) / s[i]) ** 2) / (s[i] * Math.sqrt(2 * Math.PI));
  const yMax = Math.max(...s.map((si, i) => pdf(m[i], i))) * 1.08;
  const X = x => ml + (x - lo) / (hi - lo) * (W - ml - mr), Y = y => mt + (1 - y / yMax) * (H - mt - mb);
  const N = 240, xs = Array.from({ length: N + 1 }, (_, k) => lo + (hi - lo) * k / N);
  const brut = (hi - lo) / 6, pw = Math.pow(10, Math.floor(Math.log10(brut))), pas = [1, 2, 5, 10].map(k => k * pw).find(x => x >= brut);
  const grad = []; for (let g = Math.ceil(lo / pas) * pas; g <= hi + 1e-9; g += pas) grad.push(parseFloat(g.toFixed(8)));
  const dec = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9));
  return (
    <div style={{ ...styleBoite, ...(surligne ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3 } : {}) }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Lois normales de chaque laboratoire" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <line x1={ml} x2={W - mr} y1={Y(0)} y2={Y(0)} stroke="#94a3b8"/>
        {grad.map(g => <g key={g}><line x1={X(g)} x2={X(g)} y1={Y(0)} y2={Y(0) + 4} stroke="#94a3b8"/><text x={X(g)} y={Y(0) + 17} textAnchor="middle" fontSize="11.5" fill="#334155">{fmt(g, dec)}</text></g>)}
        {cible != null && cible > lo && cible < hi && <line x1={X(cible)} x2={X(cible)} y1={mt} y2={Y(0)} stroke="#334155" strokeDasharray="5 4"/>}
        {data.map((_, i) => {
          const ec = ecartes.includes(i), is = isoles.includes(i), col = ec ? '#94a3b8' : is ? '#d97706' : COUL[i % COUL.length];
          const d = xs.map((x, k) => `${k ? 'L' : 'M'}${X(x).toFixed(1)},${Y(pdf(x, i)).toFixed(1)}`).join(' ');
          const xp = Math.min(Math.max(X(m[i]), ml + 6), W - mr - 6), yp = Math.max(Y(pdf(m[i], i)) - 5, mt + 8);
          return <g key={i} opacity={ec ? 0.5 : 1}><path d={d} fill="none" stroke={col} strokeWidth="2" strokeDasharray={is ? '6 3' : undefined}/><text x={xp} y={yp} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={col}>{i + 1}</text></g>;
        })}
        <text x={(ml + W - mr) / 2} y={H - 3} textAnchor="middle" fontSize="11.5" fill="#334155">résultat{unite ? ` (${unite})` : ''} — une courbe par laboratoire, N(ȳᵢ ; sᵢ){cible != null ? ' — pointillés : valeur de référence' : ''}</text>
      </svg>
    </div>
  );
}

// Écriture d'un résultat : U à 2 chiffres significatifs (arrondi par excès), valeur au même rang décimal
function ecritureResultat(m, U) {
  const e = Math.floor(Math.log10(U)), d = Math.max(0, 1 - e), f = 10 ** d;
  const Ur = Math.ceil(U * f - 1e-9) / f;
  return { d, m: m.toFixed(d).replace('.', ','), U: Ur.toFixed(d).replace('.', ',') };
}

function TableauEssais({ data, unite, stats, ecartes = [], isoles = [], focus = false, masque = -1 }) {
  const n = data[0].length, m = data.map(moy), s = data.map(ect);
  const c = { padding: '3px 7px', border: `1px solid ${KIT.bord}`, textAlign: 'center', fontSize: 13.5 };
  const h = { ...c, background: '#f1f5f9', fontWeight: 700 };
  return (
    <div style={{ overflowX: 'auto', ...(focus ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 6 } : {}) }}>
      <table style={{ borderCollapse: 'collapse', minWidth: '100%' }}>
        <thead><tr><th style={h}>Laboratoire</th>{data.map((_, i) => <th key={i} style={{ ...h, color: ecartes.includes(i) ? '#94a3b8' : isoles.includes(i) ? '#b45309' : COUL[i % COUL.length] }}>{i + 1}{ecartes.includes(i) ? <> <Pic n="x"/></> : isoles.includes(i) ? <> <Pic n="warn"/></> : ''}</th>)}</tr></thead>
        <tbody>
          {Array.from({ length: n }, (_, j) => <tr key={j}><td style={h}>Essai {j + 1}</td>{data.map((col, i) => <td key={i} style={{ ...c, opacity: ecartes.includes(i) ? 0.45 : 1 }}>{fmt(col[j], 2)}</td>)}</tr>)}
          {stats && <>
            <tr><td style={{ ...h, background: '#eff6ff' }}>{avecIndices('ȳ_i')} ({unite})</td>{m.map((x, i) => <td key={i} style={{ ...c, background: '#eff6ff', fontWeight: 700, opacity: ecartes.includes(i) ? 0.45 : 1 }}>{i === masque ? '?' : fmt(x, 3)}</td>)}</tr>
            <tr><td style={{ ...h, background: '#fff7ed' }}>{avecIndices('s_i')} ({unite})</td>{s.map((x, i) => <td key={i} style={{ ...c, background: '#fff7ed', fontWeight: 700, opacity: ecartes.includes(i) ? 0.45 : 1 }}>{i === masque ? '?' : fmt(x, 3)}</td>)}</tr>
          </>}
        </tbody>
      </table>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  PARCOURS GUIDÉ : une campagne de 8 laboratoires, n = 4 essais
//  (un laboratoire très dispersé, un laboratoire dont la moyenne est haute)
// ════════════════════════════════════════════════════════════════
const DG = [[10.02, 9.97, 10.05, 9.99], [9.94, 10.01, 9.96, 10.03], [10.20, 9.62, 10.35, 9.78], [10.06, 10.11, 10.03, 10.08],
  [9.98, 10.04, 9.93, 10.01], [10.18, 10.22, 10.15, 10.25], [9.96, 10.00, 10.07, 9.95], [10.03, 9.99, 10.08, 10.02]];
const REF_G = 10.00, UNITE_G = 'mmol/L';
const PG = (() => {
  const proc = procedureISO(DG), m = proc.m, s = proc.s;
  const tout = DG.map((_, i) => i), sans3 = tout.filter(i => i !== 2);
  const c8 = passeCochran(s, tout, 4), c7 = passeCochran(s, sans3, 4), g7 = passeGrubbs(m, sans3), g8 = passeGrubbs(m, tout);
  return { proc, m, s, c8, c7, g7, g8, f: fidelite(m, s, sans3, 4), sPop1: s[0] * Math.sqrt(3 / 4), m8: moy(m) };
})();

const SRG = { sr: 0.042, sL: 0.074, sR: 0.085 };       // résultats de l'étude du parcours (valeurs fournies, arrondies)
const Y_G = [10.31, 10.25];                            // les deux essais du laboratoire de l'élève
const ECR_G = ecritureResultat((Y_G[0] + Y_G[1]) / 2, 2 * SRG.sR);
// Lignes de calcul pas à pas communes (écart-type expérimental d'une liste de valeurs)
const lignesEcartType = (vals, nom, nomMoy, dMoy, dS) => {
  const mm = moy(vals), S = vals.reduce((a, x) => a + (x - mm) ** 2, 0), N = vals.length;
  return [`${nom} = √[ Σ(x − ${nomMoy})² / (N − 1) ], avec N = ${N} valeurs (écart-type expérimental : on divise par N − 1).`,
    `Moyenne ${nomMoy} = ${fmt(mm, dMoy)} ; Σ(x − ${nomMoy})² = ${fmt(S, 5)}.`,
    `Variance = ${fmt(S, 5)} / ${N - 1} = ${fmt(S / (N - 1), 5)}.`,
    `${nom} = √${fmt(S / (N - 1), 5)} = ${fmt(Math.sqrt(S / (N - 1)), dS)} mmol/L.`];
};


// Statistique de Cochran en notation classique : C = s²max / Σ s²i (vraie barre de fraction)
const FormuleCochran = () => (
  <><mi>C</mi><mo>=</mo><mfrac><msubsup><mi>s</mi><mtext>max</mtext><mn>2</mn></msubsup><mrow><mo>∑</mo><msubsup><mi>s</mi><mi>i</mi><mn>2</mn></msubsup></mrow></mfrac></>
);
const Jeton = ({ v }) => (/^[0-9][0-9 ,.]*$/.test(String(v)) ? <mn>{v}</mn> : <mi>{v}</mi>);
const Fraction = ({ haut, bas }) => <mfrac><Jeton v={haut}/><Jeton v={bas}/></mfrac>;

function ParcoursInterlabo({ changerMode }) {
  const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
  const [g1, setG1] = useEtatPersistant('interlabo-guide-v1', VIDE), [g2, setG2] = useEtatPersistant('interlabo-guide-p2', VIDE), [g3, setG3] = useEtatPersistant('interlabo-guide-p3', VIDE);
  const [parcBrut, setParc] = useEtatPersistant('interlabo-parcours-choix', 1);
  const parc = [1, 2, 3].includes(parcBrut) ? parcBrut : 1;
  const guide = [g1, g2, g3][parc - 1], setGuide = [setG1, setG2, setG3][parc - 1];
  const [clicEcarte, setClicEcarte] = useState(false);
  const etape = guide.etape;
  const { m, s, c8, c7, g7, g8, f } = PG;
  const TOUTES = [
    { id: 'principe', titre: 'Une étude interlaboratoire', focus: [],
      texte: <>Un organisateur envoie un <strong>même échantillon</strong> (ici, une solution à 10,00 mmol/L) à 8 laboratoires. Chacun réalise <strong>4 essais</strong> avec la même méthode d’analyse. On veut savoir si la méthode donne partout des résultats voisins.</>,
      tache: { type: 'qcm', q: 'Que cherche-t-on à évaluer avec la norme ISO 5725 ?', options: ['La fidélité de la méthode : sa répétabilité et sa reproductibilité', 'La compétence de chaque laboratoire (c’est le rôle d’un essai d’aptitude)', 'La valeur exacte de la concentration de l’échantillon'], bonne: 0, indice: "La norme ISO 5725 s’intéresse à la méthode d’analyse, pas au niveau de chaque laboratoire." } },
    { id: 'modele', titre: 'Deux sources de dispersion', focus: [],
      texte: <>Les résultats d’un même laboratoire varient un peu d’un essai à l’autre (<strong>répétabilité</strong>). Les moyennes des laboratoires diffèrent aussi entre elles (<strong>effet laboratoire</strong>). La <strong>reproductibilité</strong> cumule les deux : s<sub>R</sub>² = s<sub>L</sub>² + s<sub>r</sub>².</>,
      tache: { type: 'qcm', q: 'Quel écart-type décrit la dispersion des essais d’un même laboratoire, dans les mêmes conditions ?', options: ['L’écart-type de répétabilité s_r', 'L’écart-type de reproductibilité s_R', 'L’écart-type interlaboratoires s_L'], bonne: 0, indice: "Même laboratoire et mêmes conditions : c’est la plus petite dispersion possible." } },
    { id: 'hypotheses', titre: 'Sur quoi reposent les calculs ?', focus: ['hypo'],
      retenirTitre: 'À RETENIR : DEUX SOURCES DE DISPERSION',
      retenir: <FicheDispersion/>,
      texte: <>Lisez l’encadré « Hypothèses de travail ». Deux tests vont servir à repérer les laboratoires anormaux : Cochran, puis Grubbs.</>,
      tache: { type: 'qcm', q: 'Quelle hypothèse le test de Cochran contrôle-t-il ?', options: ['Tous les laboratoires ont la même variance de répétabilité', 'Les moyennes de tous les laboratoires suivent une loi normale', 'L’échantillon distribué est homogène entre laboratoires'], bonne: 0,
        expl: 'Les moyennes, elles, sont contrôlées par le test de Grubbs.', indice: "Le test de Cochran compare des variances, donc des dispersions d’essais." } },
    { id: 'moyenneLab', titre: 'La moyenne d’un laboratoire', focus: ['donnees'],
      texte: <>Voici les 4 essais de chaque laboratoire (en mmol/L). Commencez par le laboratoire 1.</>,
      tache: { type: 'num', q: 'Moyenne ȳ_1 du laboratoire 1', unite: 'mmol/L', vrai: m[0], tol: 0.0006, affiche: x => fmt(x, 3), aide: <>ȳ_i = (somme des n essais) / n</>,
        calcul: () => ['ȳ_1 = (somme des n essais) / n, avec n = 4 essais du laboratoire 1.',
          `Somme = ${DG[0].map(x => fmt(x, 2)).join(' + ')} = ${fmt(DG[0].reduce((a, b) => a + b, 0), 2)} mmol/L.`,
          `ȳ_1 = frac(${fmt(DG[0].reduce((a, b) => a + b, 0), 2)}|4) = ${fmt(m[0], 3)} mmol/L.`],
        pieges: [[DG[0].reduce((a, b) => a + b, 0), 'Vous avez donné la somme des 4 essais : il faut la diviser par n = 4.']], indice: "Additionnez les n essais du laboratoire 1, puis divisez par n." } },
    { id: 'ecartLab', titre: 'L’écart-type d’un laboratoire', focus: ['donnees'],
      texte: <>Toujours pour le laboratoire 1, calculez l’écart-type expérimental (touche σ<sub>n−1</sub> ou s<sub>x</sub> de la calculatrice).</>,
      tache: { type: 'num', q: 'Écart-type s_1 du laboratoire 1', unite: 'mmol/L', vrai: s[0], tol: 0.03, affiche: x => fmt(x, 3),
        calcul: () => lignesEcartType(DG[0], 's_1', 'ȳ_1', 3, 3),
        pieges: [[PG.sPop1, 'C’est σ_n (diviseur n) : prenez σ_n−1, qui divise par n − 1.'],
          ...piegesLoin([[s[0] ** 2, 'C’est la variance s² : l’écart-type est sa racine carrée.'],
            [Math.sqrt(DG[0].reduce((a, x) => a + (x - m[0]) ** 2, 0)), 'Il manque la division par n − 1 (= 3) sous la racine.']], s[0])], indice: "Écart-type expérimental : division par n − 1 (touche σₙ₋₁ de la calculatrice)." } },
    { id: 'apercu', titre: 'Les résultats en images', focus: ['graphe'],
      texte: <>Les lignes ȳ_i et s_i du tableau sont maintenant calculées pour tous les laboratoires, et le graphique montre chaque essai. Chaque point est un essai, le trait est la moyenne.</>,
      tache: { type: 'qcm', q: 'Quel laboratoire a les essais les plus dispersés ?', options: ['Le laboratoire 3', 'Le laboratoire 6', 'Le laboratoire 1'], bonne: 0,
        expl: 'Le laboratoire 6, lui, a des essais groupés mais une moyenne plus haute que les autres : c’est Grubbs qui s’en occupera.', indice: "Comparez les écarts-types s_i du tableau et cherchez le plus grand." } },
    { id: 'bilan1', titre: 'Le bilan', focus: [],
      texte: <>Vous savez calculer la moyenne et l’écart-type de chaque laboratoire et regarder les résultats en images. Le parcours 2 apprend à repérer les laboratoires aberrants (tests de Cochran et de Grubbs).</>, tache: null },
    { id: 'cochranF', titre: 'Le test de Cochran', focus: [],
      texte: <>Le test compare la plus grande variance à la somme des variances, sur les 8 laboratoires :<Formule><FormuleCochran/></Formule>Si un laboratoire est bien plus dispersé que les autres, C est proche de 1 ; si tous se ressemblent, C vaut environ <FormuleEnLigne><Fraction haut="1" bas="p"/></FormuleEnLigne>.</>,
      tache: { type: 'num', q: 'Statistique de Cochran C (8 laboratoires)', unite: '', vrai: c8.C, tol: 0.01, affiche: x => fmt(x, 3),
        calcul: () => { const v = s.map(x => x ** 2), tot = v.reduce((a, b) => a + b, 0), k = v.indexOf(Math.max(...v));
          return [<>La formule est <FormuleEnLigne><FormuleCochran/></FormuleEnLigne> : on utilise les variances (carrés des écarts-types s_i du tableau), sur les 8 laboratoires. Le test suppose que, sans anomalie, tous les laboratoires ont la même variance de répétabilité.</>,
            `Variances s²_i (laboratoires 1 à 8) : ${v.map(x => fmt(x, 5)).join(' ; ')}.`,
            `La plus grande est celle du laboratoire ${k + 1} : s²_max = ${fmt(v[k], 5)}. Somme : Σ s²_i = ${fmt(tot, 5)}.`,
            <>C = <FormuleEnLigne><Fraction haut={fmt(v[k], 5)} bas={fmt(tot, 5)}/></FormuleEnLigne> = {fmt(c8.C, 3)}.</>]; },
        pieges: [[Math.max(...s) / s.reduce((a, b) => a + b, 0), 'Il faut élever les écarts-types au carré (variances), au numérateur et pour la somme.'],
          ...piegesLoin([[1 / s.length, 'C’est la valeur que prendrait C si tous les laboratoires avaient la même dispersion (frac(1|p)). Calculez frac(s²_max|Σ s²_i) avec les données.']], c8.C)], indice: "C = plus grande variance ÷ somme des variances de tous les laboratoires." } },
    { id: 'cochranT', titre: 'Lire la table de Cochran', focus: ['tables'],
      texte: <>La table donne la valeur que C dépasserait rarement si tous les laboratoires avaient la même dispersion : seuil à 5 % et seuil à 1 %. Entrez dans la table avec p = 8 laboratoires et n = 4 essais.</>,
      tache: { type: 'num', q: 'Valeur critique C₁ % (p = 8, n = 4)', unite: '', vrai: tableCochran[8][4].p1, tol: 0.003, affiche: x => fmt(x, 3),
        aide: 'Lecture de la table : ligne p = 8 laboratoires, colonne n = 4 essais, et colonne du seuil à 1 % (pas celle de 5 %).',
        pieges: [[tableCochran[8][4].p5, 'C’est la valeur critique à 5 %. On demande celle à 1 %.']], indice: "Repérez la ligne p (nombre de laboratoires), puis la colonne n (nombre d’essais), au seuil de 1 %." } },
    { id: 'cochranV', titre: 'Conclure', focus: [],
      texte: <>Comparez C à C₁ % = {fmt(tableCochran[8][4].p1, 3)} et à C₅ % = {fmt(tableCochran[8][4].p5, 3)}. Au-delà de C₁ %, la valeur est <strong>aberrante</strong>. Entre C₅ % et C₁ %, elle est <strong>isolée</strong> (douteuse). En dessous de C₅ %, tout va bien.</>,
      tache: { type: 'qcm', q: 'Que conclure pour le laboratoire de plus grande variance ?', options: ['Il est aberrant : on l’écarte', 'Il est isolé (douteux) : on le signale et on le conserve', 'Il est correct'], bonne: 0, indice: "Comparez C aux deux valeurs critiques : en dessous de C₅ %, entre C₅ % et C₁ %, au-dessus de C₁ %. Trois verdicts possibles." } },
    { id: 'ecarter', titre: 'Écarter le laboratoire', focus: [],
      texte: <>Le laboratoire de plus grande variance, le laboratoire 3, est aberrant : il est écarté (après vérification qu’aucune erreur de saisie n’explique ses résultats). Il ne compte plus ni pour la suite des tests, ni pour le calcul final.</>,
      tache: { type: 'action', ok: clicEcarte || etape > 9, label: 'Écarter ce laboratoire', faire: () => setClicEcarte(true) } },
    { id: 'cochran2', titre: 'On recommence avec 7 laboratoires', focus: ['tables'],
      retenirTitre: 'À RETENIR : DEUX SEUILS, TROIS VERDICTS',
      retenir: <FicheSeuils/>,
      texte: <>La norme demande de répéter le test tant qu’un laboratoire est aberrant. Recalculez C sans le laboratoire écarté (p = 7).</>,
      tache: { type: 'num', q: 'Statistique de Cochran C (7 laboratoires)', unite: '', vrai: c7.C, tol: 0.02, affiche: x => fmt(x, 3),
        calcul: () => { const act = s.map((_, i) => i).filter(i => i !== 2), v = act.map(i => s[i] ** 2), tot = v.reduce((a, b) => a + b, 0), k = v.indexOf(Math.max(...v));
          return [<>Même formule <FormuleEnLigne><FormuleCochran/></FormuleEnLigne>, mais sans le laboratoire 3 (écarté) : p = 7.</>,
            `Variances s²_i des laboratoires 1, 2, 4 à 8 : ${v.map(x => fmt(x, 5)).join(' ; ')}.`,
            `La plus grande est celle du laboratoire ${act[k] + 1} : s²_max = ${fmt(v[k], 5)}. Somme : Σ s²_i = ${fmt(tot, 5)}.`,
            <>C = <FormuleEnLigne><Fraction haut={fmt(v[k], 5)} bas={fmt(tot, 5)}/></FormuleEnLigne> = {fmt(c7.C, 3)}.</>]; },
        pieges: [[c8.C, 'Le laboratoire écarté est encore dans votre somme.']],
        expl: `Pour p = 7 et n = 4, C₅ % vaut ${fmt(tableCochran[7][4].p5, 3)} : C est en dessous, il n’y a plus de laboratoire trop dispersé.`, indice: "Même calcul, sans le laboratoire écarté : p passe à 7." } },
    { id: 'grubbsF', titre: 'Le test de Grubbs', focus: [],
      texte: <>Ce test porte sur les <strong>moyennes</strong> des 7 laboratoires restants. G = |ȳ<sub>i</sub> − ȳ| / s(ȳ), pour la moyenne la plus éloignée de ȳ, la moyenne des moyennes. D’abord ȳ.</>,
      tache: { type: 'num', q: 'Moyenne des moyennes ȳ (7 laboratoires)', unite: 'mmol/L', vrai: g7.ybar, tol: 0.0006, affiche: x => fmt(x, 3),
        calcul: () => { const act = m.map((_, i) => i).filter(i => i !== 2), mm = act.map(i => m[i]);
          return ['ȳ est la moyenne des moyennes ȳ_i des 7 laboratoires conservés (le laboratoire 3 est écarté). Chaque laboratoire a le même nombre d’essais, donc le même poids.',
            `Moyennes ȳ_i (laboratoires 1, 2, 4 à 8) : ${mm.map(x => fmt(x, 3)).join(' ; ')} mmol/L.`,
            `Somme = ${fmt(mm.reduce((a, b) => a + b, 0), 3)} mmol/L.`,
            `ȳ = frac(${fmt(mm.reduce((a, b) => a + b, 0), 3)}|7) = ${fmt(g7.ybar, 3)} mmol/L.`]; },
        pieges: [[PG.m8, 'Vous avez gardé le laboratoire écarté.']], indice: "Faites la moyenne des moyennes des 7 laboratoires restants." } },
    { id: 'grubbsS', titre: 'La dispersion des moyennes', focus: [],
      texte: <>Calculez maintenant l’écart-type expérimental s(ȳ) des 7 moyennes ȳ<sub>i</sub> (σ<sub>n−1</sub> de la calculatrice).</>,
      tache: { type: 'num', q: 'Écart-type des moyennes s(ȳ)', unite: 'mmol/L', vrai: g7.sy, tol: 0.03, affiche: x => fmt(x, 4),
        calcul: () => { const act = m.map((_, i) => i).filter(i => i !== 2), mm = act.map(i => m[i]);
          return lignesEcartType(mm, 's(ȳ)', 'ȳ', 3, 4); },
        pieges: piegesLoin([[Math.sqrt(m.filter((_, i) => i !== 2).reduce((a, x) => a + (x - g7.ybar) ** 2, 0) / 7), 'C’est σ_n (diviseur 7) : prenez σ_n−1, qui divise par 7 − 1 = 6.'],
          [g7.sy ** 2, 'C’est la variance : l’écart-type est sa racine carrée.']], g7.sy), indice: "Écart-type expérimental (n − 1) des 7 moyennes." } },
    { id: 'grubbsG', titre: 'La statistique G', focus: [],
      texte: <>Le laboratoire dont la moyenne est la plus éloignée de ȳ est celui du graphique dont le trait est le plus haut.</>,
      tache: { type: 'num', q: 'Statistique de Grubbs G', unite: '', vrai: g7.G, tol: 0.015, affiche: x => fmt(x, 3),
        calcul: () => ['G = |ȳ_i − ȳ| / s(ȳ), pour la moyenne la plus éloignée de ȳ. Le test suppose que les moyennes des laboratoires suivent une loi normale.',
          `Moyenne la plus éloignée : laboratoire ${g7.lab + 1}, ȳ_${g7.lab + 1} = ${fmt(m[g7.lab], 3)} mmol/L.`,
          `|ȳ_${g7.lab + 1} − ȳ| = |${fmt(m[g7.lab], 3)} − ${fmt(g7.ybar, 3)}| = ${fmt(Math.abs(m[g7.lab] - g7.ybar), 3)} mmol/L.`,
          `G = frac(${fmt(Math.abs(m[g7.lab] - g7.ybar), 3)}|${fmt(g7.sy, 4)}) = ${fmt(g7.G, 3)}.`],
        pieges: [[g8.G, 'Vous avez gardé le laboratoire écarté par Cochran.']], indice: "G = écart entre la moyenne la plus éloignée et ȳ, en valeur absolue, ÷ s(ȳ)." } },
    { id: 'grubbsT', titre: 'Lire la table de Grubbs', focus: ['tables'],
      texte: <>La table de Grubbs ne dépend que du nombre p de laboratoires (ici p = 7).</>,
      tache: { type: 'num', q: 'Valeur critique G₅ % (p = 7)', unite: '', vrai: tableGrubbs[7].p5, tol: 0.002, affiche: x => fmt(x, 3),
        aide: 'Lecture de la table : ligne p = 7 laboratoires, colonne du seuil à 5 % (pas celle de 1 %).',
        pieges: [[tableGrubbs[7].p1, 'C’est la valeur critique à 1 %. On demande celle à 5 %.']], indice: "Dans la table de Grubbs, repérez la ligne p = 7 puis la colonne du seuil de 5 %." } },
    { id: 'grubbsV', titre: 'Conclure', focus: ['tables'],
      texte: <>Comparez G (calculé plus haut) à G₅ % = {fmt(tableGrubbs[7].p5, 3)} et G₁ % = {fmt(tableGrubbs[7].p1, 3)}, valeurs critiques de la ligne p = 7.</>,
      tache: { type: 'qcm', q: 'Le laboratoire 6 est…', options: ['isolé (douteux) : G est entre G₅ % et G₁ %', 'aberrant : G dépasse la valeur critique G₁ %', 'correct : G est inférieur à la valeur critique G₅ %'], bonne: 0, indice: "Comparez G aux deux valeurs critiques G₅ % et G₁ %." } },
    { id: 'isole', titre: 'Que faire d’un laboratoire isolé ?', focus: [],
      texte: <>Le laboratoire 6 trouve des résultats groupés (bonne répétabilité) mais une moyenne plus haute que les autres.</>,
      tache: { type: 'qcm', q: 'Quelle est la règle de la norme ?', options: ['On le conserve en le signalant, sauf cause technique identifiée', 'On l’écarte toujours, même sans cause technique identifiée', 'On l’ignore sans en parler, comme s’il n’existait pas dans l’étude'], bonne: 0,
        expl: 'Un test statistique suspecte, il ne prouve pas. La cause (étalonnage, préparation, appareil…) se cherche auprès du laboratoire.', indice: "Un laboratoire douteux n’est pas écarté automatiquement : que faut-il pour justifier son exclusion ?" } },
    { id: 'bilan2', titre: 'Le bilan', focus: [],
      texte: <>Vous savez appliquer les tests de Cochran (dispersion des essais) et de Grubbs (dispersion des moyennes), lire leurs tables critiques et décider quoi faire d’un laboratoire suspect. Le parcours 3 utilise les résultats de l’étude pour exprimer un résultat de mesure avec son incertitude.</>, tache: null },
    { id: 'resultatEtude', titre: 'Les résultats de l’étude', focus: [],
      texte: <>Rappel du parcours 2 : le laboratoire 3 a été écarté (test de Cochran) et le laboratoire 6 conservé (test de Grubbs). Avec les 7 laboratoires conservés, la norme donne : s<sub>r</sub>² = {avecIndices('frac(Σ s_i²|p)')} (répétabilité) ; s<sub>L</sub>² = s²(ȳ) − s<sub>r</sub>{avecIndices('frac(²|n)')} (effet laboratoire) ; s<sub>R</sub>² = s<sub>L</sub>² + s<sub>r</sub>² (reproductibilité). On obtient s<sub>r</sub> = {fmt(SRG.sr, 3)} ; s<sub>L</sub> = {fmt(SRG.sL, 3)} ; s<sub>R</sub> = {fmt(SRG.sR, 3)} mmol/L.</>,
      tache: { type: 'qcm', q: 'Pourquoi s_R est-il supérieur à s_r ?', options: ['Parce que s’ajoute à la dispersion des essais un effet propre à chaque laboratoire', 'Parce que le laboratoire 3 a été écarté du calcul des écarts-types de l’étude', 'Parce que la méthode est fausse et donne des résultats biaisés'], bonne: 0, indice: "s_R contient s_r plus un effet propre au changement de laboratoire. Lequel ?" } },
    { id: 'limiteR', titre: 'Utiliser la méthode : deux essais', focus: ['mesurage'],
      texte: <>Votre laboratoire applique maintenant la méthode à un échantillon de teneur voisine : <strong>2 essais</strong>, en conditions de répétabilité, donnent y<sub>1</sub> = {fmt(Y_G[0], 2)} et y<sub>2</sub> = {fmt(Y_G[1], 2)} mmol/L. Avant de les moyenner, on vérifie qu’ils sont compatibles : leur écart ne doit pas dépasser la <strong>limite de répétabilité</strong> r = 2,8 × s<sub>r</sub>. (2,8 ≈ 1,96 × √2 : seuil à 95 %, si les essais suivent une loi normale d’écart-type s<sub>r</sub>.)</>,
      tache: { type: 'num', q: 'Limite de répétabilité r', unite: 'mmol/L', vrai: 2.8 * SRG.sr, tol: 0.03, affiche: x => fmt(x, 3),
        calcul: () => ['r = 2,8 × s_r, avec s_r = 0,042 mmol/L (écart-type de répétabilité de l’étude). Hypothèse : deux essais en conditions de répétabilité, de loi normale ; 2,8 ≈ 1,96 × √2 donne un seuil à 95 % sur leur écart.',
          `r = 2,8 × ${fmt(SRG.sr, 3)} = ${fmt(2.8 * SRG.sr, 3)} mmol/L.`],
        pieges: [[SRG.sr, 'C’est s_r : il faut le multiplier par 2,8.'], [2.8 * SRG.sR, 'Vous avez pris s_R : pour des essais en conditions de répétabilité, c’est s_r.'],
          [1.96 * SRG.sr, 'Il manque le facteur √2 : l’écart de deux essais a pour écart-type √2 × s_r, d’où 1,96 × √2 ≈ 2,8.']], indice: "Multipliez s_r par le facteur 2,8 de la norme." } },
    { id: 'compat', titre: 'Les essais sont-ils compatibles ?', focus: ['mesurage'],
      texte: <>Comparez |y<sub>1</sub> − y<sub>2</sub>| à r = {fmt(2.8 * SRG.sr, 3)} mmol/L.</>,
      tache: { type: 'qcm', q: 'Peut-on faire la moyenne des deux essais ?', options: [`Oui : |y₁ − y₂| = ${fmt(Math.abs(Y_G[0] - Y_G[1]), 2)} est inférieur à r`, 'Non : il faut refaire des essais', 'On ne peut pas savoir sans connaître s_R'], bonne: 0, indice: "Comparez l’écart entre les deux essais à la limite de répétabilité r." } },
    { id: 'moyenneRes', titre: 'Le résultat du mesurage', focus: ['mesurage'],
      retenirTitre: 'À RETENIR : ESSAIS COMPATIBLES OU NON',
      retenir: <FicheCompat/>,
      texte: <>Les essais (y<sub>1</sub> = {fmt(Y_G[0], 2)} et y<sub>2</sub> = {fmt(Y_G[1], 2)} mmol/L) sont compatibles : le résultat du mesurage est leur moyenne.</>,
      tache: { type: 'num', q: 'Moyenne ȳ des deux essais', unite: 'mmol/L', vrai: (Y_G[0] + Y_G[1]) / 2, tol: 0.0007, affiche: x => fmt(x, 2),
        calcul: () => [`ȳ = frac(y_1 + y_2|2) = frac(${fmt(Y_G[0], 2)} + ${fmt(Y_G[1], 2)}|2).`,
          `ȳ = frac(${fmt(Y_G[0] + Y_G[1], 2)}|2) = ${fmt((Y_G[0] + Y_G[1]) / 2, 2)} mmol/L.`],
        pieges: [[Y_G[0] + Y_G[1], 'Vous avez donné la somme des deux essais : il faut la diviser par 2.']], indice: "Somme des deux essais divisée par 2." } },
    { id: 'quelSigma', titre: 'Quelle incertitude associer ?', focus: [],
      texte: <>Il reste à exprimer l’incertitude sur ce résultat. L’étude interlaboratoire en fournit une estimation.</>,
      tache: { type: 'qcm', q: 'Quel écart-type prendre comme incertitude-type ?', options: ['s_R : il inclut la dispersion entre laboratoires, que s_r ignore', 's_r : c’est la dispersion de mes propres essais répétés', 's_L : il ne contient que l’effet laboratoire, sans la répétabilité'], bonne: 0,
        expl: `C’est un majorant prudent : pour la moyenne de 2 essais, la variance vaut s_L² + s_r²/2, soit un écart-type d’environ ${fmt(Math.sqrt(SRG.sL ** 2 + SRG.sr ** 2 / 2), 3)} mmol/L, un peu moins que s_R.`, indice: "Deux laboratoires différents n’ont pas le même biais : quel écart-type intègre cet effet ?" } },
    { id: 'U', titre: 'L’incertitude élargie', focus: [],
      texte: <>On prend u = s<sub>R</sub> = {fmt(SRG.sR, 3)} mmol/L, et on l’élargit avec un facteur k = 2 (environ 95 % de confiance, sous l’hypothèse d’une loi normale) : U = k × u.</>,
      tache: { type: 'num', q: 'Incertitude élargie U', unite: 'mmol/L', vrai: 2 * SRG.sR, tol: 0.02, affiche: x => fmt(x, 3),
        calcul: () => ['U = k × u, avec u = s_R = 0,085 mmol/L (incertitude-type) et k = 2 (niveau de confiance d’environ 95 %, si la loi est normale).',
          `U = 2 × ${fmt(SRG.sR, 3)} = ${fmt(2 * SRG.sR, 3)} mmol/L.`],
        pieges: [[SRG.sR, 'Deux erreurs possibles ici : oublier le facteur k = 2 (U = k × u, avec u = s_R), ou prendre s_r à la place de s_R (seul s_R contient l’effet laboratoire).'], [2 * SRG.sr, 'Vous avez pris s_r : il faut s_R, qui contient l’effet laboratoire.']], indice: "U = k × s_R avec k = 2 (niveau de confiance d’environ 95 %)." } },
    { id: 'ecriture', titre: 'Écrire le résultat', focus: [],
      texte: <>Règle d’écriture : on donne U avec 2 chiffres significatifs au plus (arrondi par excès), et le résultat avec le même nombre de décimales. On précise k et l’unité.</>,
      tache: { type: 'qcm', q: 'Quelle écriture est correcte ?', options: [`${ECR_G.m} ± ${ECR_G.U} mmol/L (k = 2)`, '10,275 ± 0,1700 mmol/L (k = 2)', `${ECR_G.m} ± ${fmt(2 * SRG.sr, 3)} mmol/L (k = 2)`], bonne: 0,
        expl: 'La deuxième écriture annonce des chiffres que l’incertitude ne permet pas de garantir ; la troisième utilise s_r à la place de s_R.', indice: "On garde 1 ou 2 chiffres significatifs pour U, puis on arrondit le résultat à la même décimale." } },
    { id: 'usage', titre: 'Cette incertitude vaut pour qui ?', focus: ['hypo'],
      retenirTitre: 'À RETENIR : ÉCRIRE LE RÉSULTAT',
      retenir: <FicheEcriture/>,
      texte: <>On a attribué à votre laboratoire une incertitude calculée sur d’autres laboratoires.</>,
      tache: { type: 'qcm', q: 'Que suppose-t-on pour le faire ?', options: ['Que votre laboratoire est représentatif de ceux de l’étude : même méthode, même type d’échantillon, biais du même ordre', 'Que votre laboratoire est le meilleur de l’étude : il a la dispersion d’essais la plus faible de tous les participants à l’étude', 'Rien : s_R est une constante de la méthode, valable partout, quels que soient le laboratoire, la matrice ou la teneur'], bonne: 0, indice: "On applique à un laboratoire les caractéristiques d’une étude collective : à quelle condition est-ce légitime ?" } },
    { id: 'incompat', titre: 'Et si les essais ne sont pas compatibles ?', focus: [],
      texte: <>Supposons que les deux essais aient donné 10,31 et 10,05 mmol/L : l’écart (0,26) dépasse r = {fmt(2.8 * SRG.sr, 3)} mmol/L.</>,
      tache: { type: 'qcm', q: 'Que faire ?', options: ['Ne pas moyenner : chercher la cause de l’écart, refaire des essais', 'Moyenner quand même, l’écart est faible et les essais restent proches', 'Garder le résultat le plus proche de la valeur attendue de l’échantillon'], bonne: 0,
        expl: 'Un écart supérieur à r survient par hasard environ 5 fois sur 100 : la norme (ISO 5725-6) demande des essais supplémentaires avant de conclure.', indice: "Si l’écart dépasse r, la moyenne mélange deux situations différentes." } },
    { id: 'limites', titre: 'Ce que l’étude ne dit pas', focus: ['hypo'],
      texte: <>Les 7 moyennes tournent autour de {fmt(f.ybar, 3)} mmol/L, pour une valeur de référence de 10,00 mmol/L.</>,
      tache: { type: 'qcm', q: 'Cette étude prouve-t-elle que la méthode est juste ?', options: ['Non : elle mesure la fidélité ; la justesse demande une valeur de référence', 'Oui, car s_R est petit : une faible dispersion entre laboratoires garantit la justesse', 'Oui, car on a écarté le laboratoire 3, ce qui rend l’étude plus juste'], bonne: 0, indice: "Fidélité = dispersion ; justesse = proximité d’une valeur de référence. Que mesure l’étude ?" } },
    { id: 'bravo', titre: 'Le bilan', focus: [],
      retenirTitre: 'À RETENIR : FIDÉLITÉ ET JUSTESSE',
      retenir: <FicheJustesse/>,
      texte: <>Vous savez mener une étude de fidélité : Cochran (dispersions), puis Grubbs (moyennes), puis s<sub>r</sub>, s<sub>L</sub> et s<sub>R</sub> — en gardant en tête les hypothèses qui donnent un sens aux seuils. En exploration libre, générez vos propres campagnes ; dans le défi, un jeu de données inconnu vous attend.</>, tache: null },
  ];
  const ORDRE_PARC = [['principe', 'modele', 'hypotheses', 'moyenneLab', 'ecartLab', 'apercu', 'bilan1'],
    ['cochranF', 'cochranT', 'cochranV', 'ecarter', 'cochran2', 'grubbsF', 'grubbsS', 'grubbsG', 'grubbsT', 'grubbsV', 'isole', 'bilan2'],
    ['resultatEtude', 'limiteR', 'compat', 'moyenneRes', 'quelSigma', 'U', 'ecriture', 'usage', 'incompat', 'limites', 'bravo']];
  const IDS = ORDRE_PARC[parc - 1];
  const ETAPES = IDS.map(id => TOUTES.find(e => e.id === id));
  // étape d’un autre parcours : déjà passée (parcours précédent) ou pas encore atteinte (parcours suivant)
  const idx = id => { const k = IDS.indexOf(id); if (k >= 0) return k; return ORDRE_PARC.findIndex(o => o.includes(id)) < parc - 1 ? -1 : Infinity; };
  const et = ETAPES[Math.min(etape, ETAPES.length - 1)];
  const vu = id => etape >= idx(id), passe = id => etape > idx(id);
  const hl = id => et.focus.includes(id);
  const ecarte = clicEcarte || passe('ecarter');
  const ecartes = ecarte ? [2] : [], isoles = passe('grubbsV') ? [5] : [];
  const NOMS_PARC = ['1. Les données de l’étude', '2. Repérer les laboratoires aberrants', '3. Exprimer un résultat avec son incertitude'];
  const fin = (
    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {parc < 3 && <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours {parc + 1} : {NOMS_PARC[parc].slice(3).toLowerCase()}</button>}
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défi</button>
      <OngletExercices />
    </span>
  );
  return (
    <div className="il-l1">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
        <div style={styleBoite}>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5, marginBottom: 8 }}>
            Dosage d’une solution à 10,00 mmol/L par 8 laboratoires (p = 8), 4 essais chacun (n = 4). Résultats en mmol/L.
          </div>
          <TableauEssais data={DG} unite={UNITE_G} stats={vu('apercu')} ecartes={ecartes} isoles={isoles} focus={hl('donnees')}/>
        </div>
        {vu('apercu') && <NuagePoints data={DG} ecartes={ecartes} isoles={isoles} moyennes cible={REF_G} unite={UNITE_G} surligne={hl('graphe')}/>}
        {vu('apercu') && <GaussiennesSVG data={DG} ecartes={ecartes} isoles={isoles} cible={REF_G} unite={UNITE_G} surligne={hl('graphe')}/>}
        {vu('resultatEtude') && <div style={{ ...styleBoite, ...(hl('mesurage') ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3 } : {}) }}>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
            <strong>Résultats de l’étude (7 laboratoires conservés) :</strong> s<sub>r</sub> = {fmt(SRG.sr, 3)} ; s<sub>L</sub> = {fmt(SRG.sL, 3)} ; s<sub>R</sub> = {fmt(SRG.sR, 3)} mmol/L.
            {vu('limiteR') && <div><strong>Votre laboratoire :</strong> y<sub>1</sub> = {fmt(Y_G[0], 2)} mmol/L ; y<sub>2</sub> = {fmt(Y_G[1], 2)} mmol/L (conditions de répétabilité).</div>}
          </div>
        </div>}
        {(vu('cochranT')) && <TablesCritiques pMin={5} pMax={10} nMin={2} nMax={6} surligne={hl('tables')}/>}
        <HypothesesInterlabo defaut={hl('hypo')} focus={hl('hypo')} key={hl('hypo') ? 'h1' : 'h0'}/>
      </div>
      <div style={{ minWidth: 0 }}>
        <div role="group" aria-label="Choix du parcours" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 13.5 }}>
          <span style={{ color: KIT.txt2 }}>Parcours :</span>
          {NOMS_PARC.map((l, i) => <button key={i} onClick={() => setParc(i + 1)} aria-pressed={parc === i + 1} style={{ ...styleBouton(parc === i + 1, ORANGE_GUIDE), fontSize: 13 }}>{l}</button>)}
        </div>
        <CarteParcours rang={parc} total={3} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  DÉFI : une campagne inconnue, la procédure complète à dérouler
// ════════════════════════════════════════════════════════════════
function nouvelleCampagne() {
  const alea = (a, b) => a + Math.random() * (b - a), pick = t => t[Math.floor(Math.random() * t.length)];
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  for (let essai = 0; essai < 400; essai++) {
    const p = pick([8, 9, 10]), n = pick([3, 4]), cible = pick([10, 20, 50]);
    const sr = cible * alea(0.004, 0.008), sL = cible * alea(0.003, 0.007);
    const iDisp = Math.floor(Math.random() * p);
    let iBiais = Math.floor(Math.random() * p); if (iBiais === iDisp) iBiais = (iBiais + 1) % p;
    const data = Array.from({ length: p }, (_, i) => {
      const mu = cible + sL * gauss() + (i === iBiais ? (Math.random() < 0.5 ? -1 : 1) * sL * alea(3.5, 5.5) : 0);
      const sg = i === iDisp ? sr * alea(4, 6) : sr;
      return Array.from({ length: n }, () => parseFloat((mu + sg * gauss()).toFixed(2)));
    });
    if (data.some(l => new Set(l).size < 2)) continue;
    const proc = procedureISO(data), ab = proc.journal.filter(j => j.verdict === 'aberrant').length;
    const c1 = proc.journal.find(j => j.test === 'C'), g1 = proc.journal.find(j => j.test === 'G');
    if (ab < 1 || ab > 2 || ab > 2 * p / 9 || !c1 || !g1) continue;
    if (!c1.crit || !g1.crit) continue;
    // Deux essais d'un laboratoire qui applique la méthode (compatibles dans 70 % des cas)
    const srD = parseFloat(proc.res.sr.toFixed(3)), sRD = parseFloat(proc.res.sR.toFixed(3)), r = 2.8 * srD;
    const y1 = parseFloat((proc.res.ybar + gauss() * sRD * 0.4).toFixed(2));
    const ecart = r * (Math.random() < 0.7 ? alea(0.3, 0.8) : alea(1.3, 1.8)), signe = Math.random() < 0.5 ? -1 : 1;
    const y2 = parseFloat((y1 + signe * ecart).toFixed(2));
    return { data, p, n, cible, k: Math.floor(Math.random() * p), y: [y1, y2], srD, sRD, ordre: Math.floor(Math.random() * 3), reps: {}, choix: {}, verifie: false };
  }
  return null;
}

const INDICE_Q = {"m": "Somme des essais du laboratoire divisée par leur nombre.", "s": "Écart-type expérimental (n − 1) des essais du laboratoire.", "c": "C = plus grande variance ÷ somme des variances de tous les laboratoires.", "vc": "Comparez C aux valeurs critiques à 5 % et 1 % : isolé entre les deux, aberrant au-delà de celle à 1 %.", "g": "G = écart entre la moyenne la plus éloignée et la moyenne des moyennes ÷ écart-type des moyennes.", "vg": "Comparez G aux valeurs critiques à 5 % et 1 % : isolé entre les deux, aberrant au-delà de celle à 1 %.", "r": "r = 2,8 × s_r.", "cp": "Comparez l’écart entre les deux essais à la limite de répétabilité r.", "mm": "Moyenne des deux essais.", "U": "U = 2 × s_R.", "ec": "Peu de chiffres significatifs pour U, puis le résultat arrondi à la même décimale.", "que": "Si l’écart dépasse r, la moyenne n’a plus de sens."};
function DefiInterlabo() {
  const [defi, setDefi] = useState(() => nouvelleCampagne());
  const [suiviDefi, noterDefi] = useCompteurDefi();
  if (!defi) return <div style={styleBoite}>Impossible de générer une campagne : réessayez.</div>;
  const { data, p, n, k } = defi, proc = procedureISO(data);
  const c1 = proc.journal.find(j => j.test === 'C'), g1 = proc.journal.find(j => j.test === 'G');
  const Q = [
    { id: 'm', q: `Moyenne ȳ_${k + 1} du laboratoire ${k + 1}`, vrai: proc.m[k], tol: 0.0006, aff: fmt(proc.m[k], 3) },
    { id: 's', q: `Écart-type s_${k + 1} du laboratoire ${k + 1}`, vrai: proc.s[k], tol: 0.03, aff: fmt(proc.s[k], 3) },
    { id: 'c', q: 'Statistique de Cochran C (tous les laboratoires)', vrai: c1.val, tol: 0.01, aff: fmt(c1.val, 3) },
    { id: 'vc', q: 'Au premier passage, le laboratoire le plus dispersé est…', choix: true, vrai: c1.verdict },
    { id: 'g', q: 'Statistique de Grubbs G (premier passage, une fois les laboratoires aberrants de Cochran écartés)', vrai: g1.val, tol: 0.015, aff: fmt(g1.val, 3) },
    { id: 'vg', q: 'Au premier passage, la moyenne la plus éloignée est…', choix: true, vrai: g1.verdict },
    ...(() => {
      const { y, srD, sRD } = defi, r = 2.8 * srD, ec = Math.abs(y[0] - y[1]), ok = ec <= r + 1e-9, mm = (y[0] + y[1]) / 2, U = 2 * sRD;
      const E = ecritureResultat(mm, U), Ebad1 = ecritureResultat(mm, 2 * srD), Ebad2 = ecritureResultat(mm, U / 2);
      const bonne = `${E.m} ± ${E.U} mmol/L (k = 2)`;
      const m0 = `${Ebad1.m} ± ${Ebad1.U} mmol/L (k = 2)`;
      const mal = [m0 !== bonne ? m0 : `${Ebad2.m} ± ${Ebad2.U} mmol/L (k = 2)`, `${mm.toFixed(E.d + 2).replace('.', ',')} ± ${(U).toFixed(E.d + 2).replace('.', ',')} mmol/L (k = 2)`];
      const opts = defi.ordre === 1 ? [mal[0], bonne, mal[1]] : defi.ordre === 2 ? [mal[1], mal[0], bonne] : [bonne, mal[0], mal[1]];
      return [
        { id: 'r', q: 'Limite de répétabilité r = 2,8 × s_r', vrai: r, tol: 0.03, aff: fmt(r, 3), u: 'mmol/L' },
        { id: 'cp', q: `Les deux essais (${fmt(y[0], 2)} et ${fmt(y[1], 2)} mmol/L) sont-ils compatibles ?`, choix: ['Oui', 'Non'], vrai: ok ? 0 : 1 },
        ...(ok ? [
          { id: 'mm', q: 'Résultat du mesurage : moyenne des deux essais', vrai: mm, tol: 0.0007, aff: fmt(mm, 2), u: 'mmol/L' },
          { id: 'U', q: 'Incertitude élargie U = 2 × s_R', vrai: U, tol: 0.02, aff: fmt(U, 3), u: 'mmol/L' },
          { id: 'ec', q: 'Quelle écriture du résultat est correcte ?', choix: opts, vrai: opts.indexOf(bonne) },
        ] : [
          { id: 'que', q: 'Que faire ?', choix: ['Moyenner quand même', 'Ne pas moyenner : chercher la cause de l’écart et refaire des essais', 'Garder le plus proche de la valeur de référence'], vrai: 1 },
        ]),
      ];
    })(),
  ];
  const juste = q => q.choix ? defi.choix[q.id] === q.vrai : proche(lireNombre(defi.reps[q.id] || ''), q.vrai, q.tol);
  const ecartes = proc.journal.filter(j => j.verdict === 'aberrant').map(j => j.lab);
  const phrase = j => `${j.test === 'C' ? 'Cochran' : 'Grubbs'} (p = ${j.p}) : ${j.test === 'C' ? 'C' : 'G'} = ${fmt(j.val, 3)} (seuils ${fmt(j.crit.p5, 3)} et ${fmt(j.crit.p1, 3)}) → laboratoire ${j.lab + 1} ${NOM_VERDICT[j.verdict]}`;
  return (
    <div className="il-l1"><SuiviDefi cle={`${SIM_ID}:defi.principal`} etat={suiviDefi} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
        <div style={styleBoite}>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5, marginBottom: 8 }}>
            Une étude interlaboratoire : {p} laboratoires, {n} essais chacun, résultats en mmol/L. Appliquez la procédure de la norme : Cochran (répété si un laboratoire est aberrant), puis Grubbs (idem). Les moyennes ȳ<sub>i</sub> et écarts-types s<sub>i</sub> de chaque laboratoire sont fournis, sauf ceux du laboratoire {k + 1}, à calculer vous-même : utilisez les valeurs du tableau pour C et G.
          </div>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.55, marginBottom: 8, background: 'white', border: `1px solid ${KIT.bord}`, borderRadius: 6, padding: '6px 8px' }}>
            <strong>Résultats de l’étude</strong> (calculés par la norme, une fois les laboratoires aberrants écartés) : s<sub>r</sub> = {fmt(defi.srD, 3)} mmol/L ; s<sub>R</sub> = {fmt(defi.sRD, 3)} mmol/L.<br/>
            <strong>Votre laboratoire</strong> applique la méthode à un échantillon de teneur voisine : deux essais, en conditions de répétabilité, donnent {fmt(defi.y[0], 2)} et {fmt(defi.y[1], 2)} mmol/L.
          </div>
          <TableauEssais data={data} unite="mmol/L" stats masque={k}/>
        </div>
        <NuagePoints data={data} unite="mmol/L"/>
        <GaussiennesSVG data={data} unite="mmol/L"/>
        <TablesCritiques pMin={5} pMax={12} nMin={2} nMax={6}/>
      </div>
      <div style={{ ...styleBoite, display: 'flex', flexDirection: 'column', gap: 10, alignSelf: 'start' }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: KIT.txt }}>Questions</div>
        {Q.map((q, i) => {
          const ok = defi.verifie && juste(q);
          return (
            <div key={q.id} style={{ borderLeft: `3px solid ${defi.verifie ? (ok ? '#16a34a' : '#dc2626') : KIT.bord}`, paddingLeft: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{i + 1}. {avecIndices(q.q)}</div>
              {INDICE_Q[q.id] && <IndiceDefi cache={defi.verifie && ok}>{INDICE_Q[q.id]}</IndiceDefi>}
              {q.choix ? (
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {(Array.isArray(q.choix) ? q.choix.map((c, k) => [k, c]) : Object.entries(NOM_VERDICT)).map(([cle, nom]) => <button key={cle} onClick={() => setDefi(d => ({ ...d, verifie: false, choix: { ...d.choix, [q.id]: cle } }))}
                    style={{ ...styleBouton(defi.choix[q.id] === cle, '#0ea5e9'), padding: '4px 9px', fontSize: 13, textAlign: 'left' }}>{nom}</button>)}
                  {defi.verifie && <span>{ok ? <><Pic n="ok"/></> : <><Pic n="ko"/></>}</span>}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input value={defi.reps[q.id] || ''} placeholder="?" aria-label={`Réponse ${i + 1}`}
                    onChange={e => { const val = e.target.value; setDefi(d => ({ ...d, verifie: false, reps: { ...d.reps, [q.id]: val } })); }}
                    style={{ fontSize: 14, padding: '4px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 6, width: 110 }}/>
                  {defi.verifie && <span>{ok ? <><Pic n="ok"/></> : <><Pic n="ko"/></>}</span>}
                </div>
              )}
              {defi.verifie && !ok && <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 3 }}>Réponse attendue : {q.choix ? (Array.isArray(q.choix) ? q.choix[q.vrai] : NOM_VERDICT[q.vrai]) : q.aff}</div>}
            </div>
          );
        })}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => { noterDefi(Q.every(juste)); setDefi(d => ({ ...d, verifie: true })); }} style={styleBouton(true, '#16a34a')}>✓ Vérifier</button>
          <button onClick={() => setDefi(nouvelleCampagne())} style={styleBouton(false)}><Pic n="refresh"/>Nouvelle campagne</button>
        </div>
        {defi.verifie && (
          <div style={{ fontSize: 13.5, color: KIT.txt, lineHeight: 1.5, background: 'white', border: `1px solid ${KIT.bord}`, borderRadius: 6, padding: '6px 8px' }}>
            <strong>Bilan.</strong>
            <ul style={{ margin: '4px 0', paddingLeft: 18 }}>{proc.journal.map((j, i) => <li key={i}>{phrase(j)}</li>)}</ul>
            Laboratoires écartés : {ecartes.length ? ecartes.map(i => i + 1).join(', ') : 'aucun'}. Fidélité : s<sub>r</sub> = {fmt(proc.res.sr, 3)} ; s<sub>L</sub> = {fmt(proc.res.sL, 3)} ; s<sub>R</sub> = {fmt(proc.res.sR, 3)} mmol/L.
          </div>
        )}
        <HypothesesInterlabo defaut={false}/>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  SIMULATION 9 : trois façons de travailler
// ════════════════════════════════════════════════════════════════
export function Simulation9({ plotlyReady }) {
  const [mode, setMode] = useState(() => modeOuverture('interlabo-guide-v1'));
  useSignalerMode(mode);
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        [data-actions="0"] button { display: none; }
        .il-l1 { display: grid; align-items: start; gap: 12px; grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); }
        @media (max-width: 900px) { .il-l1 { grid-template-columns: minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end', marginBottom: 10 }}>
        <button onClick={() => setMode('guide')} style={styleBouton(mode === 'guide', ORANGE_GUIDE)}><Pic n="compass"/>Parcours guidé</button>
        <button onClick={() => setMode('explore')} style={styleBouton(mode === 'explore', '#334155')}><Pic n="search"/>Exploration libre</button>
        <button onClick={() => setMode('defi')} style={styleBouton(mode === 'defi', '#0ea5e9')}><Pic n="target"/>Défi</button>
        <OngletExercices />
      </div>
      <div style={{ display: mode === 'explore' ? 'block' : 'none' }}>
        <AtelierLabos/>
        <ExplorationInterlabo plotlyReady={plotlyReady} visible={mode === 'explore'}/>
      </div>
      {mode === 'guide' && <ParcoursInterlabo changerMode={setMode}/>}
      {mode === 'defi' && <DefiInterlabo/>}
    </div>
  );
}
