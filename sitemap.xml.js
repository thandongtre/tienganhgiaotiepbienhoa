import {SITE} from './_lib.js';
export async function onRequestGet({env}){
  const rows=env.DB?(await env.DB.prepare("SELECT slug,COALESCE(updated_at,published_at) d FROM posts WHERE status='published' AND published_at<=datetime('now') ORDER BY published_at DESC LIMIT 5000").all()).results:[];
  const u=(p,d)=>`<url><loc>${SITE}${p}</loc>${d?`<lastmod>${d.slice(0,10)}</lastmod>`:''}</url>`;
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u('/','2026-12-15')}${u('/bai-viet/',rows[0]?.d)}${rows.map(r=>u('/bai-viet/'+r.slug,r.d)).join('')}</urlset>`,{headers:{'content-type':'application/xml;charset=utf-8','cache-control':'public,max-age=3600'}});
}
