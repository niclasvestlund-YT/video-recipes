import React, {useLayoutEffect, useRef} from 'react';
import {config} from './config';

type Props = {kind:'hero'|'pill', peak:number, time:number, press?:number};
const vertex = `attribute vec2 a; varying vec2 uv; void main(){uv=(a+1.0)*.5;gl_Position=vec4(a,0.,1.);}`;
const fragment = `precision highp float;
varying vec2 uv; uniform sampler2D A; uniform sampler2D B; uniform float peak; uniform float time; uniform float pill; uniform vec3 baseColor; uniform vec3 glowColor; uniform vec3 amberColor; uniform vec3 roseColor; uniform vec3 tealColor;
float hash(vec2 p){return fract(sin(dot(p,vec2  (127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
vec4 tex(sampler2D s,vec2 p){return texture2D(s,vec2(clamp(p.x,0.,1.),1.-clamp(p.y,0.,1.)));}
void main(){
 vec2 p=vec2(uv.x,1.-uv.y); float axis=mix(p.y,p.x,pill); float d=(axis-peak)/.14;
 float lens=1.-smoothstep(.82,1.0,abs(d));
 // A smooth convex cylinder: its centre maps to a compressed source span,
 // magnifying content across the full body while returning smoothly at the rims.
 float profile=pow(max(0.,1.-d*d), 2.);
 float displacement=-.061*d*profile; vec2 dir=mix(vec2(0.,1.),vec2(1.,0.),pill);
 vec2 bend=mix(vec2((p.x-.5)*.012,0.),vec2(0.,(p.y-.5)*.035),pill)*lens;
 vec2 q=p+dir*displacement+bend;
 float split=.0024*smoothstep(.1,.6,abs(d))*lens; vec2 qr=q+dir*split; vec2 qb=q-dir*split;
 float revealed=mix(step(peak,axis),step(axis,peak),pill);
 float anchor = p.x < .13 ? .075 : (p.x < .80 ? .38 : .89);
 float rowAnchor = p.y < .105 ? .08 : (p.y < .30 ? .19 : (p.y < .40 ? .34 : (p.y < .495 ? .448 : (p.y < .592 ? .545 : (p.y < .688 ? .642 : (p.y < .785 ? .738 : .902))))));
 float contentReveal=mix(step(peak,rowAnchor),step(anchor,peak),pill);
 vec4 a=tex(A,q), b=tex(B,q); vec4 c=mix(a,b,contentReveal);
 vec4 ar=tex(A,qr), br=tex(B,qr), ab=tex(A,qb), bb=tex(B,qb);
 c.r=mix(ar,br,contentReveal).r; c.b=mix(ab,bb,contentReveal).b;
 float rim=pow(abs(d),3.)*lens; vec4 blur=(mix(tex(A,q+dir*.003),tex(B,q+dir*.003),contentReveal)+mix(tex(A,q-dir*.003),tex(B,q-dir*.003),contentReveal))*.5;
 c=mix(c,blur,rim*.32);
 vec3 base=baseColor; float n=noise(p*6.+vec2(time*.055,-time*.035));
 float amber=exp(-7.*length((p-vec2(.02,.02))*vec2(1.,1.2)))+exp(-5.*length((p-vec2(.34,1.1))*vec2(1.,1.5)));
 float rose=exp(-5.*length((p-vec2(1.05,.95))*vec2(1.,1.2))); float teal=exp(-5.*length((p-vec2(1.,0.))*vec2(1.,1.4)));
 vec3 glow=glowColor+amber*amberColor*(0.9+n*.45)+rose*roseColor+teal*tealColor;
 float star=step(.9975,hash(floor(p*vec2(380.,330.))))*(.25+.2*sin(time*2.+hash(floor(p*330.))*6.)); glow+=star;
 float bgReveal=mix(smoothstep(peak-.08,peak+.08,axis),1.-smoothstep(peak-.08,peak+.08,axis),pill);
 vec3 bg=mix(base,glow,bgReveal); vec3 col=mix(bg,c.rgb,c.a);
 float hi=exp(-pow((d+.68)*5.,2.))*lens; float shadow=exp(-pow((d-.75)*5.,2.))*lens;
 float lead=exp(-pow((d+0.77)*5.,2.))*lens; float trail=exp(-pow((d-0.77)*5.,2.))*lens;
 col+=lens*.025+hi*vec3(.09,.10,.11)+rim*vec3(.025)+lead*vec3(.005,.025,.038)+trail*vec3(.035,.012,.014); col*=1.-shadow*.13;
 vec2 size=mix(vec2(620.,600.),vec2(700.,112.),pill); float radius=mix(32.,56.,pill); vec2 pt=p*size; vec2 z=abs(pt-size*.5)-(size*.5-radius); float sdf=length(max(z,0.))+min(max(z.x,z.y),0.)-radius;
 float alpha=1.-smoothstep(-1.2,1.2,sdf); float edge=(1.-smoothstep(-3.,0.,sdf))*smoothstep(-7.,-1.,sdf);
 col+=edge*(.07+revealed*.12)*mix(vec3(1.),vec3(1.,.69,.47),p.y);
 gl_FragColor=vec4(col,alpha);
}`;
function texture(kind:'hero'|'pill',done:boolean,press:number,buttonWidth=105){
 const c=document.createElement('canvas'); const w=kind==='hero'?620:700,h=kind==='hero'?600:112; c.width=w*2;c.height=h*2;const x=c.getContext('2d')!;x.scale(2,2);x.textBaseline='middle';
 const text=(s:string,px:number,py:number,size:number,color='#f6f5f3',weight=500,align:CanvasTextAlign='left',maxWidth?:number)=>{x.font=`${weight} ${size}px ${config.fontFamily}`;x.fillStyle=color;x.textAlign=align;if(maxWidth && x.measureText(s).width>maxWidth)x.fillText(s,px,py,maxWidth);else x.fillText(s,px,py)};
 const round=(px:number,py:number,ww:number,hh:number,r:number,fill:string,stroke?:string)=>{x.beginPath();x.roundRect(px,py,ww,hh,r);x.fillStyle=fill;x.fill();if(stroke){x.strokeStyle=stroke;x.lineWidth=1;x.stroke()}};
 if(kind==='hero'){
  text(done?config.booking.label.after:config.booking.label.before,36,48,22,'#c6c2bf');
  if(done){round(36,83,56,56,28,config.palette.sand);text('✓',64,111,30,'#292019',700,'center');text(config.booking.badge,110,105,39,'#fff',700);text(config.booking.subtitle,110,137,22,'#eee4dd')}
  else text(config.booking.request,36,116,25,'#e4e1de',500,'left',548);
  text(done?config.booking.title.after:config.booking.title.before,36,205,34,'#fff',650,'left',548);
  round(36,240,548,232,20,'#11111355','#ffffff22');
  const rows=config.booking.rows.map(row=>{const item=done?row.after:row.before;return [item.label,item.value]});
  rows.forEach((r,i)=>{const y=269+i*58;text(r[0],54,y,24,'#beb9b6',500,'left',245);text(r[1],566,y,24,'#fff',500,'right',245);if(i<3){x.fillStyle='#ffffff16';x.fillRect(54,298+i*58,512,1)}});
  const ph=62*(1-press*.1);round(36,510+(62-ph)/2,548,ph,18,done?'#ffffff32':'#f5f3f0',done?'#ffffffaa':'#ffffff');text(done?config.booking.button.after:config.booking.button.before,310,541,25,done?'#fff':'#171717',650,'center');
 }else{
  round(22,26,60,60,30,done?'#dfb28b':'#373536');text(done?'✓':'◷',52,56,30,done?'#211b19':'#fff',600,'center');
  text(done?config.reminder.title.after:config.reminder.title.before,100,56,24,'#fff',600,'left',450);round(677-buttonWidth,31,buttonWidth,50,25,'#ffffff25','#ffffff55');text(done?config.reminder.button.after:config.reminder.button.before,677-buttonWidth/2,56,20,'#fff',600,'center');
 }
 return c;
}
export function Lens({kind,peak,time,press=0}:Props){
 const ref=useRef<HTMLCanvasElement>(null); const state=useRef<any>(null); const w=kind==='hero'?620:700,h=kind==='hero'?600:112;
 useLayoutEffect(()=>{const canvas=ref.current!;const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)throw new Error('WebGL unavailable');
  const compile=(type:number,source:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s)||'shader error');return s};
  const prog=gl.createProgram()!;gl.attachShader(prog,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog)||'link error');gl.useProgram(prog);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const textures=[0,1].map((i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture(kind,!!i,0));gl.uniform1i(gl.getUniformLocation(prog,i?'B':'A'),i);return t});
  state.current={gl,prog,textures};return()=>{state.current=null;gl.deleteProgram(prog)};
 },[kind]);
 useLayoutEffect(()=>{const s=state.current;if(!s)return;const {gl,prog,textures}=s;gl.useProgram(prog);if(kind==='hero'&&press>0){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture(kind,false,press))} else if(kind==='hero'){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture(kind,false,0))}
 if(kind==='pill'){const u=Math.max(0,Math.min(1,(peak-540)/140)); const width=105+15*(u*u*(3-2*u)); [0,1].forEach((i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture(kind,!!i,0,width));});}
 Object.entries(config.palette.shader).forEach(([name,value])=>gl.uniform3fv(gl.getUniformLocation(prog, name+'Color'),value));
 gl.uniform1f(gl.getUniformLocation(prog,'peak'),peak/(kind==='hero'?600:700));gl.uniform1f(gl.getUniformLocation(prog,'time'),time);gl.uniform1f(gl.getUniformLocation(prog,'pill'),kind==='pill'?1:0);gl.viewport(0,0,w*2,h*2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.finish();},[peak,time,press,kind,w,h]);
 return <canvas ref={ref} width={w*2} height={h*2} style={{position:'absolute',width:w,height:h,filter:'drop-shadow(0 18px 30px #0009)'}}/>;
}
