import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

const HERO_VIDEO_SRC = "/videos/video1.mp4";

export function HeroVideoBackground(){
  const sceneRef=useRef<HTMLDivElement>(null);
  const [inView,setInView]=useState(false);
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
      window.removeEventListener('pointermove',move);
    };
  },[pointerX,pointerY,reduced]);

  //const shouldRenderVideo=!reduced&&inView&&!videoFailed;
const shouldRenderVideo = inView && !videoFailed;
  const sceneClass=videoReady?'hero-scene video-ready':'hero-scene';
  return <div ref={sceneRef} className={sceneClass} aria-hidden="true">
    <motion.div className="scene-backdrop" style={{x:backX,y:backY}} initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{duration:reduced?.01:1.8,ease:'easeOut'}}/>
    {shouldRenderVideo&&<video className="hero-video" src={HERO_VIDEO_SRC} autoPlay={!reduced} muted loop playsInline preload="auto" onCanPlay={()=>setVideoReady(true)} onError={()=>{setVideoFailed(true);setVideoReady(false)}}/>}
    <motion.div className="scene-midground" style={{x:middleX,y:middleY}}><i className="glass-structure glass-left"/><i className="glass-structure glass-right"/><i className="glass-structure glass-horizon"/><i className="navy-reflection"/></motion.div>
    <motion.div className="scene-foreground" style={{x:frontX,y:frontY}}><i className="scene-grain"/><i className="scene-particle particle-a"/><i className="scene-particle particle-b"/><i className="scene-particle particle-c"/><i className="metallic-glint"/></motion.div>
    <div className="scene-vignette"/>
  </div>;
}
