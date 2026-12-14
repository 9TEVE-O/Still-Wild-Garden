const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(process.argv[2] || 'components/ambient-sky.tsx', 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
});

function mount(initialReduced = false) {
  const events = new EventTarget(), reduce = Object.assign(new EventTarget(), { matches: initialReduced });
  const frames = new Map();
  let nextId = 0, paints = 0, resize, cleanup, disconnected = false;
  const context = {
    clearRect() { paints++; }, fillRect() {}, save() {}, restore() {}, setTransform() {},
  };
  const canvas = { clientWidth: 390, clientHeight: 560, getContext: () => context };
  const document = { hidden: false, addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events) };
  class ResizeObserver {
    constructor(callback) { resize = callback; }
    observe(el) { assert.equal(el, canvas); }
    disconnect() { disconnected = true; }
  }
  const exports = {};
  vm.runInNewContext(outputText, {
    exports, document, ResizeObserver, devicePixelRatio: 3,
    performance: { now: () => 100 }, matchMedia: () => reduce,
    requestAnimationFrame(callback) { frames.set(++nextId, callback); return nextId; },
    cancelAnimationFrame(id) { frames.delete(id); },
    require(id) {
      if (id === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }) };
      if (id === 'react') return { useRef: () => ({ current: canvas }), useEffect: callback => { cleanup = callback(); } };
      throw new Error('Unexpected import: ' + id);
    },
  }, { filename: 'ambient-sky.tsx' });
  return {
    element: exports.AmbientSky(), canvas, frames, paints: () => paints, resize: () => resize(),
    hide(value) { document.hidden = value; events.dispatchEvent(new Event('visibilitychange')); },
    motion(value) { reduce.matches = value; reduce.dispatchEvent(new Event('change')); },
    tick(time) {
      const current = [...frames.values()];
      frames.clear();
      for (const callback of current) callback(time);
    },
    unmount() { cleanup(); assert.ok(disconnected); },
  };
}

const sky = mount();
assert.equal(sky.element.props['aria-hidden'], 'true');
assert.equal(sky.canvas.width, 780, 'backing pixel ratio capped at two');
assert.equal(sky.frames.size, 1, 'one initial loop');
sky.hide(true);
assert.equal(sky.frames.size, 0, 'hiding cancels queued animation');
sky.hide(false);
sky.hide(false);
assert.equal(sky.frames.size, 1, 'repeated visibility events do not stack loops');
sky.tick(150);
assert.equal(sky.frames.size, 1, 'exactly one continuation frame');
sky.motion(true);
assert.equal(sky.frames.size, 0, 'enabling reduced motion stops animation');
const still = sky.paints();
sky.canvas.clientWidth = 320;
sky.resize();
assert.equal(sky.canvas.width, 640);
assert.equal(sky.paints(), still + 1, 'reduced-motion resize repaints the cleared canvas');
sky.motion(false);
assert.equal(sky.frames.size, 1);
sky.unmount();
sky.hide(false);
sky.motion(false);
assert.equal(sky.frames.size, 0, 'unmount removes listeners and pending frames');
const reduced = mount(true);
assert.equal(reduced.frames.size, 0);
assert.equal(reduced.paints(), 1, 'first reduced-motion display is not blank');
reduced.unmount();
console.log('PASS: decorative canvas lifecycle, DPR, hidden tab, reduced motion, resize and cleanup');
