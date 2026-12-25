import { useReducedMotion } from 'framer-motion';

type PortfolioTickerProps={email:string};

function TickerRun({email}:{email:string}){
 return <>{[email,email,email,email].map((address,index)=><span className="ticker-unit" key={index}><strong>{address}</strong><i aria-hidden="true">·</i></span>)}</>;
}

export function PortfolioTicker({email}:PortfolioTickerProps){
 const reduced=useReducedMotion();
 return <div className="portfolio-ticker" role="group" aria-label={`Contact email: ${email}`}>
  {reduced?<div className="ticker-static"><TickerRun email={email}/></div>:<div className="ticker-track"><div className="ticker-run"><TickerRun email={email}/></div><div className="ticker-run" aria-hidden="true"><TickerRun email={email}/></div></div>}
 </div>;
}
