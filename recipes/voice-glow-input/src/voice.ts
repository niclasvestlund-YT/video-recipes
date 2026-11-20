import {C} from './config';
const hash = (n:number) => { let x = Math.imul(n ^ C.particle.seed, 0x45d9f3b); x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const syllables = Array.from({length:C.voice.syllables}, (_,i) => ({duration:C.voice.minDuration+C.voice.durationRange*hash(i+1), strength:C.voice.minStrength+C.voice.strengthRange*hash(i+80)}));
export function voice(t:number) {
  const local=Math.max(0,t-C.time.type); let at=0, energy=0;
  for(const s of syllables){const p=(local-at)/s.duration; if(p>=0&&p<1){energy=s.strength*Math.pow(Math.sin(Math.PI*p),C.voice.envelopePower); break;} at+=s.duration;}
  const modulation=C.voice.modulationBase+C.voice.modulationA*Math.sin(local*C.voice.frequencyA)+C.voice.modulationB*Math.sin(local*C.voice.frequencyB);
  const level=Math.max(0,energy*modulation);
  return {level, bands:Array.from({length:5},(_,i)=>Math.max(0,level*(C.voice.bandBase+C.voice.bandAmount*Math.sin(local*(C.voice.bandFrequency+i*C.voice.bandFrequencyStep)+i*C.voice.bandPhase))))};
}
export function typed(t:number) { let sum=0,total=0; const end=C.time.think-C.time.type; for(let x=0;x<end;x+=1/C.voice.samples){const v=voice(C.time.type+x).level; total+=v; if(C.time.type+x<t) sum+=v;} return Math.min(C.copy.transcript.length,Math.floor(C.copy.transcript.length*sum/total)); }
