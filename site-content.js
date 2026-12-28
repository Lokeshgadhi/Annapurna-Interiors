/* Populate only with approved client feedback and confirmed project media.
   Entries are never fabricated; the project section and review cards stay hidden until approved.
   See WEBSITE_UPGRADE.md for the documented schema and launch steps. */
window.annapurnaContent = {
  projects: [],
  reviews: []
};

// Use only the server-filtered, permission-cleared public projection; static entries remain a fallback.
window.loadAnnapurnaContent = async function () {
  const source=window.annapurnaContent;
  if (typeof location==='undefined'||!['annapurnainterior.in','www.annapurnainterior.in'].includes(location.hostname)) return source;
  try {
    const response=await fetch('/api/suite',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'public_content'}),signal:AbortSignal.timeout(5000)});
    const data=await response.json();
    if(response.ok&&data.success===true)return{projects:[...source.projects,...(Array.isArray(data.projects)?data.projects:[])],reviews:[...source.reviews,...(Array.isArray(data.reviews)?data.reviews:[])]};
  }catch(_){}
  return source;
};
