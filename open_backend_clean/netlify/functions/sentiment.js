// netlify/functions/sentiment.js
const DEFAULTS = ["OPEN"];
const CORS = {"content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": "*", "access-control-allow-methods": "GET, OPTIONS"};

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response('', { headers: CORS });
  const url = new URL(req.url);
  const one = (url.searchParams.get('symbol') || '').trim();
  const many = (url.searchParams.get('symbols') || '').split(',').map(s=>s.trim()).filter(Boolean);
  const list = one ? [one] : (many.length ? many : DEFAULTS);

  async function reddit(sym){
    try {
      const subs = ['stocks','wallstreetbets','pennystocks'];
      const results = await Promise.all(subs.map(async sub => {
        const r = await fetch(`https://www.reddit.com/r/${sub}/search.json?q=${encodeURIComponent(sym)}&restrict_sr=1&sort=new&t=day&limit=10`, {
          headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        if (!r.ok) return [];
        const j = await r.json();
        return (j.data?.children||[]).map(c=>({sub, title:c.data?.title, url:'https://reddit.com'+c.data?.permalink, ups:c.data?.ups||0, created_utc:c.data?.created_utc||0}));
      }));
      return results.flat();
    } catch(e){ return []; }
  }

  async function twitter(sym){
    try {
      const bearer = process.env.TWITTER_BEARER;
      if (!bearer) return {count:0, items:[]};
      const r = await fetch(`https://api.twitter.com/2/tweets/search/recent?query=${encodeURIComponent(sym)}&max_results=10&sort_order=recency`, {
        headers: { 'Authorization': `Bearer ${bearer}` }
      });
      if (!r.ok) return {count:0, items:[]};
      const j = await r.json();
      return {count: j.meta?.result_count||0, items: (j.data||[]).map(t=>({id:t.id, text:t.text}))};
    } catch(e){ return {count:0, items:[]}; }
  }

  const out = {};
  for (const sym of list){
    const ritems = await reddit(sym);
    const t = await twitter(sym);
    out[sym] = { reddit: {count: ritems.length, items: ritems.slice(0,20)}, twitter: t };
  }

  return new Response(JSON.stringify({symbols:list, sentiment: out, ts: Date.now()}), { headers: CORS });
};
