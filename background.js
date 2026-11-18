/* Pixel mountains. Off-thread drawing keeps input handlers lightweight. */
(() => {
  'use strict';
  let canvas=document.getElementById('mountain-background');
  if(!canvas)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sample=document.createElement('canvas');
  const sampleCtx=sample.getContext('2d',{willReadFrequently:true});
  if(!sampleCtx)return;
  const image=new Image();
  let worker=null,renderer=null,loaded=false,setup=null,pointerFrame=0,resizeFrame=0,startupTimer=null;
  const restingSun = () => ({x:.79, y:window.innerWidth < 700 ? .14 : .23});
  let pointer=restingSun();
  // Keep the eastern summit in frame on a narrow screen instead of squeezing the range.
  function sampleTerrain(ctx, image, { columns, rows, width }) {
    const phone = width < 700;
    const imageWidth = Math.round(columns * (phone ? 2.4 : 1));
    const imageHeight = Math.round(rows * (phone ? .82 : .92));
    const top = rows - imageHeight - (phone ? Math.round(rows*.27) : 0);
    if (phone) {
      ctx.fillStyle = '#465c6d';
      ctx.fillRect(0, top+imageHeight-1, columns, rows);
    }
    ctx.drawImage(image, columns - imageWidth, top, imageWidth, imageHeight);
  }

  function createRenderer(surface, clock) {
    const ctx = surface.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas rendering unavailable');
    const clamp = n => Math.max(0, Math.min(1, n));
    const home = {x: .79, y: .23};
    let sun = {...home}, target = {...home};
    let cols = 0, rows = 0, ridge, terrain, duskTerrain, leftRim, rightRim;
    let hidden = false, reduced = false, timer = null, last = null, elapsed = 0, ready = false;
    const stars = [[.065,.22],[.12,.09],[.22,.26],[.33,.15],[.41,.07],[.56,.22],[.62,.13],[.75,.08],[.86,.29],[.95,.12]];
    const clouds = [[.08,.16,.13,.0021],[.43,.26,.20,.0012],[.83,.10,.10,.0017]];
    const farPeaks = [[-.1,.58],[.02,.48],[.08,.51],[.18,.39],[.23,.45],[.32,.41],[.45,.58],[.54,.48],[.59,.51],[.69,.39],[.76,.44],[.85,.36],[.97,.52],[1.1,.46]];

    function layer() {
      const c = typeof document === 'undefined'
        ? new OffscreenCanvas(cols, rows) : document.createElement('canvas');
      c.width = cols;
      c.height = rows;
      return c;
    }
    function cacheTerrain(data) {
      const resting = target.x === home.x && target.y === home.y;
      home.y = data.width < 700 ? .14 : .23;
      if (resting) { target = {...home}; sun = {...home}; }
      cols = surface.width = data.columns;
      rows = surface.height = data.rows;
      ctx.imageSmoothingEnabled = false;
      terrain = layer();
      const day = terrain.getContext('2d');
      const pixels = day.createImageData(cols, rows);
      pixels.data.set(data.pixels);
      day.putImageData(pixels, 0, 0);
      duskTerrain = layer();
      const dusk = duskTerrain.getContext('2d');
      dusk.drawImage(terrain, 0, 0);
      dusk.globalCompositeOperation = 'source-atop';
      dusk.fillStyle = 'rgba(91,72,121,.48)';
      dusk.fillRect(0, 0, cols, rows);

      ridge = new Uint16Array(cols).fill(rows);
      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          if (data.pixels[(y * cols + x) * 4 + 3] > 160) { ridge[x] = y; break; }
        }
      }
      leftRim = layer();
      rightRim = layer();
      const left = leftRim.getContext('2d'), right = rightRim.getContext('2d');
      left.fillStyle = right.fillStyle = '#ffe1ae';
      for (let x = 1; x < cols-1; x++) {
        if (ridge[x] === rows) continue;
        const slope = ridge[x+1] - ridge[x-1];
        const face = slope > 0 ? right : left;
        face.fillRect(x, ridge[x], 1, Math.min(3, 1+Math.abs(slope)*.45));
      }
      schedule(0);
    }
    function tone(day, night, mix) {
      return 'rgb(' + day.map((v,i) => Math.round(v + (night[i]-v)*mix)).join(',') + ')';
    }
    function paint() {
      const x = Math.round(sun.x*(cols-1)), y = Math.round(sun.y*(rows-1));
      const dusk = clamp(.52 + (y-ridge[x]) / Math.max(1,rows*.38));
      const sky = ctx.createLinearGradient(0,0,0,rows);
      sky.addColorStop(0, tone([175,208,229],[101,106,151],dusk));
      sky.addColorStop(.57, tone([224,232,221],[216,167,169],dusk));
      sky.addColorStop(1, tone([251,231,195],[247,197,164],dusk));
      ctx.fillStyle = sky;
      ctx.fillRect(0,0,cols,rows);
      if (dusk > .38) {
        ctx.globalAlpha = (dusk-.38)*1.3;
        ctx.fillStyle = '#fff8db';
        for (const [sx,sy] of stars) ctx.fillRect(Math.round(sx*cols),Math.round(sy*rows),1,1);
        ctx.globalAlpha = 1;
      }
      const radius = Math.max(3,Math.round(Math.min(cols,rows)*.048));
      const glow = ctx.createRadialGradient(x,y,0,x,y,radius*4);
      glow.addColorStop(0,'rgba(255,219,145,.56)');
      glow.addColorStop(1,'rgba(255,222,154,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x-radius*4,y-radius*4,radius*8,radius*8);
      ctx.fillStyle = tone([255,222,148],[255,195,151],dusk);
      for(let dy=-radius; dy<=radius; dy++) {
        const half = Math.round(Math.sqrt(radius*radius-dy*dy));
        ctx.fillRect(x-half,y+dy,half*2+1,1);
      }
      ctx.fillStyle = tone([243,242,221],[228,202,194],dusk);
      ctx.globalAlpha = .65;
      for (const [start,cy,w,speed] of clouds) {
        const cx = Math.round((((start+elapsed*speed+w)%(1+2*w))-w)*cols);
        const span = Math.max(6,Math.round(w*cols)), top = Math.round(cy*rows);
        for (const [offset,dy,length] of [[.22,0,.24],[.09,1,.54],[0,2,.87],[.32,3,.68]]) {
          ctx.fillRect(cx+Math.round(span*offset),top+dy,Math.round(span*length),1);
        }
      }
      ctx.globalAlpha = 1;
      // An angular, pale back range remains visible through the central pass.
      ctx.fillStyle = tone([164,185,194],[156,143,168],dusk);
      ctx.beginPath();
      ctx.moveTo(0,rows);
      const backdropOffset = cols < rows ? -.14 : 0;
      for (const [px,py] of farPeaks) ctx.lineTo(Math.round(px*cols),Math.round((py+backdropOffset)*rows));
      ctx.lineTo(cols,rows); ctx.closePath(); ctx.fill();
      ctx.drawImage(terrain,0,0);
      ctx.globalAlpha = dusk;
      ctx.drawImage(duskTerrain,0,0);
      ctx.globalAlpha = (1-dusk)*(.95-.75*sun.x);
      ctx.drawImage(leftRim,0,0);
      ctx.globalAlpha = (1-dusk)*(.2+.75*sun.x);
      ctx.drawImage(rightRim,0,0);
      ctx.globalAlpha = 1;
    }
    function tick() {
      timer = null;
      if (hidden || !cols) return;
      const now = clock.now(), dt = last === null ? 16 : Math.min(now-last,250);
      last = now;
      if (!reduced) elapsed += dt/1000;
      const ease = reduced ? 1 : 1-Math.exp(-dt/95);
      sun.x += (target.x-sun.x)*ease;
      sun.y += (target.y-sun.y)*ease;
      paint();
      if (!ready) { ready = true; clock.onReady?.(); }
      if (!reduced) {
        const moving = Math.abs(target.x-sun.x)+Math.abs(target.y-sun.y) > .001;
        schedule(moving ? clock.activeInterval : 200);
      }
    }
    function schedule(delay) {
      if (timer !== null) clock.cancel(timer);
      timer = hidden || !cols ? null : clock.schedule(tick,delay);
    }
    return {update(data) {
      if (data.type === 'resize') cacheTerrain(data);
      else if (data.type === 'pointer' && !reduced) {
        target = {x:clamp(data.x), y:clamp(data.y)};
        schedule(0);
      } else if (data.type === 'state') {
        reduced = data.reduced;
        hidden = data.hidden;
        if (reduced) { target = {...home}; elapsed = 0; }
        if (hidden) last = null;
        schedule(0);
      }
    }};
  }

  function send(data){if(worker)worker.postMessage(data);else renderer?.update(data);}
  function state(){send({type:'state',reduced:motion.matches,hidden:document.hidden});}
  function fallback(replace=false){
    if(startupTimer!==null){clearTimeout(startupTimer);startupTimer=null;}
    if(worker){worker.terminate();worker=null;}
    if(replace){const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;}
    canvas.dataset.renderer='fallback';
    renderer=createRenderer(canvas,{now:()=>performance.now(),schedule:(fn,delay)=>setTimeout(fn,delay),cancel:id=>clearTimeout(id),activeInterval:1000/30});
    state();if(setup)resize();
    if (!image.src) image.src = window.PORTFOLIO.background.src;
    if(!motion.matches)renderer.update({type:'pointer',...pointer});
  }
  // Blob workers also keep the downloaded, self-contained HTML portable.
  if(typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'&&canvas.transferControlToOffscreen){
    let url,transferred=false;
    try{
      const code = `const sampleTerrain = ${sampleTerrain.toString()};
        const createRenderer = ${createRenderer.toString()};
        let renderer, mountainImage, lastResize;
        function resize(data) {
          lastResize = data;
          const sample = new OffscreenCanvas(data.columns, data.rows);
          const context = sample.getContext('2d', { willReadFrequently: true });
          context.imageSmoothingEnabled = false;
          if (mountainImage) {
            sampleTerrain(context, mountainImage, data);
          }
          renderer.update({ ...data, pixels: context.getImageData(0, 0, data.columns, data.rows).data });
        }
        self.onmessage = ({ data }) => {
          if (data.type === 'init') {
            renderer = createRenderer(data.canvas, {
              now: () => performance.now(),
              schedule: (fn, delay) => setTimeout(fn, delay),
              cancel: id => clearTimeout(id),
              activeInterval: 1000 / 60,
              onReady: () => self.postMessage({ type: 'ready' })
            });
            fetch(data.imageUrl)
              .then(response => {
                if (!response.ok) throw new Error('Mountain image unavailable');
                return response.blob();
              })
              .then(blob => createImageBitmap(blob))
              .then(bitmap => {
                mountainImage = bitmap;
                if (lastResize) resize(lastResize);
              })
              .catch(() => self.postMessage({ type: 'image-error' }));
          } else if (data.type === 'resize') {
            resize(data);
          } else {
            renderer.update(data);
          }
        };`;
      url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));worker=new Worker(url);
      const offscreen=canvas.transferControlToOffscreen();transferred=true;
      worker.onerror=()=>{fallback(true);return true;};
      worker.onmessage=({data})=>{
        if(data.type==='ready'&&startupTimer!==null){clearTimeout(startupTimer);startupTimer=null;}
        if(data.type==='image-error')fallback(true);
      };
      worker.postMessage({type:'init',canvas:offscreen,imageUrl:new URL(window.PORTFOLIO.background.src,location.href).href},[offscreen]);canvas.dataset.renderer='worker';
      startupTimer=setTimeout(()=>{startupTimer=null;if(worker)fallback(true);},1500);
    }catch{fallback(transferred);}
    finally{if(url)URL.revokeObjectURL(url);}
  }else fallback();
  function resize(){
    resizeFrame=0;
    const width=window.innerWidth,height=window.innerHeight;
    const columns=Math.max(64,Math.min(512,Math.round(width/(width<700?3:4)))),rows=Math.ceil(height/(width/columns));
    setup = { type: 'resize', width, height, columns, rows };
    if (worker) {
      worker.postMessage(setup);
      return;
    }
    sample.width=columns;sample.height=rows;sampleCtx.imageSmoothingEnabled=false;sampleCtx.clearRect(0,0,columns,rows);
    if(loaded) sampleTerrain(sampleCtx, image, setup);
    renderer.update({ ...setup, pixels: sampleCtx.getImageData(0,0,columns,rows).data });
  }
  window.addEventListener('pointermove',event=>{
    if(motion.matches||document.hidden)return;
    pointer={x:event.clientX/window.innerWidth,y:event.clientY/window.innerHeight};
    if(!pointerFrame)pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;send({type:'pointer',...pointer});});
  },{passive:true});
  window.addEventListener('pointerleave',()=>{pointer=restingSun();if(!motion.matches)send({type:'pointer',...pointer});});
  window.addEventListener('resize',()=>{if(!resizeFrame)resizeFrame=requestAnimationFrame(resize);},{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(pointerFrame);pointerFrame=0;cancelAnimationFrame(resizeFrame);resizeFrame=0;}
    state();if(!document.hidden)resize();
  });
  motion.addEventListener('change',state);
  image.onload = () => {
    loaded = true;
    resize();
  };
  resize();state();if(!worker)image.src=window.PORTFOLIO.background.src;
})();
