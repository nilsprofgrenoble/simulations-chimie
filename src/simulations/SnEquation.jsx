// Équation-bilan du mécanisme examiné dans « Substitution ou élimination ? ».
import { KIT } from "../commun";

const RBR = { prim: x => `CH₃CH₂CH₂CH₂${x}`, sec: x => `CH₃CH(${x})CH₂CH₃`, tert: x => `(CH₃)₃C${x}` };
const ALCENE = { prim: 'CH₃CH₂CH=CH₂', sec: 'CH₃CH=CH–CH₃', tert: '(CH₃)₂C=CH₂' };
const NUC = { HO: { nu: 'HO⁻', x: 'OH', conj: 'H₂O' }, tBuO: { nu: 'tBuO⁻', x: 'OC(CH₃)₃', conj: 'tBuOH' }, H2O: { nu: 'H₂O', x: 'OH', conj: 'H₃O⁺' } };

// Équation-bilan écrite avec les formules semi-développées, pour le substrat, le réactif et le mécanisme examinés
function equation(meca, sub, re) {
  const N = NUC[re], R = RBR[sub]('Br');
  if (meca === 'SN1' || meca === 'SN2') {
    return re === 'H2O' ? `${R} + H₂O → ${RBR[sub]('OH')} + H⁺ + Br⁻` : `${R} + ${N.nu} → ${RBR[sub](N.x)} + Br⁻`;
  }
  return re === 'H2O' ? `${R} + H₂O → ${ALCENE[sub]} + H₃O⁺ + Br⁻` : `${R} + ${N.nu} → ${ALCENE[sub]} + ${N.conj} + Br⁻`;
}

export default function SnEquation({ meca, sub, re }) {
  const eq = equation(meca, sub, re);
  const sn = meca.startsWith('S');
  return (
    <div style={{ background: '#f8fafc', border: `1px solid ${KIT.bord}`, borderRadius: 10, padding: '8px 10px' }}>
      <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Équation de la réaction ({sn ? 'substitution' : 'élimination'}, {meca})</div>
      <div style={{ fontSize: 15.5, fontWeight: 700, color: KIT.txt, margin: '4px 0', lineHeight: 1.5 }}>{eq}</div>
    </div>);
}
