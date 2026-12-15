import {esc,html,page,dateVi,tagList,SITE} from '../_lib.js';
export async function onRequestGet({env,request}){
  const pg=Math.max(1,Number(new URL(request.url).searchParams.get('trang'))||1),N=12;
  let rows=[],total=0;
  if(env.DB){const w="WHERE status='published' AND published_at<=datetime('now')";
    total=(await env.DB.prepare(`SELECT COUNT(*) c FROM posts ${w}`).first()).c;
    rows=(await env.DB.prepare(`SELECT slug,title,description,hashtags,published_at FROM posts ${w} ORDER BY published_at DESC LIMIT ? OFFSET ?`).bind(N,(pg-1)*N).all()).results}
  const pages=Math.max(1,Math.ceil(total/N));
  const body=`<h1>Bài viết học tiếng Anh giao tiếp</h1><p>Mẹo học, mẫu câu và cách luyện nói tiếng Anh thực tế, cập nhật hằng ngày. Đọc miễn phí, không cần đăng nhập.</p>${rows.map(r=>`<article class="card"><h2><a href="/bai-viet/${esc(r.slug)}">${esc(r.title)}</a></h2><div class="meta">${dateVi(r.published_at)}</div><p>${esc(r.description)}</p><div class="tags">${tagList(r.hashtags).slice(0,5).map(t=>`<span>${esc(t)}</span>`).join('')}</div></article>`).join('')||'<p>Chưa có bài viết nào.</p>'}<p>${pg>1?`<a href="/bai-viet/?trang=${pg-1}">← Bài mới hơn</a> `:''}${pg<pages?`<a href="/bai-viet/?trang=${pg+1}">Bài cũ hơn →</a>`:''}</p>`;
  return html(page({title:`Bài viết học tiếng Anh giao tiếp${pg>1?' – Trang '+pg:''} | Tiếng Anh Giao Tiếp Biên Hòa`,desc:'Bài viết mới mỗi ngày về mẫu câu, phát âm, từ vựng và cách luyện nói tiếng Anh giao tiếp. Học miễn phí, không cần đăng nhập.',path:'/bai-viet/'+(pg>1?'?trang='+pg:''),body,ld:[{'@context':'https://schema.org','@type':'CollectionPage',name:'Bài viết học tiếng Anh giao tiếp',url:SITE+'/bai-viet/',inLanguage:'vi-VN'}]}));
}
