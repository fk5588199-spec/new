const REPO='fk5588199-spec/new';
const BRANCH='main';
const COOKIE='birthday_admin';
const enc=s=>new TextEncoder().encode(s);
function b64(bytes){let bin='';for(const b of bytes)bin+=String.fromCharCode(b);return btoa(bin);}
function fromB64(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
async function sign(value,secret){
 const key=await crypto.subtle.importKey('raw',enc(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return b64(new Uint8Array(await crypto.subtle.sign('HMAC',key,enc(value))));
}
async function authorized(request,env){
 const raw=request.headers.get('Cookie')||'';
 const token=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
 if(!token)return false;
 const [expires,sig]=token.split('.');
 if(!expires||!sig||Number(expires)<Date.now())return false;
 return sig===await sign(expires,env.SESSION_SECRET);
}
function cookie(value,maxAge){return COOKIE+'='+value+'; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age='+maxAge;}
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});}
async function readContent(env){
 const url='https://api.github.com/repos/'+REPO+'/contents/content.json?ref='+BRANCH;
 const r=await fetch(url,{headers:{'Accept':'application/vnd.github+json','Authorization':'Bearer '+env.GITHUB_TOKEN,'X-GitHub-Api-Version':'2022-11-28','User-Agent':'birthday-site-admin'}});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(d.message||'Could not read page content');
 const raw=d.content.replace(/\n/g,'');
 return {content:JSON.parse(new TextDecoder().decode(fromB64(raw))),sha:d.sha};
}
async function writeContent(content,sha,env){
 const body={message:'Update birthday page content',branch:BRANCH,content:b64(enc(JSON.stringify(content,null,2)))};
 if(sha)body.sha=sha;
 const r=await fetch('https://api.github.com/repos/'+REPO+'/contents/content.json',{method:'PUT',headers:{'Accept':'application/vnd.github+json','Authorization':'Bearer '+env.GITHUB_TOKEN,'X-GitHub-Api-Version':'2022-11-28','User-Agent':'birthday-site-admin','content-type':'application/json'},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(d.message||'Could not publish page content');
 return d.content?.sha;
}
export async function onRequestPost({request,env}){
 if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET||!env.GITHUB_TOKEN)return json({error:'Admin is not configured. Add the three Cloudflare secrets first.'},503);
 let body;try{body=await request.json();}catch{return json({error:'Invalid request.'},400);}
 if(body.action==='login'){
  if(typeof body.password!=='string'||body.password!==env.ADMIN_PASSWORD)return json({error:'Incorrect password.'},401);
  const expires=String(Date.now()+12*60*60*1000);
  const sig=await sign(expires,env.SESSION_SECRET);
  return json({ok:true},200,{'set-cookie':cookie(expires+'.'+sig,43200)});
 }
 if(body.action==='logout')return json({ok:true},200,{'set-cookie':cookie('deleted',0)});
 if(!(await authorized(request,env)))return json({error:'Please sign in again.'},401);
 try{
  const current=await readContent(env);
  if(body.action==='save'){
   if(!body.content||typeof body.content!=='object'||Array.isArray(body.content))return json({error:'Invalid content.'},400);
   const allowed=['headline','date','introTitle','introBody','memoryTitle','memoryBody','galleryTitle','galleryBody','detailsTitle','detailsBody','quizTitle','cakeTitle','letterTitle','letterBody','signature','finalTitle','finalBody','footer'];
   const safe={...current.content,images:Array.isArray(current.content.images)?current.content.images:[]};
   if(Array.isArray(body.content.images))safe.images=body.content.images.filter(path=>typeof path==='string'&&/^\\/images\\/[A-Za-z0-9._-]+$/.test(path));
   for(const key of allowed)if(typeof body.content[key]==='string')safe[key]=body.content[key].slice(0,5000);
   const sha=await writeContent(safe,current.sha,env);
   return json({ok:true,content:safe,sha});
  }
  if(body.action==='upload'){
   if(typeof body.data!=='string'||body.data.length>10*1024*1024)return json({error:'Image is too large.'},400);
   const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[body.type];
   if(!ext)return json({error:'Use JPG, PNG, WEBP or GIF images.'},400);
   const path='images/'+Date.now()+'-'+crypto.randomUUID().slice(0,8)+'.'+ext;
   const put=await fetch('https://api.github.com/repos/'+REPO+'/contents/'+path,{method:'PUT',headers:{'Accept':'application/vnd.github+json','Authorization':'Bearer '+env.GITHUB_TOKEN,'X-GitHub-Api-Version':'2022-11-28','User-Agent':'birthday-site-admin','content-type':'application/json'},body:JSON.stringify({message:'Upload birthday photo',branch:BRANCH,content:body.data})});
   const uploaded=await put.json().catch(()=>({}));
   if(!put.ok)throw new Error(uploaded.message||'Photo upload failed');
   current.content.images=[...(current.content.images||[]),'/'+path];
   const sha=await writeContent(current.content,current.sha,env);
   return json({ok:true,content:current.content,sha});
  }
  return json({error:'Unknown action.'},400);
 }catch(error){return json({error:error.message||'Unable to publish changes.'},500);}
}
