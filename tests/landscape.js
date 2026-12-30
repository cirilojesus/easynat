// Móvil girado: el modal respeta los lados del área segura y el DatePicker cabe en poco alto
const assert = require('assert');
const { h, TR, act, env, lib, wait, mountSiblings } = require('./harness');
const { ThemeProvider } = lib('theme-provider');
const Modal = lib('Modal').Modal, DatePicker = lib('DatePicker').DatePicker, Text = lib('Text').Text;
const ok = msg => console.log('OK ' + msg);
const flat = n => [].concat(n.props.style || []).flat(9).filter(Boolean).reduce((o, x) => ({ ...o, ...(typeof x === 'object' ? x : {}) }), {});
let last;
// Desmonta lo anterior: en el Portal solo queda el modal que se mira
const render = async el => {
  if (last) await act(async () => last.unmount());
  await wait(60);
  await act(async () => { last = TR.create(h(ThemeProvider, null, el)) });
  await wait(60);
  return last;
};
const portal = f => env.siblingRoot.root.findAll(f);
const styles = () => portal(n => typeof n.type === 'string').map(flat);

(async () => {
  await mountSiblings();
  Object.assign(env, { windowWidth: 832, windowHeight: 384, insets: { left: 36, right: 48 } });
  const modal = async props => { await render(h(Modal, { defaultOpen: true, ...props }, h(Text, null, 'a'))); return styles(); };
  {
    const s = (await modal({}));
    assert.ok(s.some(x => x.marginLeft === 36 && x.marginRight === 48), 'la hoja deja libres los lados');
    assert.ok(!(await modal({ safeAreaLeft: false, safeAreaRight: false })).some(x => x.marginLeft === 36 || x.marginRight === 48), 'false: de borde a borde');
    const full = (await modal({ _contentStyle: { h: '100%', px: 2 } }));
    assert.ok(full.some(x => x.height === '100%' && x.paddingLeft === 44 && x.paddingRight === 56), 'a pantalla completa, solo el contenido');
    const auto = (await modal({ _contentStyle: { h: 'auto' } }));
    assert.ok(auto.some(x => x.height === 'auto' && x.maxHeight === '100%') && auto.some(x => x.paddingTop === 20), 'alto automático: no pasa de la barra de estado');
    ok('Modal: área segura a los lados y alto máximo');
  }
  const open = async () => {
    const t = await render(h(DatePicker, { type: 'calendar', placeholder: 'fecha' }));
    const press = t.root.findAll(n => typeof n.type === 'string' && n.props.onPress)[0];
    await act(async () => { press.props.onPress({}) });
    await wait(100);
    const day = portal(n => typeof n.type === 'string' && n.children.includes('15'))[0];
    assert.ok(day, 'están los días');
    // El estilo de un Pressable puede ser una función
    const look = n => flat({ props: { style: typeof n.props.style === 'function' ? n.props.style({ pressed: false }) : n.props.style } });
    let box = day;
    while (box && look(box).width !== '11%') box = box.parent;
    assert.ok(box, 'el botón del día');
    return look(box).paddingVertical;
  };
  {
    const compact = await open();
    Object.assign(env, { windowWidth: 384, windowHeight: 832, insets: {} });
    const normal = await open();
    assert.equal(normal, 10); assert.ok(compact < normal, 'girado, los días ocupan menos alto');
    ok('DatePicker: calendario compacto con el móvil girado');
  }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1) });
