/* Illustrative departure from Stokes Bay towards Ryde, not a track log or timetable.
   Route evidence: c.1900 Minerva Guide, bartiesworld.co.uk/guide/how-to-reach-the-island.php
   Seasonality/cessation: Hughes, The Railway Magazine June 1965, sremg.org.uk/RlyMag/VicRouteIoW.pdf
   Model is based on Duchess of Albany (1889); don't play outside 1889–1913.
   Positions and angle are local to the Stokes pier group: +x runs seaward. */
(() => {
  const duration=31, berth=Object.freeze({x:103,y:0,z:19.5,yaw:0});
  const label="Illustrative departure towards Ryde";
  const yearAllows=(era)=>era==="all"||(Number(era)>=1889&&Number(era)<=1913);
  const prefersReducedMotion=()=>typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function position(seconds){
    const t=Math.max(0,Math.min(duration,Number(seconds)||0));
    // Stationary initially; then get the stern past the seaward end of the crosshead
    // before turning to the southeast of this pier’s southwesterly axis.
    if(t<=1)return {...berth};
    if(t<=14){
      const u=(t-1)/13;return {x:103+43*u*u,y:0,z:19.5,yaw:0};
    }
    // Cubic Bézier, tangent continuous at departure, end tangent towards Ryde.
    const u=(t-14)/17,v=1-u;
    const a=[146,19.5],b=[183.49,19.5],c=[232,-20],d=[282,-66];
    const coordinate=(k)=>v*v*v*a[k]+3*v*v*u*b[k]+3*v*u*u*c[k]+u*u*u*d[k];
    const tangent=(k)=>3*v*v*(b[k]-a[k])+6*v*u*(c[k]-b[k])+3*u*u*(d[k]-c[k]);
    return {x:coordinate(0),y:0,z:coordinate(1),yaw:-Math.atan2(tangent(1),tangent(0))};
  }
  function apply(target,seconds){
    const p=position(seconds);target.position.set(p.x,p.y,p.z);target.rotation.y=p.yaw;
    return p;
  }
  function find(stokesGroup){
    return stokesGroup?.getObjectByName("Representative joint-fleet paddle steamer")||null;
  }
  window.stokesFerryMotion=Object.freeze({label,duration,berth,position,apply,find,yearAllows,prefersReducedMotion});
})();
