import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';

type DragRevealControlProps={email:string};
type RevealStyle=CSSProperties & {
 '--reveal-progress':number;
 '--reveal-progress-percent':string;
 '--reveal-hide':string;
 '--reveal-position':string;
};

export function DragRevealControl({email}:DragRevealControlProps){
 const railRef=useRef<HTMLDivElement>(null);
 const dragging=useRef(false);
 const [progress,setProgress]=useState(0);

 const updateFromPointer=(clientX:number)=>{
  const rail=railRef.current;
  if(!rail)return;
  const rect=rail.getBoundingClientRect();
  if(!rect.width)return;
  const position=Math.min(1,Math.max(0,(clientX-rect.left)/rect.width));
  setProgress(1-position);
 };

 const handlePointerDown=(event:PointerEvent<HTMLDivElement>)=>{
  const target=event.target;
  if(!(target instanceof HTMLElement)||!target.closest('.reveal-knob'))return;
  event.preventDefault();
  dragging.current=true;
  event.currentTarget.setPointerCapture(event.pointerId);
  updateFromPointer(event.clientX);
 };
 const handlePointerMove=(event:PointerEvent<HTMLDivElement>)=>{
  if(dragging.current)updateFromPointer(event.clientX);
 };
 const handlePointerUp=(event:PointerEvent<HTMLDivElement>)=>{
  if(!dragging.current)return;
  dragging.current=false;
  if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
 };
 const handleKeyDown=(event:KeyboardEvent<HTMLDivElement>)=>{
  if(event.key==='ArrowLeft'){event.preventDefault();setProgress(value=>Math.min(1,value+.08));}
  else if(event.key==='ArrowRight'){event.preventDefault();setProgress(value=>Math.max(0,value-.08));}
  else if(event.key==='Home'){event.preventDefault();setProgress(1);}
  else if(event.key==='End'){event.preventDefault();setProgress(0);}
 };
 const revealStyle={
  '--reveal-progress':progress,
  '--reveal-progress-percent':`${progress*100}%`,
  '--reveal-hide':`${(1-progress)*100}%`,
  '--reveal-position':`${(1-progress)*100}%`
 } as RevealStyle;
 const interactive=progress>=.94;

 return <div className="hero-interaction" style={revealStyle}>
  <div className="reveal-instructions"><span>DRAG LEFT TO REVEAL</span><span>DRAG RIGHT TO HIDE</span></div>
  <div className="reveal-track">
   <div ref={railRef} className="reveal-rail" role="slider" tabIndex={0} aria-label="Reveal hero actions" aria-controls="hero-actions" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress*100)} aria-valuetext={`${Math.round(progress*100)} percent revealed`} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} onKeyDown={handleKeyDown}>
    <span className="reveal-rail-fill"/>
    <span className="reveal-knob" aria-hidden="true"><span/></span>
   </div>
  </div>
  <div id="hero-actions" className={interactive?'hero-actions is-interactive':'hero-actions'} aria-hidden={!interactive}>
   <a className="button primary" href="#work" tabIndex={interactive?0:-1}>Explore my work <ArrowDown size={15}/></a>
   <a className="button text" href={`mailto:${email}`} tabIndex={interactive?0:-1}>Get in touch <ArrowUpRight size={15}/></a>
  </div>
  <span className="reveal-state" aria-live="polite">{progress>=.94?'ACTIONS REVEALED':progress>0?'KEEP PULLING LEFT':'ACTIONS HIDDEN'}</span>
 </div>;
}
