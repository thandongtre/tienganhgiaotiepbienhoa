import {slugify} from '../_lib.js';
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const MAX={title:120,description:200,keywords:500,hashtags:500,content:50000,image:1000};
const clean=(v,n)=>String(v??'').trim().slice(0,n);
export async function onRequest({request,env}){
  if(!env.DB)return J({error:'Chưa kết nối cơ sở dữ liệu D1. Xem hướng dẫn trong README-DONG.md.'},503);
  const u=new URL(request.url),m=request.method,id=Number(u.searchParams.get('id'));
  if(m==='GET'){
    const all=u.searchParams.get('all')==='1';
    const lim=Math.max(1,Math.min(Number(u.searchParams.get('limit'))||50,100));
    const where=all?'':"WHERE status='published' AND published_at<=datetime('now')";
    const r=await env.DB.prepare(`SELECT id,slug,title,description,keywords,hashtags,content,image,status,published_at FROM posts ${where} ORDER BY published_at DESC LIMIT ?`).bind(lim).all();
    return J(r.results);
  }
  // Public admin by design: no account, password, token, or login.
  if(m==='DELETE'){
    if(!Number.isInteger(id)||id<1)return J({error:'ID bài viết không hợp lệ.'},400);
    await env.DB.prepare('DELETE FROM posts WHERE id=?').bind(id).run();
    return J({ok:true});
  }
  if(m!=='POST'&&m!=='PUT')return J({error:'Method not allowed'},405);
  const b=await request.json().catch(()=>null);
  if(!b||typeof b!=='object'||Array.isArray(b))return J({error:'Dữ liệu gửi lên không hợp lệ.'},400);
  const f={};
  for(const k of Object.keys(MAX))f[k]=clean(b[k],MAX[k]);
  f.status=b.status==='draft'?'draft':'published';
  const miss=['title','description','keywords','hashtags','content'].filter(k=>!f[k]);
  if(miss.length)return J({error:'Vui lòng bổ sung: '+miss.join(', ')},400);
  if(f.image&&!/^https:\/\//i.test(f.image)&&!f.image.startsWith('/'))return J({error:'Ảnh cần dùng đường dẫn HTTPS hoặc đường dẫn nội bộ bắt đầu bằng /.'},400);
  const when=b.published_at?String(b.published_at).replace('T',' ').slice(0,19):null;
  if(m==='POST'){
    let slug=slugify(f.title),suffix=1,base=slug;
    while(await env.DB.prepare('SELECT 1 FROM posts WHERE slug=?').bind(slug).first()){slug=base+'-'+(++suffix)}
    const r=await env.DB.prepare(`INSERT INTO posts(slug,title,description,keywords,hashtags,content,image,status,published_at) VALUES(?,?,?,?,?,?,?,?,COALESCE(?,datetime('now')))`).bind(slug,f.title,f.description,f.keywords,f.hashtags,f.content,f.image,f.status,when).run();
    return J({ok:true,id:r.meta.last_row_id,slug},201);
  }
  if(!Number.isInteger(id)||id<1)return J({error:'ID bài viết không hợp lệ.'},400);
  const r=await env.DB.prepare(`UPDATE posts SET title=?,description=?,keywords=?,hashtags=?,content=?,image=?,status=?,published_at=COALESCE(?,published_at),updated_at=datetime('now') WHERE id=?`).bind(f.title,f.description,f.keywords,f.hashtags,f.content,f.image,f.status,when,id).run();
  if(!r.meta?.changes)return J({error:'Không tìm thấy bài viết cần cập nhật.'},404);
  return J({ok:true});
}
