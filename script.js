(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const defaults = {
    images:[]
  };
  async function loadContent(){
    try{
      const r=await fetch('/content.json',{cache:'no-store'});
      if(!r.ok) throw new Error('content unavailable');
      const c=await r.json();
      Object.entries(c).forEach(([key,value])=>{
        if(key==='images') return;
        const el=$('[data-edit="'+key+'"]');
        if(el && typeof value==='string') el.textContent=value;
      });
      renderGallery(Array.isArray(c.images)?c.images:[]);
    }catch(e){ renderGallery([]); }
  }
  function renderGallery(images){
    const grid=$('#grid'); if(!grid)return;
    grid.replaceChildren();
    images.forEach((src,i)=>{
      const im=document.createElement('img');
      im.src=src; im.alt='Birthday memory '+(i+1); im.loading='lazy'; im.addEventListener('load',()=>im.classList.add('in'));
      im.addEventListener('click',()=>{ $('#lbimg').src=src; $('#lb').classList.add('show'); });
      im.onerror=()=>im.remove(); grid.appendChild(im);
    });
  }
  loadContent();
  const gate=$('#gate'),pad=$('#pad'),msg=$('#msg'),dots=$$('#dots i');
  let entry='';
  ['1','2','3','4','5','6','7','8','9','CLEAR','0','⌫'].forEach(k=>{
    const b=document.createElement('button');b.textContent=k;
    if(k==='CLEAR'||k==='⌫')b.className='sm';
    b.addEventListener('click',()=>press(k));pad.appendChild(b);
  });
  function renderDots(){dots.forEach((d,i)=>d.classList.toggle('on',i<entry.length));}
  function press(k){
    if(k==='CLEAR')entry='';else if(k==='⌫')entry=entry.slice(0,-1);else if(entry.length<4)entry+=k;
    renderDots();msg.textContent='';
    if(entry.length===4){
      gate.classList.add('open');document.body.classList.remove('locked');window.scrollTo(0,0);
    }
  }
  document.addEventListener('keydown',e=>{
    if(gate.classList.contains('open'))return;
    if(/^\d$/.test(e.key))press(e.key);else if(e.key==='Backspace')press('⌫');
  });
  $('#lb').addEventListener('click',()=>$('#lb').classList.remove('show'));
  $('#quiz').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    $$('#quiz button').forEach(x=>x.classList.remove('ok','no'));
    b.classList.add(b.dataset.r);
    $('#qres').textContent=b.dataset.r==='ok'?'Exactly. All of them. ✧':'Close — but try another.';
  });
  const blow=$('#blow'),fill=$('#barfill'),flame=$('#flame'),wish=$('#wish');
  let timer=null,progress=0,done=false;
  function start(e){if(e)e.preventDefault();if(done)return;clearInterval(timer);timer=setInterval(()=>{
    progress+=2.5;fill.style.width=progress+'%';
    if(progress>=100){clearInterval(timer);done=true;flame.style.opacity=0;wish.textContent='Make a wish. ✧';blow.textContent='✧ Wish made';}
  },100);}
  function stop(){clearInterval(timer);if(!done){progress=0;fill.style.width='0';}}
  blow.addEventListener('pointerdown',start);
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>blow.addEventListener(ev,stop));
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in');}),{threshold:.15});
  $$('.reveal').forEach(el=>observer.observe(el));
})();