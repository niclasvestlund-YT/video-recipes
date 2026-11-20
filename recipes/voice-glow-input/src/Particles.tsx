import React, {useLayoutEffect, useRef} from 'react';
import {C} from './config';
import {voice} from './voice';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export const Particles:React.FC<{width:number;t:number;hoverX:number; cut?:boolean}> = ({width,t,hoverX,cut=false}) => {
 const ref=useRef<HTMLCanvasElement>(null);
 useLayoutEffect(()=>{const canvas=ref.current!; const ctx=canvas.getContext('2d')!; const p=C.particle, tm=C.time, height=p.canvasHeight; ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,width,height);ctx.imageSmoothingEnabled=false;
 const open=clamp((t-tm.open)/tm.openDuration); const think=clamp((t-tm.think)/tm.morph); const back=clamp((t-tm.result)/tm.closeDuration); const hover=clamp((t-tm.hover)/tm.hoverIn)*(1-clamp((t-tm.hoverOut)/tm.hoverOutDuration)); const v=voice(cut ? 2 : t); const active=cut ? 1 : open*(1-back); const cols=Math.floor(width/p.step);
 const glow=ctx.createLinearGradient(0,height-p.bloomHeight,0,height); glow.addColorStop(0,`rgba(${C.color.bloom},0)`);glow.addColorStop(1,`rgba(${C.color.bloom},${Math.max(p.bloomAlpha*Math.max(active,hover),p.beamGlowAlpha*think*active)})`);ctx.fillStyle=glow;ctx.fillRect(0,height-p.bloomHeight,width,p.bloomHeight);
 const sweep=.5-.5*Math.cos((t-tm.think)*Math.PI*p.beamSweepSpeed);
 for(let col=0;col<cols;col++){const x=col*p.step;const nx=(x-width/2)/(width*.48);const mound=Math.exp(-nx*nx*p.moundWidth); const band=v.bands[Math.min(4,Math.floor(Math.abs(nx)*5))]; const ripple=.8+.2*Math.sin(nx*p.rippleFrequency-t*p.rippleSpeed); const speech=(9+p.height*(.30+.70*band)*ripple)*mound*active; const focus=Math.exp(-Math.pow((x/width-sweep)/p.sweepWidth,2)); const beam=p.beamHeight*(.76+.24*focus); const hoverM=(4+p.hoverHeight*Math.exp(-Math.pow((x/width-hoverX)/p.hoverWidth,2)))*hover; const beamMix=cut?0:think*(1-back); const h=speech*(cut?1:1-think)+beam*beamMix+hoverM;
  for(let row=0;row<p.rows;row++){const y=height-5-row*p.step;const edge=(h-row*p.step)/p.step;const threshold=(p.dither[row%4][col%4]+.5)/16;if(edge<threshold)continue; const hue=beamMix>.5?p.beamHueStart+p.beamHueRange*x/width:(col/cols*p.hueSpan+t*p.hueSpeed+300)%360; const alpha=clamp((.7+edge*.3)*Math.max(active,hover)*(beamMix>.5?p.beamMinBrightness+(1-p.beamMinBrightness)*focus:1));ctx.fillStyle=`hsla(${hue},100%,${beamMix>.5 ? 65+focus*30 : row<2?72:61}%,${alpha})`;ctx.fillRect(x,y,p.size,p.size);}
 }
 for(let i=0;i<p.dustCount;i++){const q=((i*73)%p.dustCount)/p.dustCount;const x=width*(hover>0?clamp(hoverX+(q-.5)*p.dustSpread):.18+q*.64);const nx=(x-width/2)/(width*.48);const mound=Math.exp(-nx*nx*p.moundWidth);const h=hover>0?p.hoverHeight*Math.exp(-Math.pow((x/width-hoverX)/p.hoverWidth,2)):(9+p.height*(.3+.7*v.level))*mound;const phase=(t*.55+i*.618)%1; const alpha=(1-phase)*Math.max(hover,active*(1-think));ctx.fillStyle=`hsla(${(x/width*p.hueSpan+t*p.hueSpeed+300)%360},100%,70%,${alpha*.85})`;ctx.fillRect(x,height-h-10-phase*p.dustRise,p.size,p.size);}
 },[width,t,hoverX,cut]); return <canvas ref={ref} width={width*2} height={C.particle.canvasHeight*2} style={{position:'absolute',bottom:0,left:0,width,height:C.particle.canvasHeight,pointerEvents:'none'}}/>;
};
