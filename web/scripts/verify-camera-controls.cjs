// Exercise the actual component handlers with a deterministic pointer and resize harness.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const read = file => fs.readFileSync(path.resolve(__dirname, file), "utf8");
const compile = source => ts.transpileModule(source, { compilerOptions: {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX,
} }).outputText;
const math = {};
vm.runInNewContext(compile(read("../lib/garden-camera.ts")), { exports: math });

const hooks = [], effects = [];
let hook = 0, observer;
const captures = new Set();
const win = new EventTarget(), doc = Object.assign(new EventTarget(), { hidden: false });
const viewport = {
  clientWidth: 390, clientHeight: 600,
  getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; },
  hasPointerCapture: id => captures.has(id),
  setPointerCapture: id => captures.add(id),
  releasePointerCapture: id => captures.delete(id),
};
const element = (type, props) => ({ type, props });
const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
const react = {
  useRef(initial) { const i = hook++; return hooks[i] ??= { current: initial }; },
  useState(initial) {
    const i = hook++, slot = hooks[i] ??= { value: initial };
    return [slot.value, value => { slot.value = typeof value === "function" ? value(slot.value) : value; }];
  },
  useCallback(fn, deps) {
    const i = hook++, slot = hooks[i];
    if (!same(slot?.deps, deps)) hooks[i] = { fn, deps };
    return hooks[i].fn;
  },
  useEffect(fn, deps) {
    const i = hook++, previous = hooks[i];
    if (same(previous?.deps, deps)) return;
    effects.push(() => {
      previous?.cleanup?.();
      hooks[i] = { deps, cleanup: fn() };
    });
  },
};
const result = {};
const source = process.argv[2] ? fs.readFileSync(process.argv[2], "utf8") : read("../components/garden-viewport.tsx");
vm.runInNewContext(compile(source), {
  exports: result, window: win, document: doc,
  ResizeObserver: class { constructor(fn) { observer = fn; } observe() {} disconnect() {} },
  require(id) {
    if (id === "react") return react;
    if (id === "react/jsx-runtime") return { jsx: element, jsxs: element, Fragment: "fragment" };
    if (id === "@/lib/garden-camera") return math;
    if (id === "@/components/garden-canvas") return { GardenCanvas: "canvas" };
    if (id === "lucide-react") return new Proxy({}, { get: (_, key) => key });
    throw Error(id);
  },
});

function find(tree, check) {
  if (Array.isArray(tree)) return tree.map(item => find(item, check)).find(Boolean);
  return tree && typeof tree === "object" ? (check(tree) ? tree : find(tree.props.children, check)) : undefined;
}
let tree, region, interactive = true;
function render() {
  hook = 0;
  tree = result.GardenViewport({ garden: null, now: 0, interactive });
  region = find(tree, item => item.props.className === "garden-viewport").props;
  region.ref.current = viewport;
  for (const effect of effects.splice(0)) effect();
}
const button = label => find(tree, item => item.props["aria-label"] === label && item.type === "button");
const pointer = (id, x, y = 250) => ({ pointerId: id, pointerType: "touch", clientX: x, clientY: y, currentTarget: viewport });
const down = (id, x) => region.onPointerDown(pointer(id, x));
const move = (id, x) => region.onPointerMove(pointer(id, x));
const transform = () => region.children.props.style.transform;

render();
down(1, 170);
assert.equal(captures.size, 0, "touch at original size belongs to the browser");
assert.equal(region["data-exploring"], false);
button("Zoom in to garden").props.onClick();
render();
assert.equal(region["data-exploring"], true);
assert.match(transform(), /scale\(1\.35\)/);
down(1, 145); down(2, 245); down(3, 210);
assert.deepEqual([...captures], [1, 2], "third finger cannot replace the active pinch");
move(2, 295);
render();
assert.match(transform(), /scale\(2\.025\)/);
win.dispatchEvent(new Event("blur"));
assert.equal(captures.size, 0, "focus loss releases both pointers");
down(4, 180);
move(4, 210);
render();
assert.notEqual(transform(), "translate3d(0px, 0px, 0) scale(1)");
viewport.clientWidth = 320; observer();
assert.equal(captures.size, 0, "rotation clears stale anchors");
let prevented = false;
region.onKeyDown({ key: "Escape", preventDefault: () => { prevented = true; } });
render();
assert.ok(prevented);
assert.equal(transform(), "translate3d(0px, 0px, 0) scale(1)");
assert.equal(region["data-exploring"], false);
button("Zoom in to garden").props.onClick();
render();
down(1, 145); down(2, 245); move(2, 150);
render();
assert.equal(transform(), "translate3d(0px, 0px, 0) scale(1)", "pinch back restores the original center");
assert.equal(captures.size, 0);
button("Zoom in to garden").props.onClick();
render();
down(5, 180);
interactive = false;
render(); render(); down(6, 180);
assert.equal(captures.size, 0, "watch mode releases gestures and cannot capture a new one");
assert.equal(region["data-exploring"], false);
assert.equal(region.tabIndex, undefined);
assert.equal(button("Zoom in to garden"), undefined);
const css = read("../app/globals.css");
assert.match(css, /\.garden-viewport\{[^}]*touch-action:auto/);
assert.match(css, /\.garden-viewport\[data-exploring="true"\]\{[^}]*touch-action:none/);
console.log("PASS camera controls: browser gestures at 1x, pinch, third finger, focus loss, rotation, reset and watch mode");
