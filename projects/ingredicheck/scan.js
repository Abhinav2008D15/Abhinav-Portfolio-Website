"use strict";
(() => {
  const modal=$("camera"), video=$("video"), canvas=$("snapshot"), meter=$("progress");
  const controls=["crop","crop-apply","crop-stop","undo","capture","flip","read","rotate","phone","alternative","cancel-scan","retake"];
  let stream,job=0,worker,engine,side="environment",busy=false;
  const absolute=path=>new URL(path,document.baseURI).href;
  function buttons(...names) {for(const name of controls)$(name).hidden=!names.includes(name)}
  function message(text){$("camera-message").textContent=text}
  function stopCamera(){
    if(stream)for(const track of stream.getTracks())track.stop();
    stream=null;video.srcObject=null;$("live").hidden=true;
  }
  function reset(){
    backup=null;pristine=null;$("crop-panel").hidden=true;
    ++job;stopCamera();
    if(worker){worker.terminate().catch(()=>{});worker=null}
    busy=false;meter.hidden=true;$("still").hidden=true;canvas.width=canvas.height=1;
    $("manual").hidden=false;buttons();
  }
  function start(){
    reset();
    if(!modal.open)modal.showModal();
    return job;
  }
  modal.addEventListener("close",reset);
  window.addEventListener("pagehide",reset);
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&modal.open&&(stream||!$("live").hidden)){
      reset();message("Camera paused. Reopen it when you’re ready.");
      buttons("phone","alternative");
    }
  });
  $("manual").onclick=()=>{
    modal.close();choose("text");$("scanner").scrollIntoView();$("label").focus({preventScroll:true});
  };
  $("cancel-scan").onclick=()=>modal.close();
  $("phone").onclick=()=>$("native").click();
  selectAll("[data-upload]").forEach(b=>b.onclick=()=>$("file").click());
  function fallback(text){
    stopCamera();message(text);$("manual").hidden=false;
    buttons("phone","alternative");meter.hidden=true;
  }
  async function camera(facing){
    const ticket=start();side=facing;
    message("Allow camera access to scan the ingredients. You can also choose an existing photo.");
    buttons("alternative");
    if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
      fallback("Live preview needs a supported browser on HTTPS. On a phone, try Take a photo, or upload an image.");return;
    }
    let fresh;
    try{
      fresh=await navigator.mediaDevices.getUserMedia({audio:false,video:{
        facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1080}
      }});
      if(ticket!==job||!modal.open||document.hidden){
        fresh.getTracks().forEach(t=>t.stop());
        if(ticket===job&&modal.open)fallback("Camera paused while the page was hidden. Take or upload a photo.");
        return;
      }
      stream=fresh;
      const track=fresh.getVideoTracks()[0];
      track.addEventListener("ended",()=>{
        if(ticket===job&&stream===fresh)fallback("Camera disconnected. Choose a photo or try again.");
      });
      video.srcObject=stream;$("live").hidden=false;
      await video.play();
      if(ticket!==job||stream!==fresh)return;
      message("Fill the frame with the ingredient list. Keep the text upright and avoid glare.");
      buttons("capture");
      const devices=await navigator.mediaDevices.enumerateDevices().catch(()=>[]);
      if(ticket===job&&stream===fresh&&devices.filter(d=>d.kind==="videoinput").length>1)buttons("capture","flip");
    }catch(err){
      if(ticket!==job)return;
      const why={
        NotAllowedError:"Camera access is blocked. Allow camera access for this site in your browser settings, then try again.",
        NotFoundError:"No camera was found. Try a phone camera or upload a label photo.",
        NotReadableError:"The camera may be in use. Close any other camera app or choose a photo.",
        SecurityError:"Open this HTTPS page directly in your browser to use the camera."
      };
      fallback(why[err.name]||"Live camera is unavailable here. Take a photo on your phone or upload a saved image.");
    }
  }
  $("open-camera").onclick=()=>camera("environment");
  $("retake").onclick=()=>camera(side);
  $("flip").onclick=()=>camera(side==="environment"?"user":"environment");
  let backup=null,pristine=null,retryButton="alternative";
  function snapshot(){
    const c=document.createElement("canvas");c.width=canvas.width;c.height=canvas.height;
    c.getContext("2d").drawImage(canvas,0,0);return c;
  }
  function restore(c){
    canvas.width=c.width;canvas.height=c.height;canvas.getContext("2d").drawImage(c,0,0);
  }
  function previewButtons(){
    $("crop-panel").hidden=true;
    buttons("read","crop","rotate",retryButton,...(pristine?["undo"]:[]));
  }
  const sides=["left","top","right","bottom"];
  function cropRect(){
    const [l,t,r,b]=sides.map(n=>Number($("crop-"+n).value)/100);
    return [Math.round(l*backup.width),Math.round(t*backup.height),Math.max(1,Math.round(backup.width*(1-l-r))),Math.max(1,Math.round(backup.height*(1-t-b)))];
  }
  function drawGuide(){
    const [x,y,w,h]=cropRect(),ctx=canvas.getContext("2d");
    ctx.drawImage(backup,0,0);ctx.fillStyle="rgba(1,28,19,.68)";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(backup,x,y,w,h,x,y,w,h);
    ctx.strokeStyle="#00bd80";ctx.lineWidth=Math.max(2,canvas.width/240);ctx.strokeRect(x,y,w,h);
  }
  $("crop").onclick=()=>{
    backup=snapshot();$("crop-panel").hidden=false;
    for(const s of sides)$("crop-"+s).value=0;
    buttons("crop-apply","crop-stop");message("Adjust the edges to isolate the ingredients.");drawGuide();
  };
  sides.forEach((s,i)=>{
    const control=$("crop-"+s);
    control.oninput=()=>{
      control.value=Math.min(+control.value,90-Number($("crop-"+sides[(i+2)%4]).value));
      if(backup)drawGuide();
    }
  });
  $("crop-apply").onclick=()=>{
    const [x,y,w,h]=cropRect();pristine=backup;canvas.width=w;canvas.height=h;
    canvas.getContext("2d").drawImage(backup,x,y,w,h,0,0,w,h);
    backup=null;previewButtons();message("Confirm the ingredient list is complete before reading.");
  };
  $("crop-stop").onclick=()=>{restore(backup);backup=null;previewButtons();message("Check the photo before reading.")};
  $("undo").onclick=()=>{restore(pristine);pristine=null;previewButtons();message("Crop undone.")};

  function draw(src,w,h){
    if(!w||!h)throw new Error("Empty image");
    const scale=Math.min(2400/Math.max(w,h),2);
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingQuality="high";ctx.drawImage(src,0,0,canvas.width,canvas.height);
    $("still").hidden=false;
    message("Make sure the ingredients are upright and in focus. Crop to the text or rotate if needed.");
    retryButton=src===video?"retake":"alternative";previewButtons();
  }
  $("capture").onclick=()=>{
    if(!video.videoWidth||!video.videoHeight){message("Wait for the preview to focus, then try again.");return}
    try{draw(video,video.videoWidth,video.videoHeight);stopCamera()}
    catch{fallback("Couldn’t capture that frame. Please try another photo.")}
  };
  $("rotate").onclick=()=>{
    const copy=document.createElement("canvas");copy.width=canvas.width;copy.height=canvas.height;
    copy.getContext("2d").drawImage(canvas,0,0);canvas.width=copy.height;canvas.height=copy.width;
    const ctx=canvas.getContext("2d");ctx.save();ctx.translate(canvas.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(copy,0,0);ctx.restore();
  };
  async function loadPhoto(file){
    if(!file||busy)return;
    const ticket=start();message("Opening image…");
    if(file.size>25000000||!file.size){fallback("Use a non-empty image up to 25 MB.");return}
    if(!/^image\/(jpe?g|png|webp|bmp|gif|heic|heif|avif)$/i.test(file.type)&&!/\.(jpe?g|png|webp|heic|heif|bmp|gif|avif)$/i.test(file.name)){
      fallback("Please choose an image, such as a JPG, PNG or WebP.");return;
    }
    const src=URL.createObjectURL(file);
    try{
      const img=new Image();img.src=src;await img.decode();
      if(ticket!==job||!modal.open)return;
      draw(img,img.naturalWidth,img.naturalHeight);
    }catch{if(ticket===job)fallback("This browser couldn’t open the image. Try a JPG or PNG photo.")}
    finally{URL.revokeObjectURL(src)}
  }
  for(const input of [$("file"),$("native")]){
    input.onchange=()=>{const file=input.files[0];input.value="";loadPhoto(file)};
  }
  const drop=$("drop");
  for(const name of ["dragenter","dragover","dragleave","drop"]){
    drop.addEventListener(name,e=>{
      e.preventDefault();drop.classList.toggle("active",["dragenter","dragover"].includes(name));
      if(name==="drop")loadPhoto(e.dataTransfer.files[0]);
    });
  }
  document.addEventListener("paste",e=>{
    if(modal.open||$("pane-photo").hidden||e.target.matches("input,textarea"))return;
    const image=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith("image/"));
    if(image){e.preventDefault();loadPhoto(image)}
  });
  function loadEngine(){
    if(window.Tesseract)return Promise.resolve();
    if(!engine)engine=new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.src=absolute("ocr/tesseract.min.js");
      script.onload=()=>window.Tesseract?resolve():reject(new Error("Recognition unavailable"));
      script.onerror=reject;document.head.append(script);
    }).catch(err=>{engine=null;throw err});
    return engine;
  }
  function enhance(){
    const out=document.createElement("canvas");out.width=canvas.width;out.height=canvas.height;
    const ctx=out.getContext("2d",{willReadFrequently:true});
    ctx.drawImage(canvas,0,0);
    const frame=ctx.getImageData(0,0,out.width,out.height),p=frame.data;
    const bins=new Uint32Array(256);
    for(let i=0;i<p.length;i+=4){
      const y=(77*p[i]+150*p[i+1]+29*p[i+2])>>8;bins[y]++;p[i]=y;
    }
    const threshold=p.length/4*.012;
    let low=0,high=255,x=0;
    while(low<254&&(x+=bins[low])<threshold)low++;
    x=0;while(high>1&&(x+=bins[high])<threshold)high--;
    const scale=255/Math.max(40,high-low);
    for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=(p[i]-low)*scale;
    ctx.putImageData(frame,0,0);return out;
  }
  function thumbnail(){
    const small=document.createElement("canvas");const scale=Math.min(1,1000/Math.max(canvas.width,canvas.height));
    small.width=Math.round(canvas.width*scale);small.height=Math.round(canvas.height*scale);
    small.getContext("2d").drawImage(canvas,0,0,small.width,small.height);
    return small.toDataURL("image/jpeg",.88);
  }
  async function recognise(ticket){
    await loadEngine();
    if(ticket!==job)return;
    const instance=await Tesseract.createWorker("eng",1,{
      workerPath:absolute("ocr/worker.min.js"),workerBlobURL:false,
      corePath:absolute("ocr/tesseract-core-lstm.js"),langPath:absolute("ocr"),
      gzip:true,cacheMethod:"none",
      errorHandler:()=>{},
      logger:event=>{
        if(ticket!==job)return;
        if(event.status==="recognizing text"){
          meter.value=.24+.76*event.progress;
          message("Reading ingredients… "+Math.round(event.progress*100)+"%");
        }else if(event.status==="loading language traineddata")meter.value=.07+event.progress*.14;
      }
    });
    if(ticket!==job){await instance.terminate();return}
    worker=instance;await worker.setParameters({tessedit_pageseg_mode:"6",user_defined_dpi:"300"});
    if(ticket!==job)return;
    let data=(await instance.recognize(enhance())).data;
    if(ticket!==job)return;
    if(data.confidence<50||data.text.trim().length<3){
      await instance.setParameters({tessedit_pageseg_mode:"11"});
      const retry=(await instance.recognize(canvas)).data;
      if(retry.text.trim().length>=3&&retry.confidence>data.confidence)data=retry;
    }
    return data;
  }
  $("read").onclick=async()=>{
    if(busy)return;
    busy=true;const ticket=++job;
    buttons("cancel-scan");$("manual").hidden=true;
    message("Preparing the English text reader…");meter.value=.03;meter.hidden=false;
    let timeout;
    try{
      const failAfter=new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error("Timeout")),90000)});
      const data=await Promise.race([recognise(ticket),failAfter]);
      if(ticket!==job||!modal.open||!data)return;
      const text=data.text.trim().replace(/\s*\n\s*/g,"\n");
      if(!/[a-z]{2}|\d{3}/i.test(text)){
        message("No clear text found. Try a closer photo in even light, or enter the ingredients manually.");
        previewButtons();return;
      }
      const img=thumbnail();
      modal.close();$("recheck").disabled=false;
      checkLabel(text,"scan",img,data.confidence);
    }catch{
      if(ticket!==job)return;
      message("Couldn’t read this photo. Open the HTTPS site in a recent browser, check your connection and try again, or enter the label manually.");
      previewButtons();
    }finally{
      clearTimeout(timeout);
      if(ticket===job){
        ++job;meter.hidden=true;busy=false;$("manual").hidden=false;
        if(worker){worker.terminate().catch(()=>{});worker=null}
      }
    }
  };
})();

