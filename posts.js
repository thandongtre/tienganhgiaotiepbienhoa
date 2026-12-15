import {slugify} from '../_lib.js';
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store'}});
// Mặc định KHÔNG cần đăng nhập. Chỉ khi bạn tự đặt ADMIN_KEY thì mới khóa bằng link riêng.
const authed=(r,e)=>!e.ADMIN_KEY||r.headers.get('authorization')==='Bearer '+e.ADMIN_KEY;
export async function onRequest({request,env}){
  if(!env.DB)return J({error:'Chưa kết nối cơ sở dữ liệu D1 (xem README-DONG.md)'},503);
  const u=new URL(request.url),m=request.method,id=Number(u.searchParams.get('id'));
  if(m==='GET'){
    const all=u.searchParams.get('all')&&authed(request,env);
    if(u.searchParams.get('all')&&!all)return J({error:'Trang quản trị đang khóa bằng link riêng'},401);
    const lim=Math.min(Number(u.searchParams.get('limit'))||50,100);
    const r=await env.DB.prepare(`SELECT id,slug,title,description,keywords,hashtags,content,image,status,published_at FROM posts ${all?'':"WHERE status='published' AND published_at<=datetime('now')"} ORDER BY published_at DESC LIMIT ?`).bind(lim).all();
    return J(r.results);
  }
  if(!authed(request,env))return J({error:'Trang quản trị đang khóa bằng link riêng'},401);
  if(m==='DELETE'){await env.DB.prepare('DELETE FROM posts WHERE id=?').bind(id).run();return J({ok:true})}
  if(m!=='POST'&&m!=='PUT')return J({error:'Method not allowed'},405);
  const b=await request.json().catch(()=>({}));
  const f={title:(b.title||'').trim(),description:(b.description||'').trim(),keywords:(b.keywords||'').trim(),hashtags:(b.hashtags||'').trim(),content:(b.content||'').trim(),image:(b.image||'').trim(),status:b.status==='draft'?'draft':'published'};
  const miss=['title','description','keywords','hashtags','content'].filter(k=>!f[k]);
  if(miss.length)return J({error:'Thiếu: '+miss.join(', ')},400);
  const when=b.published_at?b.published_at.replace('T',' ').slice(0,19):null;
  if(m==='POST'){
    let slug=slugify(f.title);if(await env.DB.prepare('SELECT 1 FROM posts WHERE slug=?').bind(slug).first())slug+='-'+Date.now().toString(36);
    const r=await env.DB.prepare(`INSERT INTO posts(slug,title,description,keywords,hashtags,content,image,status,published_at) VALUES(?,?,?,?,?,?,?,?,COALESCE(?,datetime('now')))`).bind(slug,f.title,f.description,f.keywords,f.hashtags,f.content,f.image,f.status,when).run();
    return J({ok:true,id:r.meta.last_row_id,slug},201);
  }
  await env.DB.prepare(`UPDATE posts SET title=?,description=?,keywords=?,hashtags=?,content=?,image=?,status=?,published_at=COALESCE(?,published_at),updated_at=datetime('now') WHERE id=?`).bind(f.title,f.description,f.keywords,f.hashtags,f.content,f.image,f.status,when,id).run();
  return J({ok:true});
}
