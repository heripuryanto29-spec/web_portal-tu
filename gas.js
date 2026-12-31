// Vercel serverless proxy to Google Apps Script Web App.
// Set GAS_URL in Vercel Project Settings -> Environment Variables.
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  const gasUrl = process.env.GAS_URL;
  if (!gasUrl) return res.status(500).json({ok:false,error:'Environment variable GAS_URL belum diatur.'});
  try {
    let response;
    if (req.method === 'GET') {
      const url = new URL(gasUrl);
      Object.entries(req.query || {}).forEach(([k,v]) => url.searchParams.set(k,String(v)));
      response = await fetch(url.toString(), {redirect:'follow'});
    } else {
      response = await fetch(gasUrl, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(req.body || {}),
        redirect:'follow'
      });
    }
    const body = await response.text();
    let data;
    try { data = JSON.parse(body); }
    catch { return res.status(502).json({ok:false,error:'Respons Apps Script bukan JSON. Pastikan Web App sudah dideploy dengan akses yang benar.',detail:body.slice(0,300)}); }
    return res.status(200).json(data);
  } catch (e) {
    return res.status(502).json({ok:false,error:'Gagal menghubungi Google Apps Script: '+e.message});
  }
}
