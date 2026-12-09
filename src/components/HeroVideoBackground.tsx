import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { HERO_MEDIA } from '../data/heroMedia';

export function HeroVideoBackground(){
  const sceneRef=useRef<HTMLDivElement>(null);
  const [inView,setInView]=useState(false);
  const [coarsePointer,setCoarsePointer]=useState(true);
  const [videoFailed,setVideoFailed]=useState(false);
  const [videoReady,setVideoReady]=useState(false);
  const reduced=useReducedMotion()??false;
  const pointerX=useMotionValue(0),pointerY=useMotionValue(0);
  const smoothX=useSpring(pointerX,{stiffness:46,damping:22,mass:.7});
  const smoothY=useSpring(pointerY,{stiffness:46,damping:22,mass:.7});
  const {scrollY}=useScroll();
  const backX=useTransform(smoothX,[-1,1],[-7,7]);
  const backY=useTransform(scrollY,[0,900],[0,-46]);
  const middleX=useTransform(smoothX,[-1,1],[15,-15]);
  const middleY=useTransform(smoothY,[-1,1],[9,-9]);
  const frontX=useTransform(smoothX,[-1,1],[-24,24]);
  const frontY=useTransform(smoothY,[-1,1],[-14,14]);

  useEffect(()=>{
    const scene=sceneRef.current;
    if(!scene)return;
    const pointer=window.matchMedia('(pointer: coarse)');
    const updatePointer=()=>setCoarsePointer(pointer.matches);
    updatePointer();
    pointer.addEventListener?.('change',updatePointer);
    const observer=new IntersectionObserver(entries=>setInView(Boolean(entries[0]?.isIntersecting)),{rootMargin:'160px'});
    observer.observe(scene);
    const move=(event:PointerEvent)=>{
      const rect=scene.getBoundingClientRect();
      if(rect.width&&rect.height){
        pointerX.set(((event.clientX-rect.left)/rect.width-.5)*2);
        pointerY.set(((event.clientY-rect.top)/rect.height-.5)*2);
      }
    };
    if(!reduced&&!pointer.matches)window.addEventListener('pointermove',move,{passive:true});
    return()=>{
      observer.disconnect();
      pointer.removeEventListener?.('change',updatePointer);
      window.removeEventListener('pointermove',move);
    };
  },[pointerX,pointerY,reduced]);

  const videoUrl=!reduced&&!coarsePointer&&inView&&!videoFailed?HERO_MEDIA.videoUrl:null;
  const sceneClass=videoReady?'hero-scene video-ready':'hero-scene';
  const posterStyle=HERO_MEDIA.posterUrl?{backgroundImage:'url('+HERO_MEDIA.posterUrl+')'}:undefined;
  return <div ref={sceneRef} className={sceneClass} aria-hidden="true">
    <motion.div className="scene-backdrop" style={{x:backX,y:backY,...posterStyle}} initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{duration:reduced?.01:1.8,ease:'easeOut'}}/>
    {videoUrl&&<video className="scene-video" src={videoUrl} poster={HERO_MEDIA.posterUrl||undefined} muted autoPlay loop playsInline preload="none" onCanPlay={()=>setVideoReady(true)} onError={()=>{setVideoFailed(true);setVideoReady(false)}}/>}
    <motion.div className="scene-midground" style={{x:middleX,y:middleY}}><i className="glass-structure glass-left"/><i className="glass-structure glass-right"/><i className="glass-structure glass-horizon"/><i className="navy-reflection"/></motion.div>
    <motion.div className="scene-foreground" style={{x:frontX,y:frontY}}><i className="scene-grain"/><i className="scene-particle particle-a"/><i className="scene-particle particle-b"/><i className="scene-particle particle-c"/><i className="metallic-glint"/></motion.div>
    <div className="scene-vignette"/>
  </div>;
}
