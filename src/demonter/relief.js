// Relief des schémas : à partir des dessins plats, billes ombrées, tubes, contours teintés et fonds en profondeur.
// Chaque reflet garde la couleur de son élément dans data-c : la légende et la mise en évidence continuent de fonctionner.
const HEX=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i,ENCRE='#1c1440';
const rvb=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const MEMO={};
export const fonce=(h,q=.45)=>MEMO[h+q]||(MEMO[h+q]=`rgb(${rvb(h).map((v,i)=>Math.round(v*(1-q)+[28,20,64][i]*q*.55)).join()})`);
const clair=h=>{const[r,g,b]=rvb(h);return r*.3+g*.59+b*.11};
const lire=(t,a)=>{const m=t.match(new RegExp(`\\s${a}="([^"]*)"`));return m?m[1]:null};
const mettre=(t,a,v)=>lire(t,a)===null?t.replace(/^<(\w+)/,`<$1 ${a}="${v}"`):t.replace(new RegExp(`(\\s${a}=")[^"]*"`),`$1${v}"`);
export const DEFS=`<defs>
<radialGradient id="rlB" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".78"/><stop offset=".22" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#160c3a" stop-opacity=".08"/><stop offset="1" stop-color="#160c3a" stop-opacity=".42"/></radialGradient>
<linearGradient id="rlV" x1=".2" y1="0" x2=".45" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".4" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#160c3a" stop-opacity=".22"/></linearGradient>
<radialGradient id="rlF" cx=".42" cy=".36" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#160c3a" stop-opacity=".2"/></radialGradient>
<linearGradient id="rlM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f8fc"/><stop offset=".3" stop-color="#9aa3b8"/><stop offset=".52" stop-color="#e9ecf4"/><stop offset=".78" stop-color="#67708a"/><stop offset="1" stop-color="#b9c0d0"/></linearGradient>
<radialGradient id="rlG" cx=".5" cy=".5" r=".5"><stop offset=".78" stop-color="#160c3a" stop-opacity="0"/><stop offset="1" stop-color="#160c3a" stop-opacity=".38"/></radialGradient></defs>`;
export function relief(s){
 let clip=0;const dense=s.split('fill="none"').length>170; // trop de traits : pas de tubes, le film resterait saccadé sur un téléphone
 return s.replace(/<(\/?)(clipPath|defs)\b[^>]*>|<(circle|ellipse|path|rect|polygon)\b[^>]*\/>/g,(t,fin,bloc,forme)=>{
  if(bloc){clip+=fin?-1:1;return t}
  if(clip||t.includes('data-plat'))return t;
  const f=lire(t,'fill'),c=lire(t,'stroke'),w=+(lire(t,'stroke-width')||1),op=lire(t,'opacity')||lire(t,'fill-opacity');
  if(f&&HEX.test(f)){
   const aura=(id,x='')=>mettre(mettre(mettre(t,'fill',`url(#${id})`),'stroke','none').replace(/\sclass="[^"]*"/,''),'data-c',f).replace('/>',` ${x}pointer-events="none"/>`);
   let u=t;const bord=c&&HEX.test(c);
   if(bord&&c.toLowerCase()===ENCRE&&f.toLowerCase()!==ENCRE)u=mettre(mettre(u,'stroke',fonce(f,clair(f)>225?.38:.5)),'stroke-width',(w*.72).toFixed(1));
   if(forme==='circle')return +lire(t,'r')<2.6?u:u+aura('rlB');
   if(forme==='rect'&&!bord&&+lire(t,'width')>=190&&!lire(t,'rx'))return +lire(t,'height')>=40?u+aura('rlF'):u;
   if(op!==null&&+op<.35)return u;
   if(f.toLowerCase()===ENCRE&&!bord)return u;
   return u+aura(forme==='ellipse'&&!bord?'rlB':'rlV');
  }
  if(!dense&&(!f||f==='none')&&forme==='path'&&c&&HEX.test(c)&&w>=2.2&&c.toLowerCase()!==ENCRE&&clair(c)<235&&!lire(t,'stroke-dasharray')){
   const z=mettre(mettre(t,'stroke',fonce(c,.42)),'stroke-width',(w*1.3).toFixed(1)),h=mettre(mettre(t,'stroke','#fff'),'stroke-width',(w*.32).toFixed(1));
   const d=x=>mettre(x,'data-c',c).replace('/>',' pointer-events="none"/>');
   return d(z)+t+(lire(t,'transform')?'':d(mettre(mettre(h,'stroke-opacity','.5'),'transform',`translate(${(-w*.14).toFixed(1)} ${(-w*.22).toFixed(1)})`)));
  }
  if((!f||f==='none')&&c&&c.toLowerCase()===ENCRE&&w>=2)return mettre(mettre(t,'stroke','#332a5e'),'stroke-width',(w*.8).toFixed(1));
  return t;
 });
}
