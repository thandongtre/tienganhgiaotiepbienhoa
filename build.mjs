import fs from 'node:fs';import {createHash} from 'node:crypto';import {JSDOM,VirtualConsole} from 'jsdom';
const C=JSON.parse(fs.readFileSync('seo.json')),read=f=>fs.readFileSync(f,'utf8');
const norm=s=>s.replace(/href="\/bai-viet\/?"/g,'href="/tin-bai"').replace(/19\/6 Đường Thầy Trần, KP6, phường Long Bình(, Đồng Nai)?/g,`${C.street}, ${C.city}`).replace(/0903 77 47 45/g,C.phone).replace(/Trung tâm Anh Văn Giao Tiếp Biên Hòa/g,C.name).replace(/(["(\/])assets\/(img\d)/g,'$1$2').replace(/(src|href)="(?!https?:|\/|#|tel:|mailto:|data:)([^"]+\.(css|js|jpg|svg|webmanifest)[^"]*)"/g,'$1="/$2"');
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const clip=(s,n)=>s.length<=n?s:s.slice(0,n-1).replace(/\s+\S*$/,'')+'…';
const tpl=norm(read('template.html'));
const w=new JSDOM(tpl,{runScripts:'outside-only',url:C.site,virtualConsole:new VirtualConsole()}).window,d=w.document;
let seed=1;w.Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;w.scrollTo=()=>{};w.fetch=()=>new Promise(()=>{});
const before=new Map([...d.querySelectorAll('main [id],section[id] [id]')].map(e=>[e.id,e.innerHTML]));
w.eval(read('app1.js')+';window.__c=courseInfo;window.__t=topics');for(const f of ['app2','app3','app4'])w.eval(read(f+'.js'));
const orig={};for(const[id,h]of before){const e=d.getElementById(id);if(e&&e.innerHTML!==h&&!Object.keys(orig).some(p=>d.getElementById(p).contains(e)))orig[id]=h}
const items=JSON.parse(read('app4.js').match(/const items=(\[.*\]);/)[1]);
const sec=id=>id==='home'?[...d.querySelector('main').children].filter(e=>e.tagName!=='SECTION'||!e.id).map(e=>e.outerHTML).join(''):d.getElementById(id)?.outerHTML??'';
const banner=d.querySelector('.promo-banner')?.outerHTML??'';
const pages=[];const add=p=>pages.push(p);
for(const[s,ids,label,title,h1,desc]of C.tabs)add({url:'/'+s,ids:ids.split(' '),label,title,h1,desc:desc??clip(h1+'.'+C.descTail,158),body:ids.split(' ').map(sec).join('')});
const list=(dir,name,body,extra,text,title)=>add({url:`/${dir}-${slug(name)}`,parent:dir,label:name,title,h1:name,desc:clip(`${name}: ${text}`.slice(0,110).replace(/\s+\S*$/,'')+'.'+C.descTail,158),body:`<section><div class="wrap">${body}</div></section>`,...extra});
for(const c of w.__c){const[name,tag,text,,skills,who]=c;list(C.courseDir,name,`<p><b>${esc(tag)}</b></p><p>${esc(text)}</p><h2>Nội dung học</h2><p>${esc(skills)}</p><h2>Phù hợp với</h2><p>${esc(who??'')}</p>${c.slice(6).filter(x=>typeof x==='string').map(x=>`<p>${esc(x)}</p>`).join('')}<p><a href="/lien-he">Đăng ký học thử</a></p>`,{type:'Course'},text,clip(name+' tại Biên Hòa',60))}
for(const[k,v]of Object.entries(w.__t)){const name=v.title??v.name??v.label??k,rows=Array.isArray(v)?v:Object.values(v).find(Array.isArray)??[];
 list(C.topicDir,String(name),`<ul>${rows.map(r=>`<li>${esc((Array.isArray(r)?r:typeof r==='string'?[r]:Object.values(r)).join(' — '))}</li>`).join('')}</ul>`,{},'mẫu câu và từ vựng tiếng Anh theo chủ đề, học miễn phí',clip(`Chủ đề ${name} – tiếng Anh giao tiếp`,60))}
for(const x of items){const n=x.id.replace('lesson-','');list(C.lessonDir,`${x.title} ${n}`,`<p>${esc(x.ipa)} ${esc(x.formula)}</p><p><b>${esc(x.meaning)}</b></p><p>${esc(x.definition)}</p><ul>${(x.examples??[]).map(e=>`<li>${esc(e.en)} — ${esc(e.vi)}</li>`).join('')}</ul>${(x.notes??[]).map(t=>`<p>${esc(t)}</p>`).join('')}<p>${esc(x.transcript)}</p><p><a href="/bach-khoa">Luyện nghe và quiz trong Bách khoa</a></p>`,{type:'Article',h1:x.title,label:x.title},x.meaning||x.definition||x.type,clip(`${x.title}`,36)+` – ${x.level} · bài ${n}`)}
const map={'#home':'/','#why':'/'};for(const p of pages)for(const i of p.ids??[])if(i!=='home')map['#'+i]??=p.url;
const header=[...d.body.children].filter(e=>e.matches('.skip-link,.topline,header')).map(e=>e.outerHTML).join(''),footer=d.querySelector('footer').outerHTML;
const head=d.head.cloneNode(true);head.querySelectorAll('title,link[rel=canonical],meta[name=description],meta[name=keywords],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]').forEach(e=>e.remove());
fs.writeFileSync('boot.js',`(function(){var O=${JSON.stringify(orig)},M=${JSON.stringify(map)},g=document.getElementById.bind(document),S={};
if(location.pathname==='/'&&M[location.hash]&&M[location.hash]!=='/')location.replace(M[location.hash]);
for(var i in O){var e=g(i);if(e)e.innerHTML=O[i]}
document.getElementById=function(i){return g(i)||S[i]||(S[i]=Object.assign(document.createElement('div'),{value:''}))};
document.addEventListener('click',function(ev){var a=ev.target.closest('a[href^="#"]');if(!a)return;var h=a.getAttribute('href');if(M[h]&&!g(h.slice(1))){ev.preventDefault();location.href=M[h]}},true)})();\n`);
const org={'@type':['EducationalOrganization','LocalBusiness'],'@id':C.site+'/#org',name:C.name,url:C.site+'/',telephone:'+84903774745',image:C.site+'/img1.jpg',address:{'@type':'PostalAddress',streetAddress:C.street,addressLocality:C.city,addressCountry:'VN'}};
const state=fs.existsSync('lastmod.json')?JSON.parse(read('lastmod.json')):{},today=new Date().toISOString().slice(0,10),next={};
for(const p of pages){const u=C.site+p.url,isHome=p.url==='/';
 const rel=pages.filter(q=>q!==p&&(p.parent?q.parent===p.parent:!q.parent));const i=pages.filter(q=>q.parent===p.parent).indexOf(p);
 const kids=pages.filter(q=>q.parent&&'/'+q.parent===(p.url==='/khoa-hoc'?'/khoa-hoc':p.url==='/thu-vien'?'/chuyen-muc':p.url==='/bach-khoa'?'/bai-viet':'-'));
 const links=a=>a.map(q=>`<li><a href="${q.url}">${esc(q.label)}</a></li>`).join('');
 const g=[org,{'@type':'WebSite','@id':C.site+'/#web',url:C.site+'/',name:C.name},{'@type':'WebPage',url:u,name:p.title,description:p.desc},{'@type':'BreadcrumbList',itemListElement:[['Trang chủ',C.site+'/'],...(isHome?[]:[[p.label,u]])].map(([name,item],k)=>({'@type':'ListItem',position:k+1,name,item}))}];
 if(p.type==='Course')g.push({'@type':'Course',name:p.h1,description:p.desc,provider:{'@id':org['@id']}});
 if(p.type==='Article')g.push({'@type':'Article',headline:p.h1,description:p.desc,author:{'@id':org['@id']},mainEntityOfPage:u});
 let body=norm(p.body).replace(/<(\/?)h1\b/g,isHome?'<$1h1':'<$1h2');
 if(isHome)body=body.replace(/(<h1[^>]*>)[\s\S]*?<\/h1>/,`$1${p.h1}</h1>`);
 else{if(p.url==='/hoi-dap'){const q=[...new JSDOM(body).window.document.querySelectorAll('details')].map(x=>({'@type':'Question',name:x.querySelector('summary')?.textContent.trim(),acceptedAnswer:{'@type':'Answer',text:x.textContent.replace(x.querySelector('summary')?.textContent,'').trim()}}));if(q.length)g.push({'@type':'FAQPage',mainEntity:q})}
  body=`<div class="wrap" style="padding-top:24px"><nav aria-label="breadcrumb"><a href="/">Trang chủ</a> › ${esc(p.label)}</nav><h1 style="font-size:clamp(1.6rem,5vw,2.4rem);overflow-wrap:anywhere">${esc(p.h1)}</h1></div>`+body}
 const scripts=['boot','app1',...(/id="(grammar-lab|level-lab|article-hub)"/.test(body)?['app2']:[]),...(body.includes('id="fun-zone"')?['app3']:[]),...(body.includes('id="open-encyclopedia"')?['app4']:[])];
 let html=`<!DOCTYPE html><html lang="vi"><head>${norm(head.innerHTML)}<title>${esc(p.title)}</title><meta name="description" content="${esc(p.desc)}"><meta name="keywords" content="${esc(p.label+', '+C.keywords)}"><link rel="canonical" href="${u}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${u}"><meta property="og:image" content="${C.site}/img1.jpg"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':g}).replace(/</g,'\\u003c')}</script></head><body>${norm(header)}${isHome?norm(banner):''}<main id="${isHome?'home':'noi-dung'}" style="overflow-wrap:anywhere;min-width:0">${body}<div class="wrap" style="padding:24px 0"><h2>Khám phá thêm</h2><ul>${links(kids)}${links(p.parent?[...rel.slice(i,i+5),pages.find(q=>q.url==='/'+({'chuyen-muc':'thu-vien','bai-viet':'bach-khoa'}[p.parent]??p.parent))]:rel)}</ul><p>${C.hashtags} #${slug(p.label).replace(/-/g,'')}</p><p>${C.name} · ${C.street}, ${C.city} · <a href="tel:0903774745">${C.phone}</a></p></div></main>${norm(footer)}${scripts.map(s=>`<script defer src="/${s}.js"></script>`).join('')}</body></html>`;
 html=html.replace(/href="(#[\w-]+)"/g,(m,h)=>map[h]&&!html.includes(`id="${h.slice(1)}"`)?`href="${map[h]}"`:m).replace(/href="#home"/g,'href="/"').replace('class="skip-link" href="/"','class="skip-link" href="#noi-dung"');
 p.file=(isHome?'index':p.url.slice(1))+'.html';fs.writeFileSync(p.file,html);p.html=html;
 const h=createHash('sha1').update(html).digest('hex');next[u]=state[u]?.h===h?state[u]:{h,d:today}}
fs.writeFileSync('lastmod.json',JSON.stringify(next));
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.entries(next).map(([u,v])=>`<url><loc>${u}</loc><lastmod>${v.d}</lastmod></url>`).join('')}</urlset>\n`);
fs.writeFileSync('llms.txt',`# ${C.name}\n${C.street}, ${C.city} · ${C.phone}\n\n`+pages.map(p=>`- [${p.title}](${C.site}${p.url}): ${p.desc}`).join('\n')+'\n');
fs.writeFileSync('_redirects','/index.html / 301\n/bai-viet /bach-khoa 301\n/bai-viet/* /bach-khoa 301\n');
const urls=new Set(pages.map(p=>p.url)),dup=k=>pages.length-new Set(pages.map(p=>p[k])).size;let broken=[];
for(const p of pages)for(const[,h]of p.html.matchAll(/(?:href|src)="(\/[^"#?]*)/g))if(!urls.has(h)&&!fs.existsSync('.'+h))broken.push(h);
const bad={dupTitle:dup('title'),dupDesc:dup('desc'),dupUrl:dup('url'),broken:new Set(broken).size,title:pages.filter(p=>p.title.length>60).length,desc:pages.filter(p=>p.desc.length<120||p.desc.length>158).map(p=>p.url).length,h1:pages.filter(p=>(p.html.match(/<h1\b/g)??[]).length!==1).length};
console.log(pages.length,'trang',JSON.stringify(bad),[...new Set(broken)].slice(0,5));if(Object.values(bad).some(Boolean))process.exit(1);
