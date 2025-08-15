# OPEN Realtime Backend — Clean Deploy

**Deploy steps (must follow exactly):**
1) Go to Netlify → **Add new site → Deploy manually**.
2) Drag the **folder** named `open_backend_clean/` (not the ZIP, not the inner files) into Netlify.
   - The folder **root** must contain `netlify.toml` and a `netlify/functions/` directory.
3) After Netlify shows "Site is live", verify endpoints:
   - https://opendoorstock.netlify.app/.netlify/functions/hello
   - https://opendoorstock.netlify.app/.netlify/functions/quotes?symbols=OPEN,LX,LCID,META,2222.SR
   - https://opendoorstock.netlify.app/.netlify/functions/news?symbols=OPEN,LCID
   - https://opendoorstock.netlify.app/.netlify/functions/sentiment?symbol=OPEN

**Optional environment variables (Site configuration → Environment variables):**
- FINNHUB_KEY
- ALPHA_VANTAGE_KEY
- NEWSAPI_KEY
- TWITTER_BEARER

Redeploy after adding keys.
