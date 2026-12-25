import { useReducedMotion } from 'framer-motion';

type PortfolioTickerProps={email:string};
const secondaryMessages=['OPEN TO THOUGHTFUL COLLABORATIONS','VIZAG · INDIA','LET’S BUILD SOMETHING USEFUL'];

function TickerRun({email}:{email:string}){
 return <>{[email,...secondaryMessages].map((message,index)=><span className="ticker-unit" key={message}><strong>{message}</strong><i aria-hidden="true">·</i></span>)}</>;
}

export function PortfolioTicker({email}:PortfolioTickerProps){
 const reduced=useReducedMotion();
 const label=[email,...secondaryMessages].join(' · ');
 return <div className="portfolio-ticker" role="group" aria-label={`Contact information: ${label}`}>
  {reduced?<div className="ticker-static"><TickerRun email={email}/></div>:<div className="ticker-track"><div className="ticker-run"><TickerRun email={email}/></div><div className="ticker-run" aria-hidden="true"><TickerRun email={email}/></div></div>}
 </div>;
}
