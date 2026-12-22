"use strict";
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const cfg = window.RELEASE_CONFIG;
  const flags = cfg.featureFlags;
  const route = window.RESCUE_ROUTE || "hub";
  const nameFor = key => ({vocal:"Vocal Rescue", stream:"Stream Rescue", bundle:"Rescue Bundle"})[key];
  const priceKey = key => ({vocal:"vocalRescue",stream:"streamRescue",bundle:"rescueBundle"})[key];
  const money = value => "$"+Number(value).toLocaleString("en-US");
  const platform = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent;
  let selectedOS = /win/i.test(platform) ? "windows" : "mac";
  const format = os => os === "mac" ? "macOS (AU / VST3)" : "Windows (VST3)";
  const safeURL = raw => {
    if (typeof raw !== "string" || !raw.trim()) return "";
    try {
      const u = new URL(raw, location.origin);
      if (u.protocol === "https:" || (u.origin === location.origin && raw.startsWith("/"))) return u.href;
    } catch (_) {}
    return "";
  };
  const installerFor = (product,os) => safeURL(cfg.installers[product+(os==="mac"?"MacUrl":"WinUrl")]);
  const checkoutFor = product => safeURL(cfg.checkout[product+"Url"]);
  let activeProduct = route==="stream"?"stream":"vocal";
  const stems = [...cfg.stems.vocal,...cfg.stems.stream].map(stem=>stem.id);
  let selected=cfg.stems[activeProduct][0].id, rescued=false, ctx=null, buffers=null, loading=false, running=false;
  const dialog=$("#download-center");
  let notification={product:activeProduct,os:selectedOS,action:"trial"};
  $$("[data-route-link]").forEach(el=>{
    el.href=window.RESCUE_ROUTE_LINK(el.dataset.routeLink)+(el.dataset.linkHash||"");
  });
  $("#hero-kicker").textContent = route==="hub" ? "RESCUE DSP / THE RESCUE SERIES" : "RESCUE DSP / "+nameFor(route).toUpperCase();
  $$("[data-price]").forEach(el=>el.textContent=money(cfg.pricing[el.dataset.price]));
  const savings=cfg.pricing.vocalRescue+cfg.pricing.streamRescue-cfg.pricing.rescueBundle;
  $("#bundle-savings").textContent=savings>0?"Save "+money(savings)+" versus buying separately.":"Both perpetual licenses.";
  function refreshCTA(){
    $("#action-product").textContent=nameFor(activeProduct).toUpperCase();
    $$("[data-os]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.os===selectedOS)));
    $$("[data-action]").forEach(el=>{
      const product=el.dataset.product||activeProduct;
      const action=el.dataset.action;
      el.textContent=action==="trial"?"Start 14-Day Free Trial — "+format(selectedOS):product==="bundle"?"Rescue Bundle (Both Plugins) — "+money(cfg.pricing.rescueBundle):"Buy Perpetual License — "+money(cfg.pricing[priceKey(product)]);
      el.setAttribute("aria-label",el.textContent+" — "+nameFor(product));
    });
  }
  function showProduct(product){
    if(route!=="hub" && product!==route)return;
    activeProduct=product;
    $$("[data-insert]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.insert===product)));
    $$("[data-panel]").forEach(el=>el.hidden=el.dataset.panel!==product);
    refreshCTA();
  }
  function openNotification(product,action){
    notification={product,os:selectedOS,action};
    $("#dialog-product").textContent=nameFor(product).toUpperCase()+" / "+(action==="trial"?format(selectedOS):"PERPETUAL LICENSE");
    $("#download-title").textContent=action==="trial"?"Launch notification.":"License launch notification.";
    $("#dialog-copy").textContent=action==="trial"?"Enter your email to get the macOS AU/VST3 & Windows VST3 installers the moment v1.0 drops.":"Get a notification when "+nameFor(product)+" is available to purchase.";
    $(".dialog-upsell").hidden=!(route==="stream" && action==="buy");
    $("#notify-status").textContent=cfg.notification.endpoint?"":"A prepared email opens in your mail app.";
    $("#notify-submit").textContent=cfg.notification.endpoint?"Get launch notification":"Continue to email";
    if(!dialog.open)dialog.showModal();
    $("#notify-email").focus();
    if(running)pause();
  }
  $$("[data-os]").forEach(el=>el.addEventListener("click",()=>{
    selectedOS=el.dataset.os;refreshCTA();
  }));
  $$("[data-action]").forEach(el=>el.addEventListener("click",()=>{
    const product=el.dataset.product||activeProduct,action=el.dataset.action;
    if(route!=="hub" && product!==route)return;
    const url=action==="trial"?installerFor(product,selectedOS):checkoutFor(product);
    if(url)location.assign(url);else openNotification(product,action);
  }));
  $(".close-dialog").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
  $("#notify-form").addEventListener("submit",async event=>{
    event.preventDefault();
    const email=$("#notify-email").value.trim(), status=$("#notify-status"), submit=$("#notify-submit");
    const endpoint=safeURL(cfg.notification.endpoint);
    if(endpoint && new URL(endpoint).origin===location.origin){
      submit.disabled=true;
      try{
        const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,...notification})});
        if(!response.ok)throw Error("Unable to subscribe");
        status.textContent="You’re on the list. We’ll notify you at launch.";
      }catch(_){status.textContent="Unable to subscribe. Please try again.";}
      finally{submit.disabled=false;}
    }else{
      const subject="Rescue DSP launch notification — "+nameFor(notification.product);
      const body="Please notify me when "+nameFor(notification.product)+" "+(notification.action==="trial"?"installers":"licenses")+" are available.\nEmail: "+email+"\nPlatform: "+format(notification.os);
      location.href="mailto:"+cfg.notification.email+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
      status.textContent="Send the prepared email to finish your signup.";
    }
  });
  if(flags.hasVerifiedBenchmarks){
    for(const product of ["vocal","stream"]){
      const latency=cfg.benchmarks[product+"LatencySamples"],cpu=cfg.benchmarks[product+"CpuPercent"];
      if(!Number.isFinite(latency)||latency<0||!Number.isFinite(cpu)||cpu<0)continue;
      const rows=$("#"+product+"-detail .technical-rows");
      for(const [label,value] of [["Latency",Math.round(latency)+" samples"],["CPU",cpu.toFixed(1)+" %"]]){
        const div=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");
        dt.textContent=label;dd.textContent=value;dd.className="numeric";div.append(dt,dd);rows.append(div);
      }
      if(product==="vocal"){
        const row=$$(".chain-metrics")[1];row.hidden=false;
        const values=row.querySelectorAll("output");values[0].textContent=Math.round(latency)+" samples";values[1].textContent=cpu.toFixed(1)+" %";
      }
    }
  }
  const videoURL=safeURL(cfg.assets.walkthroughVideo);
  if(flags.hasWalkthroughVideo && videoURL){const v=$("#builder-video");v.src=videoURL;$("#video-bay").hidden=false;v.addEventListener("error",()=>$("#video-bay").hidden=true);}
  const portrait=safeURL(cfg.assets.studioPortrait);
  if(portrait){const image=$("#builder-portrait img");image.src=portrait;$("#builder-portrait").hidden=false;image.addEventListener("error",()=>$("#builder-portrait").hidden=true);}
  const signature=safeURL(cfg.assets.signature);
  if(signature)$(".signature img").src=signature;
  showProduct(activeProduct);
  let sources=[], aGain,bGain,mix, wave, left, right, kLeft,kRight;
  let offset=0, startedAt=0, duration=0, generation=0, activeFetch=null, shortHistory=[];
  let synthetic=!flags.hasRealAudioStems, reduction=null, syntheticRate=0;
  const scope=$("#scope"), canvas=scope.getContext("2d");
  const toggle=$("#ab-toggle"), seek=$("#seek"), play=$("#play");
  let waveData, leftData, rightData, kLData,kRData;
  $("#raw-label").classList.add("selected");
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const db=v=>20*Math.log10(Math.max(v,1e-8));
  const power=a=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*a[i];return s/a.length;};
  const peak=a=>{let p=0;for(let i=0;i<a.length;i++)p=Math.max(p,Math.abs(a[i]));return p;};
  function makeAnalyser(size){const a=ctx.createAnalyser();a.fftSize=size;a.smoothingTimeConstant=0;return a;}
  function setupAudio(){
    if(ctx) return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)throw Error("Web Audio unavailable");
    ctx=new AC();
    aGain=ctx.createGain();bGain=ctx.createGain();mix=ctx.createGain();
    aGain.gain.value=rescued?0:1;bGain.gain.value=rescued?1:0;
    aGain.connect(mix);bGain.connect(mix);mix.connect(ctx.destination);
    wave=makeAnalyser(2048);mix.connect(wave);
    const split=ctx.createChannelSplitter(2);mix.connect(split);
    left=makeAnalyser(2048);right=makeAnalyser(2048);
    split.connect(left,0);split.connect(right,1);
    // K-weighting approximation used for browser-only momentary/short-term estimate.
    function kMeter(ch){
      const shelf=ctx.createBiquadFilter();shelf.type="highshelf";shelf.frequency.value=1681.974;shelf.gain.value=4;
      const hp=ctx.createBiquadFilter();hp.type="highpass";hp.frequency.value=38.135;hp.Q.value=.5;
      const meter=makeAnalyser(8192);split.connect(shelf,ch);shelf.connect(hp);hp.connect(meter);return meter;
    }
    kLeft=kMeter(0);kRight=kMeter(1);
    waveData=new Float32Array(wave.fftSize);leftData=new Float32Array(left.fftSize);rightData=new Float32Array(right.fftSize);
    kLData=new Float32Array(kLeft.fftSize);kRData=new Float32Array(kRight.fftSize);
  }
  function setSourceStatus(label,kind=""){
    const el=$("#source-state");el.className="source-state"+(kind?" "+kind:"");el.querySelector("span").textContent=label;
  }
  function setPlaying(value){
    running=value;$("#play-icon").textContent=value?"Ⅱ":"▶";$("#play-label").textContent=value?"PAUSE":"PLAY";
    play.setAttribute("aria-label",value?"Pause comparison":"Play comparison");
  }
  function getTime(){
    if(!duration)return 0;
    return running ? (offset+Math.max(0,ctx.currentTime-startedAt))%duration : offset;
  }
  function pause(){
    if(running)offset=getTime();
    setPlaying(false);
    sources.forEach(s=>{try{s.stop();s.disconnect();}catch(_){}});
    sources=[];
    shortHistory=[];
    clearReadouts();
  }
  function start(){
    if(!buffers||!duration)return;
    pause();
    const now=ctx.currentTime+.025;
    const gainA=rescued?0:1;
    aGain.gain.cancelScheduledValues(ctx.currentTime);bGain.gain.cancelScheduledValues(ctx.currentTime);
    aGain.gain.setValueAtTime(gainA,ctx.currentTime);bGain.gain.setValueAtTime(1-gainA,ctx.currentTime);
    sources=buffers.map((buffer,i)=>{
      const source=ctx.createBufferSource();
      source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=duration;
      source.connect(i===0?aGain:bGain);source.start(now,offset%duration);return source;
    });
    startedAt=now;setPlaying(true);seek.disabled=false;
  }
  function selectAB(next){
    rescued=next;toggle.setAttribute("aria-checked",String(next));
    $("#monitor-channel").textContent=next?(synthetic?"B / PROCESSED":"B / RESCUED"):"A / BYPASS";
    $("#raw-label").classList.toggle("selected",!next);$("#rescued-label").classList.toggle("selected",next);
    shortHistory=[];$("#lufs").textContent="—";
    if(ctx){
      const t=ctx.currentTime;
      // Both sources run off the same audio-clock; only output gains are switched.
      for(const [param,target] of [[aGain.gain,next?0:1],[bGain.gain,next?1:0]]){
        if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
        else {const old=param.value;param.cancelScheduledValues(t);param.setValueAtTime(old,t);}
        param.linearRampToValueAtTime(target,t+.012);
      }
    }
  }
  toggle.addEventListener("click",()=>selectAB(!rescued));
  // A deterministic, non-musical proof-of-interface signal. Not a plugin render.
  function synthPair(stem){
    const sr=ctx.sampleRate, seconds=12, n=Math.floor(sr*seconds);
    const raw=ctx.createBuffer(2,n,sr), processed=ctx.createBuffer(2,n,sr);
    let seed=0x5a14f731, env=0, gain=1;
    const gainTrace=new Float32Array(n);
    const idx=stems.indexOf(stem);
    const isVocal=idx<3;
    const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296*2-1;};
    const tau=2*Math.PI, attack=Math.exp(-1/(.012*sr)), release=Math.exp(-1/(.22*sr));
    const gAttack=Math.exp(-1/(.008*sr)),gRelease=Math.exp(-1/(.16*sr));
    const L=raw.getChannelData(0),R=raw.getChannelData(1),PL=processed.getChannelData(0),PR=processed.getChannelData(1);
    for(let i=0;i<n;i++){
      const t=i/sr, beat=t%.5, block=Math.floor(t/2);
      const gate=Math.min(1,(t%1.6)/.09)*Math.min(1,(1.6-t%1.6)/.16);
      const pitch=[165,185,196,220,185,146][block%6];
      const f=pitch+.65*Math.sin(t*tau*5);
      const oscillator=Math.sin(t*tau*f)*.62+Math.sin(t*tau*f*2)*.23+Math.sin(t*tau*f*3)*.1;
      const variation=[.25,.85,.42,.98,.32,.7][block%6];
      const voice=oscillator*gate*variation*(.7+.3*Math.sin(t*tau*1.25)**2);
      const kick=Math.sin(tau*(54*beat-23*beat*beat))*Math.exp(-beat*15);
      const bass=Math.sin(t*tau*(block%2?82.4:73.4))*.13;
      const chord=(Math.sin(t*tau*261.6)+Math.sin(t*tau*329.6)+Math.sin(t*tau*392))*.05;
      const noise=rnd(), hat=noise*Math.exp(-(t%.25)*55)*.05;
      const band=kick*.30+bass+chord+hat;
      let sample;
      if(idx===0)sample=voice*.87+noise*.014;
      else if(idx===1)sample=voice*.62+Math.sin(t*tau*f*7)*gate*variation*.12+noise*.028;
      else if(idx===2)sample=voice*.38+noise*.005;
      else if(idx===3)sample=t<4 ? voice*.21+noise*.008 : voice*.48+band*.85;
      else if(idx===4)sample=voice*.40+band*(block%3===0?.38:1.3)+noise*.014;
      else sample=voice*.32+band*(.55+.45*Math.sin(t*tau*.25)**2)+noise*.012;
      const room=isVocal?0:Math.sin(t*tau*110)*.025;
      const fade=Math.min(1,t/.045,(seconds-t)/.045);
      L[i]=clamp((sample+room)*fade,-.98,.98);R[i]=clamp((sample-room)*fade,-.98,.98);
      const magnitude=Math.max(Math.abs(L[i]),Math.abs(R[i]));
      const c=magnitude>env?attack:release;env=c*env+(1-c)*magnitude;
      const target=env>.14 ? Math.pow(.14/env,.68) : 1;
      const gc=target<gain?gAttack:gRelease;gain=gc*gain+(1-gc)*target;
      // A simple compressor + makeup and a soft ceiling, only for synthetic demonstration.
      const makeup=idx===3?2.5:1.9;
      PL[i]=Math.tanh(L[i]*gain*makeup)*.9;PR[i]=Math.tanh(R[i]*gain*makeup)*.9;
      gainTrace[i]=Math.max(0,-db(gain));
    }
    reduction=gainTrace;syntheticRate=sr;
    return [raw,processed];
  }
  function asStereo(buf){
    // Duplicate true mono into stereo to make peak/weighting monitoring consistent.
    if(buf.numberOfChannels===2)return buf;
    const out=ctx.createBuffer(2,buf.length,buf.sampleRate);
    out.copyToChannel(buf.getChannelData(0),0);
    out.copyToChannel(buf.getChannelData(buf.numberOfChannels>1?1:0),1);return out;
  }
  function monitorMode(isDemo){
    synthetic=isDemo;
    $("#rescued-label b").textContent=isDemo?"PROCESSED":"RESCUED";
    $("#ab-toggle").setAttribute("aria-label",isDemo?"Demo processor":"Rescued processing");
    $("#meter-note").textContent=isDemo?"Test signal · demo processor":"Recorded A/B · shared playhead";
    $("#gr-label").textContent=isDemo?"DEMO GAIN REDUCTION":"GAIN REDUCTION";
    $("#gr-readout").hidden=!isDemo;
    $("#monitor-channel").textContent=rescued?(isDemo?"B / PROCESSED":"B / RESCUED"):"A / BYPASS";
    setSourceStatus(isDemo?"TEST SIGNAL / DEMO PROCESSOR":"RECORDED A/B",isDemo?"synthetic":"real");
  }
  function renderStems(){
    const switcher=$(".stem-switcher");switcher.replaceChildren();
    cfg.stems[activeProduct].forEach(stem=>{
      const button=document.createElement("button");button.type="button";button.dataset.stem=stem.id;
      button.textContent=stem.label;button.setAttribute("aria-pressed",String(stem.id===selected));
      button.addEventListener("click",()=>changeStem(stem.id,activeProduct));switcher.append(button);
    });
  }
  function changeStem(stem,product){
    if(product!==activeProduct && route!=="hub")return;
    if(stem===selected && product===activeProduct)return;
    const continuePlayback=running||loading;
    generation++;activeFetch?.abort();activeFetch=null;loading=false;play.disabled=false;
    pause();selected=stem;buffers=null;offset=0;duration=0;seek.value=0;seek.disabled=true;
    showProduct(product);renderStems();monitorMode(!flags.hasRealAudioStems);
    $("#demo-notice").hidden=true;
    if(continuePlayback)begin();
  }
  async function loadPair(stem, token){
    loading=true;play.disabled=true;$("#play-label").textContent="LOADING";
    setSourceStatus("LOADING AUDIO");
    const ctrl=new AbortController();activeFetch=ctrl;
    const timeout=setTimeout(()=>ctrl.abort(),3500);
    try{
      if(!flags.hasRealAudioStems)throw Error("Use demo processor");
      const pair=await Promise.all(["raw","rescued"].map(async flavor=>{
        const response=await fetch("/audio/"+stem+"-"+flavor+".mp3",{signal:ctrl.signal});
        if(!response.ok)throw Error("Missing audio");
        return asStereo(await ctx.decodeAudioData(await response.arrayBuffer()));
      }));
      if(token!==generation)return false;
      if(Math.abs(pair[0].duration-pair[1].duration)>.08)throw Error("A/B pair length mismatch");
      buffers=pair;reduction=null;monitorMode(false);
    }catch(e){
      if(token!==generation)return false;
      buffers=synthPair(stem);monitorMode(true);
    }finally{
      clearTimeout(timeout);
      if(token===generation){loading=false;play.disabled=false;$("#play-label").textContent="PLAY";activeFetch=null;}
    }
    if(token!==generation)return false;
    duration=Math.min(...buffers.map(b=>b.duration));offset=0;seek.disabled=false;
    return true;
  }
  async function begin(){
    if(loading)return;
    try{
      setupAudio();
      // Resume inside the actual tap handler before fetching to satisfy mobile autoplay rules.
      await ctx.resume();
      const token=generation;
      if(!buffers && !(await loadPair(selected,token)))return;
      if(token===generation)start();
    }catch(e){
      setSourceStatus("AUDIO UNAVAILABLE");
      $("#demo-notice").textContent="Audio unavailable. Try another browser.";$("#demo-notice").hidden=false;
      play.disabled=false;loading=false;setPlaying(false);
    }
  }
  play.addEventListener("click",()=>{if(running)pause();else begin();});
  $$("[data-insert]").forEach(btn=>btn.addEventListener("click",()=>{
    if(btn.dataset.insert===activeProduct)return;
    const product=btn.dataset.insert;
    changeStem(cfg.stems[product][0].id,product);
  }));
  renderStems();monitorMode(!flags.hasRealAudioStems);
  seek.addEventListener("input",()=>{
    if(!duration)return;
    const wasRunning=running;pause();offset=Math.min(duration-.001,(Number(seek.value)/1000)*duration);
    if(wasRunning)start();
  });
  function prettyTime(t){const s=Math.max(0,Math.floor(t));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
  function displayNumber(element,value){
    element.textContent=Number.isFinite(value)&&value>-85?value.toFixed(1):"—";
  }
  function clearReadouts(){["#peak","#lufs","#gr"].forEach(id=>$(id).textContent="—");}
  let lastMeter=0;
  function draw(now){
    const rect=scope.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
    const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
    if(scope.width!==w||scope.height!==h){scope.width=w;scope.height=h;}
    const waveH=h*.65;
    canvas.fillStyle="#121812";canvas.fillRect(0,0,w,h);
    canvas.strokeStyle="#2d392e";canvas.lineWidth=dpr;
    for(let i=0;i<=12;i++){const x=i*w/12;canvas.beginPath();canvas.moveTo(x,0);canvas.lineTo(x,waveH);canvas.stroke();}
    for(let i=0;i<=4;i++){const y=i*waveH/4;canvas.beginPath();canvas.moveTo(0,y);canvas.lineTo(w,y);canvas.stroke();}
    let pL=0,pR=0;
    if(running&&ctx&&ctx.state==="running"){
      wave.getFloatTimeDomainData(waveData);left.getFloatTimeDomainData(leftData);right.getFloatTimeDomainData(rightData);
      pL=peak(leftData);pR=peak(rightData);
    }else if(waveData) waveData.fill(0);
    canvas.beginPath();canvas.strokeStyle=rescued?"#d8e1bd":"#e5b250";canvas.lineWidth=1.3*dpr;
    for(let i=0;i<(waveData?.length||2);i++){
      const v=waveData?waveData[i]:0;const x=i*w/((waveData?.length||2)-1),y=waveH/2-v*waveH*.48;
      if(i===0)canvas.moveTo(x,y);else canvas.lineTo(x,y);
    }
    canvas.stroke();
    const dx=16*dpr, usable=w-dx, rowH=9*dpr, gap=4*dpr;
    const labelY=waveH+6*dpr;canvas.font=(8*dpr)+"px monospace";canvas.fillStyle="#b2bba8";
    canvas.fillText("L",0,labelY+rowH);canvas.fillText("R",0,labelY+rowH*2+gap);
    for(const [index,p] of [[0,pL],[1,pR]]){
      const dbv=db(p), y=labelY+index*(rowH+gap), count=48;
      for(let j=0;j<count;j++){
        const threshold=-60+60*(j+1)/count, lit=dbv>=threshold;
        canvas.fillStyle=lit?(threshold>=-1?"#db5a45":threshold>=-18?"#e5b250":"#93b182"):"#293429";
        canvas.fillRect(dx+j*usable/count,y,Math.max(1,usable/count-1.25*dpr),rowH);
      }
    }
    const pos=getTime();
    if(duration){seek.value=String(Math.round(pos/duration*1000));$("#clock").textContent=prettyTime(pos)+" / "+prettyTime(duration);}
    else $("#clock").textContent="00:00 / 00:00";
    if(running&&now-lastMeter>90){
      lastMeter=now;displayNumber($("#peak"),db(Math.max(pL,pR)));
      kLeft.getFloatTimeDomainData(kLData);kRight.getFloatTimeDomainData(kRData);
      shortHistory.push({t:ctx.currentTime,p:power(kLData)+power(kRData)});
      shortHistory=shortHistory.filter(x=>ctx.currentTime-x.t<=3);
      const avg=shortHistory.reduce((a,b)=>a+b.p,0)/shortHistory.length;
      displayNumber($("#lufs"),-.691+10*Math.log10(Math.max(avg,1e-12)));
      if(synthetic&&rescued&&reduction){displayNumber($("#gr"),reduction[Math.min(reduction.length-1,Math.floor(pos*syntheticRate))]);$("#gr-unit").textContent="dB";}
      else{$("#gr").textContent="—";$("#gr-unit").textContent="dB";}
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  // Pause when leaving the document; never auto-play on return.
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&running)pause();});
})();
