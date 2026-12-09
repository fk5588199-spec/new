(() => {
 const fields={
  headline:'Main birthday heading',date:'Date shown under heading',introTitle:'Chapter 1 heading',introBody:'Chapter 1 text',
  memoryTitle:'Chapter 2 heading',memoryBody:'Chapter 2 text',galleryTitle:'Gallery heading',galleryBody:'Gallery description',
  detailsTitle:'Memory details heading',detailsBody:'Memory details text',quizTitle:'Quiz question',cakeTitle:'Birthday cake heading',
  letterTitle:'Letter heading',letterBody:'Letter message',signature:'Signature',finalTitle:'Final heading',finalBody:'Final message',footer:'Footer'
 };
 const $=s=>document.querySelector(s);let content={};
 async function request(body){
  const r=await fetch('/api/admin',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(body)});
  const data=await r.json().catch(()=>({error:'Unexpected server response'}));
  if(!r.ok)throw new Error(data.error||'Request failed');return data;
 }
 function status(id,msg){$(id).textContent=msg;}
 function showEditor(){ $('#login').classList.add('hidden');$('#editor').classList.remove('hidden');}
 function renderFields(){
  $('#fields').replaceChildren();
  Object.entries(fields).forEach(([key,label])=>{
   const wrap=document.createElement('label');wrap.className='field';
   const span=document.createElement('span');span.textContent=label;
   const input=document.createElement('textarea');input.dataset.key=key;input.value=content[key]||'';
   wrap.append(span,input);$('#fields').append(wrap);
  });
 }
 function renderPhotos(){
  const root=$('#photos');root.replaceChildren();
  (content.images||[]).forEach((src,i)=>{
   const card=document.createElement('div');card.className='photo';
   const img=document.createElement('img');img.src=src;img.alt='Uploaded photo '+(i+1);
   const name=document.createElement('p');name.textContent='Photo '+(i+1);
   const del=document.createElement('button');del.className='secondary';del.textContent='Remove from gallery';
   del.addEventListener('click',async()=>{content.images=content.images.filter((_,n)=>n!==i);await saveContent('Photo removed from gallery.');});
   card.append(img,name,del);root.append(card);
  });
 }
 async function load(){
  const r=await fetch('/content.json',{cache:'no-store'});if(!r.ok)throw new Error('Could not load content.json');
  content=await r.json();renderFields();renderPhotos();showEditor();
 }
 async function saveContent(doneText){
  try{
   const data=await request({action:'save',content});
   content=data.content;renderPhotos();status('#saveStatus',doneText||'Published successfully. Refresh the public page to see your changes.');
  }catch(e){status('#saveStatus',e.message);}
 }
 $('#loginBtn').addEventListener('click',async()=>{
  try{await request({action:'login',password:$('#password').value});await load();}
  catch(e){status('#loginStatus',e.message);}
 });
 $('#password').addEventListener('keydown',e=>{if(e.key==='Enter')$('#loginBtn').click();});
 $('#publish').addEventListener('click',()=>{
  Object.keys(fields).forEach(key=>{content[key]=$('[data-key="'+key+'"]').value;});
  saveContent();
 });
 $('#upload').addEventListener('click',async()=>{
  const files=[...$('#photoFiles').files];if(!files.length){status('#photoStatus','Choose at least one image first.');return;}
  try{
   for(let i=0;i<files.length;i++){
    const file=files[i];if(file.size>7*1024*1024)throw new Error(file.name+' is larger than 7 MB. Please resize it first.');
    const base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);});
    await request({action:'upload',name:file.name,type:file.type,data:base64});
    status('#photoStatus','Uploaded '+(i+1)+' of '+files.length+'…');
   }
   await load();status('#photoStatus','All selected photos are published.');$('#photoFiles').value='';
  }catch(e){status('#photoStatus',e.message);}
 });
 $('#logout').addEventListener('click',async()=>{try{await request({action:'logout'});}finally{location.reload();}});
})();