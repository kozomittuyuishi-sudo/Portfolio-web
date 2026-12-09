import { useReducedMotion } from 'framer-motion';

const phrases=['AI SYSTEMS','FRONTEND ENGINEERING','INTERFACE DESIGN','THOUGHTFUL SOFTWARE','INDEPENDENT BUILDER'];
function Run(){return <>{phrases.map((phrase,index)=><span className="ticker-unit" key={phrase}><span>{phrase}</span><i className={index===2?'ticker-wine':''}>✳</i></span>)}</>;}

export function PortfolioTicker(){
  const reduced=useReducedMotion();
  return <div className="portfolio-ticker" role="img" aria-label={phrases.join(' · ')}>
    {reduced?<div className="ticker-static"><Run/></div>:<div className="ticker-track"><div className="ticker-run"><Run/></div><div className="ticker-run" aria-hidden="true"><Run/></div></div>}
  </div>;
}
