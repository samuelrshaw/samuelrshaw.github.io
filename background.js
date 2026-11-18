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
  // Keep the winding river and eastern ridge in the portrait crop.
  function sampleTerrain(ctx, image, { columns, rows }) {
    const portrait = rows > columns;
    const aspect = image.width / image.height;
    const imageWidth = Math.max(columns, Math.round(rows * (portrait ? .78 : .82) * aspect));
    const imageHeight = Math.round(imageWidth / aspect);
    const left = Math.round((columns - imageWidth) * (portrait ? .65 : .5));
    const top = Math.max(rows - imageHeight, Math.round(rows*.31 - imageHeight*.2));
    // Average fine marks into each landscape pixel before displaying the crisp grid.
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, left, top, imageWidth, imageHeight);
  }

  function createRenderer(surface, clock) {
    const ctx = surface.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas rendering unavailable');
    const clamp = n => Math.max(0, Math.min(1, n));
    const home = {x: .79, y: .23};
    let sun = {...home}, target = {...home};
    let cols = 0, rows = 0, ridge, terrain, duskTerrain, leftRim, rightRim;
    let hidden = false, reduced = false, timer = null, last = null, elapsed = 0, ready = false;
    let cloudTime = 0;
    const stars = [[.065,.22],[.12,.09],[.22,.26],[.33,.15],[.41,.07],[.56,.22],[.62,.13],[.75,.08],[.86,.29],[.95,.12],[.18,.34],[.47,.31],[.70,.25],[.83,.16],[.92,.06]];
    const clouds = [[.08,.16,.13,.010],[.43,.26,.18,.0065],[.83,.10,.10,.008]];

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
      // Gently group close tones into washes and lift the deepest forest shadows.
      // This grade is cached on resize; the animated sky stays at its original colors.
      const rgba = pixels.data;
      for (let i = 0; i < rgba.length; i += 4) {
        if (!rgba[i+3]) continue;
        const value = .21*rgba[i] + .72*rgba[i+1] + .07*rgba[i+2];
        const wash = .82*(Math.round(value/12)*12) + .18*value;
        const lift = (1-value/255)*19;
        rgba[i]   = wash + .88*(rgba[i]-value) + lift;
        rgba[i+1] = wash + .88*(rgba[i+1]-value) + lift + 2;
        rgba[i+2] = wash + .88*(rgba[i+2]-value) + lift + 3;
      }
      day.putImageData(pixels, 0, 0);
      duskTerrain = layer();
      const dusk = duskTerrain.getContext('2d');
      dusk.drawImage(terrain, 0, 0);
      dusk.globalCompositeOperation = 'source-atop';
      dusk.fillStyle = 'rgba(117,108,164,.34)';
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
      left.fillStyle = right.fillStyle = '#eed4b4';
      for (let x = 1; x < cols-1; x++) {
        if (ridge[x] === rows) continue;
        const slope = ridge[x+1] - ridge[x-1];
        const face = slope > 0 ? right : left;
        face.fillRect(x, ridge[x], 1, 1);
      }
      schedule(0);
    }
    function tone(day, night, mix) {
      return 'rgb(' + day.map((v,i) => Math.round(v + (night[i]-v)*mix)).join(',') + ')';
    }
    function paint(seconds) {
      const x = Math.round(sun.x*(cols-1)), y = Math.round(sun.y*(rows-1));
      const depth = (y-ridge[x]) / rows;
      const dusk = clamp(.45 + depth/.36);
      const night = clamp(depth/.12);
      const daylight = 1 - clamp((depth + .025)/.07);
      cloudTime += seconds * daylight;
      const sky = ctx.createLinearGradient(0,0,0,rows);
      sky.addColorStop(0, tone([177,218,241],[94,103,153],dusk));
      sky.addColorStop(.57, tone([224,232,221],[216,167,169],dusk));
      sky.addColorStop(1, tone([251,231,195],[247,197,164],dusk));
      ctx.fillStyle = sky;
      ctx.fillRect(0,0,cols,rows);
      if (night > 0) {
        ctx.fillStyle = '#fff8db';
        stars.forEach(([sx,sy], i) => {
          const pulse = .5 + .5*Math.sin(elapsed*(1.18 + (i%5)*.21) + i*2.4);
          ctx.globalAlpha = night*(.29 + .71*pulse);
          const px = Math.round(sx*cols), py = Math.round(sy*rows);
          ctx.fillRect(px,py,1,1);
          if (i%4 === 0) {
            ctx.globalAlpha *= pulse*.48;
            ctx.fillRect(px-1,py,3,1);
            ctx.fillRect(px,py-1,1,3);
          }
        });
        ctx.globalAlpha = 1;
      }
      const radius = Math.max(3,Math.round(Math.min(cols,rows)*.031));
      const glow = ctx.createRadialGradient(x,y,0,x,y,radius*4);
      glow.addColorStop(0,'rgba(255,219,145,.56)');
      glow.addColorStop(1,'rgba(255,222,154,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x-radius*4,y-radius*4,radius*8,radius*8);
      ctx.fillStyle = tone([255,237,196],[255,207,168],dusk);
      for(let dy=-radius; dy<=radius; dy++) {
        const half = Math.round(Math.sqrt(radius*radius-dy*dy));
        ctx.fillRect(x-half,y+dy,half*2+1,1);
      }
      ctx.fillStyle = '#fff9e9';
      ctx.globalAlpha = .72*daylight;
      for (const [start,cy,w,speed] of clouds) {
        const cx = Math.round((((start+cloudTime*speed+w)%(1+2*w))-w)*cols);
        const span = Math.max(6,Math.round(w*cols)), top = Math.round(cy*rows);
        const band = Math.max(1,Math.round(Math.min(rows,cols)*.005));
        for (const [offset,dy,length] of [[.30,0,.17],[.22,1,.32],[.14,2,.52],[.04,3,.78],[0,4,.97],[.12,5,.68]]) {
          ctx.fillRect(cx+Math.round(span*offset),top+dy*band,Math.round(span*length),band);
        }
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(terrain,0,0);
      ctx.globalAlpha = dusk;
      ctx.drawImage(duskTerrain,0,0);
      ctx.globalAlpha = (1-dusk)*(.32-.22*sun.x);
      ctx.drawImage(leftRim,0,0);
      ctx.globalAlpha = (1-dusk)*(.1+.22*sun.x);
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
      paint(reduced ? 0 : dt/1000);
      if (!ready) { ready = true; clock.onReady?.(); }
      if (!reduced) {
        const moving = Math.abs(target.x-sun.x)+Math.abs(target.y-sun.y) > .001;
        schedule(moving ? clock.activeInterval : 80);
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
        if (reduced) { target = {...home}; elapsed = 0; cloudTime = 0; }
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
    const columns = Math.max(88, Math.min(700, Math.round(width / 2.75)));
    const rows = Math.ceil(height / (width / columns));
    setup = { type: 'resize', width, height, columns, rows };
    if (worker) {
      worker.postMessage(setup);
      return;
    }
    sample.width=columns;sample.height=rows;sampleCtx.clearRect(0,0,columns,rows);
    if(loaded) sampleTerrain(sampleCtx, image, setup);
    renderer.update({ ...setup, pixels: sampleCtx.getImageData(0,0,columns,rows).data });
  }
  window.addEventListener('pointermove',event=>{
    if(motion.matches||document.hidden)return;
    if(event.pointerType==='touch' && !document.documentElement.classList.contains('scenery-only'))return;
    pointer={x:event.clientX/window.innerWidth,y:event.clientY/window.innerHeight};
    if(!pointerFrame)pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;send({type:'pointer',...pointer});});
  },{passive:true});
  window.addEventListener('pointerleave',event=>{
    if(event.pointerType==='touch')return;
    pointer=restingSun();if(!motion.matches)send({type:'pointer',...pointer});
  });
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
