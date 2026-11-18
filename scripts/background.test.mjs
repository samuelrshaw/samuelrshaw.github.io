import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../background.js', import.meta.url), 'utf8');
function setup(useWorker) {
  const sent = [], timers = [], draws = [];
  let reads = 0, image, workerCode, workerInstance;
  const buffer = (width,height) => ({data:new Uint8ClampedArray(width*height*4)});
  const context2d = { imageSmoothingEnabled: false, clearRect() {}, fillRect() {}, createImageData:buffer, putImageData() {},
    drawImage(...args) { draws.push(args); }, getImageData(x,y,width,height) { reads++; return buffer(width,height); } };
  const canvas = { dataset: {}, getContext: () => context2d, transferControlToOffscreen: () => ({}), replaceWith() {}, cloneNode() { return { ...this, dataset: {} }; } };
  const window = { innerWidth: 390, innerHeight: 844, PORTFOLIO: { background: { src: '/mountains.png' } }, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} };
  const context = vm.createContext({ window, document: { hidden: false, getElementById: () => canvas, createElement: () => ({ getContext: () => context2d }), addEventListener() {} },
    Image: class { constructor() { image = this; this.width = 1280; this.height = 853; } },
    Worker: useWorker ? class { constructor() { this.sent = sent; workerInstance = this; } postMessage(message) { sent.push(message); } terminate() {} } : undefined,
    OffscreenCanvas: useWorker ? class {} : undefined,
    createImageBitmap: async () => ({ close() {} }),
    Blob: class { constructor(parts) { workerCode = parts.join(''); } },
    URL: class extends URL { static createObjectURL() { return 'blob:test'; } static revokeObjectURL() {} },
    location: { href: 'https://samuelshaw.ca/' },
    performance: { now: () => 0 },
    setTimeout: fn => { timers.push(fn); return timers.length; }, clearTimeout() {},
    requestAnimationFrame: () => 1, cancelAnimationFrame() {}
  });
  vm.runInContext(source, context);
  return { sent, image, workerCode, workerInstance, reads: () => reads, draws, context2d };
}
test('worker path fetches, decodes and samples mountains away from the main thread', async () => {
  const app = setup(true);
  assert.equal(app.reads(), 0);
  assert.equal(app.image.src, undefined);
  const resize = app.sent.find(item => item.type === 'resize');
  assert.equal(resize.width, 390);
  assert.equal(app.sent.find(item => item.type === 'init').imageUrl, 'https://samuelshaw.ca/mountains.png');
  let workerReads = 0;
  const worker = vm.createContext({ self: { postMessage() {} }, performance: { now: () => 0 }, setTimeout: () => 1, clearTimeout() {},
    fetch: async () => ({ ok: true, blob: async () => ({}) }), createImageBitmap: async () => ({width:1280,height:853}),
    OffscreenCanvas: class { getContext() { return { ...app.context2d, getImageData(_, __, width, height) { workerReads++; return { data: new Uint8ClampedArray(width * height * 4) }; } }; } }
  });
  vm.runInContext(app.workerCode, worker);
  for (const message of app.sent) {
    if (message.type === 'init') message.canvas = { getContext: () => app.context2d };
    worker.self.onmessage({ data: message });
  }
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(workerReads >= 1);
  const composition = app.draws.find(args => args.length === 5);
  assert.equal(composition[2] + composition[4], resize.rows);
  assert.ok(Math.abs(composition[3]/composition[4] - 1280/853) < .01, 'valley retains its proportions');
  assert.ok(composition[1] < 0, 'phone crops into the valley');
  assert.equal(resize.columns,156);
});
test('browsers without worker support retain the image-sampling fallback', async () => {
  const app = setup(false);
  assert.ok(app.reads() >= 1);
  await app.image.onload();
  assert.ok(app.draws.length >= 1);
});

test('clouds travel above the ridge and star brightness varies below it', () => {
  const app = setup(true);
  const gradient = () => ({addColorStop() {}});
  let now = 0, nextFrame, marks;
  const ctx = {...app.context2d, createLinearGradient:gradient, createRadialGradient:gradient,
    fillRect(x,y) { if (this.globalAlpha > 0) marks.push([this.fillStyle,x,y,this.globalAlpha]); }};
  const worker = vm.createContext({self:{}, OffscreenCanvas:class {getContext(){return app.context2d;}}});
  vm.runInContext(app.workerCode, worker);
  const render = vm.runInContext('createRenderer', worker)({getContext:()=>ctx}, {
    now:()=>now, schedule(fn){nextFrame=fn;return 1;}, cancel(){nextFrame=null;}, activeInterval:16
  });
  const pixels = new Uint8ClampedArray(200*100*4);
  for(let i=200*50*4+3;i<pixels.length;i+=4) pixels[i]=255;
  render.update({type:'resize',columns:200,rows:100,width:800,pixels});
  function frame(filter) {
    marks=[]; now+=250; nextFrame();
    return marks.filter(([color])=>color===filter);
  }
  const day=frame('#fff9e9');
  assert.ok(day.length);
  for(let i=0;i<5;i++) frame();
  assert.notDeepEqual(frame('#fff9e9'),day);
  assert.equal(frame('#fff8db').length,0);
  render.update({type:'pointer',x:.5,y:.92});
  for(let i=0;i<10;i++) frame();
  assert.equal(frame('#fff9e9').length,0);
  const first=frame('#fff8db'), second=frame('#fff8db');
  assert.ok(first.length);
  assert.deepEqual(first.map(m=>m.slice(1,3)),second.map(m=>m.slice(1,3)));
  assert.notDeepEqual(first.map(m=>m[3]),second.map(m=>m[3]));
});
test('a worker image failure starts the main-thread fallback', async () => {
  const app = setup(true);
  app.workerInstance.onmessage({ data: { type: 'image-error' } });
  assert.equal(app.image.src, '/mountains.png');
  await app.image.onload();
  assert.ok(app.draws.length >= 1);
});
