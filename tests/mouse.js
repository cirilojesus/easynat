// Web con ratón: Select y DatePicker junto a su campo, modales centrados en pantallas anchas y tooltips al pasar por encima
const assert = require('assert');
const { h, TR, act, RN, env, lib, wait, mountSiblings, texts } = require('./harness');
const ok = msg => console.log('OK ' + msg);
const flat = s => Object.assign({}, ...[].concat(s).flat(9).filter(Boolean));

(async () => {
  await mountSiblings();
  const { Select, DatePicker, Modal, Tooltip } = lib('index');
  RN.Platform.OS = 'web';
  let mouse = true;
  globalThis.matchMedia = () => ({ matches: mouse });
  globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};
  const render = async el => { let t; await act(async () => { t = TR.create(el) }); return t };
  const target = (top, focus) => ({ focus, getBoundingClientRect: () => ({ left: 20, top, bottom: top + 40, width: 300 }) });
  // El panel es el AnimatedView con overflow hidden, esté donde esté pintado
  const panel = t => [t, env.siblingRoot].filter(Boolean).flatMap(x => x.root.findAll(n => n.type === 'AnimatedView')).map(n => [n, flat(n.props.style)]).filter(([, s]) => s.overflow === 'hidden').at(-1);
  const field = t => t.root.findAll(n => n.type === 'Pressable' && n.props.onLayout)[0];
  const layout = (n, height, tgt) => act(async () => n.props.onLayout({ nativeEvent: { layout: { height }, target: tgt } }));

  for (const [name, make] of [
    ['Select', () => h(Select, { label: 'Ciudad', options: [{ label: 'Madrid', value: 1 }] })],
    ['DatePicker', () => h(DatePicker, { label: 'Fecha' })],
  ]) {
    let t = await render(make());
    await layout(field(t), 40, target(100));
    await act(async () => field(t).props.onPress({})); await wait(40);
    let [node, s] = panel(t);
    assert.equal(s.position, 'absolute', name + ': desplegable');
    assert.equal(s.top, 144, name + ': debajo del campo');
    assert.equal(s.left, 20);
    await act(async () => t.unmount()); await wait(40);
    t = await render(make());
    // Sin sitio debajo: encima
    await layout(field(t), 40, target(700));
    await act(async () => field(t).props.onPress({})); await wait(40);
    await layout(panel(t)[0], 300);
    s = panel(t)[1];
    assert.equal(s.bottom, 104, name + ': encima si no cabe debajo'); assert.equal(s.top, undefined);
    await act(async () => t.unmount()); await wait(40);
    // Navegador del móvil: la hoja de siempre
    mouse = false;
    t = await render(make());
    await layout(field(t), 40, target(100));
    await act(async () => field(t).props.onPress({})); await wait(40);
    assert.notEqual(panel(t)[1].position, 'absolute', name + ': sin ratón, hoja');
    await act(async () => t.unmount()); await wait(40);
    mouse = true;
  }
  ok('Select y DatePicker: junto al campo con ratón, encima si no cabe, y hoja sin ratón');

  for (const [w, centered] of [[1200, true], [400, false]]) {
    env.windowWidth = w;
    const t = await render(h(Modal, { defaultOpen: true }, 'hola'));
    await wait(40);
    assert.equal(panel(t)[1].alignSelf === 'center', centered);
    await act(async () => t.unmount()); await wait(40);
  }
  env.windowWidth = undefined;
  ok('Modal centrado solo en pantallas anchas');

  const changes = [];
  const t = await render(h(Tooltip, { label: 'Ayuda', duration: 30, onOpenChange: v => changes.push(v) }, 'i'));
  const trigger = t.root.findAll(n => n.type === 'View' && n.props.onMouseEnter)[0];
  await act(async () => trigger.props.onMouseEnter()); await wait(60);
  assert.deepEqual(changes, [true], 'con el ratón encima no se cierra solo');
  await act(async () => trigger.props.onMouseLeave());
  assert.deepEqual(changes, [true, false]);
  await act(async () => t.unmount()); await wait(40);
  ok('Tooltip al pasar el ratón');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1) });
