
  (()=>{
    const root=document.getElementById('mp-invitation');const q=s=>root.querySelector(s);let ctx=null,timer=null,playing=false,opening=false;
    const melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,659.25,783.99,1046.5,783.99,587.33,659.25,523.25,0];
    function phrase(){if(!ctx||!playing)return;const now=ctx.currentTime;melody.forEach((f,i)=>{if(!f)return;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=f;gain.gain.setValueAtTime(0,now+i*.65);gain.gain.linearRampToValueAtTime(.055,now+i*.65+.025);gain.gain.exponentialRampToValueAtTime(.0001,now+i*.65+1.6);osc.connect(gain);gain.connect(ctx.destination);osc.start(now+i*.65);osc.stop(now+i*.65+1.65)});timer=setTimeout(phrase,melody.length*650)}
    function soundLabel(){q('#mp-music').textContent=playing?'♫ Silenciar música':'♫ Activar música';q('#mp-music').setAttribute('aria-pressed',String(playing))}
    async function startMusic(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=ctx||new AC();await ctx.resume();playing=true;phrase();soundLabel()}catch(e){playing=false;soundLabel()}}
    function stopMusic(){playing=false;clearTimeout(timer);if(ctx)ctx.suspend().catch(()=>{});soundLabel()}
    q('#mp-open').addEventListener('click',()=>{if(opening)return;opening=true;q('#mp-open').disabled=true;if(q('#mp-audio-choice').checked)startMusic();q('#mp-envelope').classList.add('mp-opening');setTimeout(()=>{q('#mp-cover').hidden=true;q('#mp-content').hidden=false;q('#mp-content').classList.add('mp-reveal');opening=false;q('#mp-open').disabled=false},1100)});
    q('#mp-envelope').addEventListener('click',()=>q('#mp-open').click());
    q('#mp-music').addEventListener('click',()=>playing?stopMusic():startMusic());
    q('#mp-close').addEventListener('click',()=>{stopMusic();q('#mp-content').hidden=true;q('#mp-cover').hidden=false;q('#mp-envelope').classList.remove('mp-opening')});
    function countdown(){let left=Math.max(0,Math.floor((new Date((window.MP_CONFIG&&MP_CONFIG.evento.fechaISO)||'2026-12-27T15:00:00-05:00').getTime()-Date.now())/1000));const days=Math.floor(left/86400);left%=86400;const hours=Math.floor(left/3600);left%=3600;const minutes=Math.floor(left/60),seconds=left%60;[['days',days],['hours',hours],['minutes',minutes],['seconds',seconds]].forEach(([k,v])=>q('#mp-'+k).textContent=String(v).padStart(2,'0'))}countdown();setInterval(countdown,1000);
    q('#mp-hearts').addEventListener('click',event=>{const b=event.target.closest('button[data-wish]');if(!b)return;b.textContent='♥';b.setAttribute('aria-pressed','true');q('#mp-wish-text').textContent=b.dataset.wish});
    q('#mp-calendar').addEventListener('click',()=>{const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Maria Paz//Baby Shower//ES','BEGIN:VEVENT','UID:maria-paz-babyshower-20261206','SEQUENCE:2','DTSTAMP:20261208T000000Z','DTSTART:20261227T200000Z','SUMMARY:Baby shower de María Paz','LOCATION:Caseta Comunal Laureles 2\\, Cuba\\, Pereira\\, Risaralda','DESCRIPTION:Con Stefania y Juan Pablo. Ubicación: https://maps.app.goo.gl/Ww6pqRrfJarovf1c9','END:VEVENT','END:VCALENDAR'].join('\r\n');const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='baby-shower-maria-paz.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)});
  })();
  
// ===== Confirmación de asistencia (RSVP) =====
(()=>{
  const cfg=window.MP_CONFIG||{};const $=id=>document.getElementById(id);
  if(!cfg.rsvpUrl&&!cfg.whatsappAnfitrion){$('mp-rsvp-section').hidden=true;document.querySelectorAll('a[href="#mp-rsvp-section"]').forEach(l=>l.hidden=true);return}
  // Botón flotante: visible mientras se recorre la invitación, oculto al llegar al formulario o al confirmar
  const flotante=$('mp-rsvp-float');let confirmado=false,enFormulario=false;
  const syncFlotante=()=>flotante.classList.toggle('mp-float-on',!confirmado&&!enFormulario&&!$('mp-content').hidden&&window.scrollY>250);
  if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{enFormulario=e.isIntersecting;syncFlotante()}).observe($('mp-rsvp-section'));
  window.addEventListener('scroll',syncFlotante,{passive:true});
  const form=$('mp-rsvp'),status=$('mp-r-status'),send=$('mp-r-send');
  const waLink=d=>'https://wa.me/'+cfg.whatsappAnfitrion+'?text='+encodeURIComponent(`Hola, soy ${d.nombre}. Confirmo mi asistencia al baby shower de María Paz: vamos ${d.personas} persona${d.personas>1?'s':''}.`);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const d={nombre:form.nombre.value.trim(),personas:Math.min(10,Math.max(1,parseInt(form.personas.value,10)||1))};
    if(!d.nombre){status.textContent='Escribe tu nombre, por favor.';form.nombre.focus();return}
    if(!cfg.rsvpUrl){location.href=waLink(d);return}
    send.disabled=true;status.textContent='Enviando…';let ok=false;const body=JSON.stringify(d);
    try{const r=await fetch(cfg.rsvpUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body});ok=r.ok}
    catch(err){try{await fetch(cfg.rsvpUrl,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body});ok=true}catch(e2){}}
    send.disabled=false;
    if(ok){status.textContent=`¡Gracias, ${d.nombre}! Quedó guardada tu confirmación. Te esperamos 💕`;form.reset();confirmado=true;syncFlotante()}
    else if(cfg.whatsappAnfitrion){status.textContent='No pudimos guardarla aquí. ';const a=document.createElement('a');a.href=waLink(d);a.className='mp-r-wa';a.textContent='Confirma por WhatsApp';status.append(a)}
    else status.textContent='No pudimos guardar tu confirmación. Intenta de nuevo en un momento.';
  });
})();
if(window.lucide)lucide.createIcons();
