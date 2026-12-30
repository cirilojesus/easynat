// Props por tamaño de pantalla (_xs … _xxl), useBreakpoint y Icon
const assert = require('assert');
const { React, h, TR, act, env, host, lib, wait } = require('./harness');
const { ThemeProvider, useBreakpoint, useBreakpointValue } = lib('theme-provider');
const { getBreakpoint } = lib('utils/breakpoints');
const AsyncStorage = require('@react-native-async-storage/async-storage').default;
const L = n => lib(n)[n];
const ok = msg => console.log('OK ' + msg);
const flat = n => [].concat(n.props.style || []).flat(9).filter(Boolean).reduce((o, x) => ({ ...o, ...(typeof x === 'object' ? x : {}) }), {});
const Box = L('Box'), Text = L('Text'), Button = L('Button'), Icon = L('Icon');

const tree = (el, theme) => h(ThemeProvider, { theme }, el);
const render = async (width, el, theme) => { env.windowWidth = width; await AsyncStorage.removeItem('@app_theme'); let t; await act(async () => { t = TR.create(tree(el, theme)) }); await wait(10); return t; };
const find = (t, type, id = 'x') => t.root.findAll(n => n.type === type && n.props.testID === id)[0];

(async () => {
  {
    assert.deepEqual([0, 575, 576, 768, 992, 1200, 1400, 5000].map(w => getBreakpoint(w)), ['xs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl', 'xxl']);
    assert.equal(getBreakpoint(650, { md: 600 }), 'md');
    ok('getBreakpoint: límites y anchos propios');
  }
  {
    const el = h(Box, { testID: 'x', p: 2, _md: { p: 4, bg: 'danger.100' }, _sm: { p: 3, m: 1 }, _xl: { p: 6 } });
    const at = async w => flat(find(await render(w, el), 'View'));
    assert.equal((await at(400)).padding, 8); assert.equal((await at(600)).padding, 12);
    const md = await at(800);
    assert.equal(md.padding, 16); assert.equal(md.margin, 4, '_sm sigue valiendo en md'); assert.ok(md.backgroundColor);
    assert.equal((await at(1000)).padding, 16, 'lg usa lo de md'); assert.equal((await at(1300)).padding, 24);
    const node = find(await render(800, el), 'View');
    assert.ok(!Object.keys(node.props).some(k => /^_(xs|sm|md|lg|xl|xxl)$/.test(k)), 'no llegan al nativo');
    ok('_xs … _xxl: desde su ancho hacia arriba, acumuladas y sin importar el orden');
  }
  {
    const t = await render(800, h(Box, { testID: 'x', variant: 'card', _md: { variant: 'row', _text: { fontSize: 30 } } }, 'hola'));
    const s = flat(find(t, 'View'));
    assert.equal(s.flexDirection, 'row'); assert.equal(s.borderWidth, undefined, 'variant se reemplaza');
    assert.equal(flat(t.root.findAll(n => n.type === 'Text')[0]).fontSize, 30);
    const nested = await render(800, h(Text, { testID: 'x', fontSize: 10, _android: { _md: { fontSize: 22 } } }, 'a'));
    assert.equal(flat(find(nested, 'Text')).fontSize, 22, 'dentro de _android');
    const height = async w => flat((await render(w, h(Button, { testID: 'x', size: 'sm', _md: { size: 'xl' } }, 'a'))).root.findAll(n => n.type === 'Text')[0]).fontSize;
    assert.ok(await height(800) > await height(400), 'size por tamaño de pantalla');
    ok('variant, size, _text y dentro de _android');
  }
  {
    const theme = { light: { breakpoints: { md: 600 }, components: { Box: { p: 1, _md: { p: 5 }, variants: { panel: { m: 1, _md: { m: 6 } } } } } } };
    const s = flat(find(await render(650, h(Box, { testID: 'x', variant: 'panel' }), theme), 'View'));
    assert.equal(s.padding, 20); assert.equal(s.margin, 24);
    assert.equal(flat(find(await render(650, h(Box, { testID: 'x', p: 2 }), theme), 'View')).padding, 8, 'tus props ganan al _md del tema');
    ok('en el tema (components y variantes) y con breakpoints propios');
  }
  {
    let renders = 0, seen;
    const Spy = React.memo(() => { renders++; seen = [useBreakpoint(), useBreakpointValue({ xs: 1, md: 3 })]; return null });
    const spy = h(Spy);
    const t = await render(400, spy);
    assert.deepEqual(seen, ['xs', 1]); const before = renders;
    const theme = undefined;
    env.windowWidth = 450; await act(async () => t.update(tree(spy, theme))); assert.equal(renders, before, 'mismo tamaño: no se repinta');
    env.windowWidth = 1000; await act(async () => t.update(tree(spy, theme))); assert.deepEqual(seen, ['lg', 3]);
    ok('useBreakpoint y useBreakpointValue: solo repintan al cambiar de tamaño');
  }
  {
    const warns = []; const orig = console.warn; console.warn = m => warns.push(m);
    const icon = async props => (await render(800, h(Icon, { testID: 'x', ...props }))).root.findAll(n => n.type === 'Icon' && n.props.testID === 'x')[0].props;
    let p = await icon({ name: 'heart', color: 'danger.100', secondaryColor: 'primary.100', variant: 'duotone', ml: 2, _md: { size: 40 } });
    assert.equal(p.color, '#c25757ff'); assert.equal(p.secondaryColor, '#4F46E5'); assert.equal(p.variant, 'duotone'); assert.equal(p.size, 40);
    assert.equal(flat({ props: p }).marginLeft, 8); assert.equal(p.ml, undefined);
    p = await icon({ name: 'heart' }); assert.equal(p.size, 18); assert.equal(p.color, '#0F0F0F', 'el color del texto');
    assert.equal(warns.length, 0, String(warns));
    const Feather = host('Feather');
    const f = find(await render(400, h(Icon, { testID: 'x', as: Feather, name: 'feather', color: 'danger.100' })), 'Feather').props;
    assert.equal(f.name, 'feather'); assert.equal(f.color, '#c25757ff'); assert.equal(f.size, 18); assert.equal(warns.length, 0);
    await icon({ as: 'Feather', name: 'heart' }); await icon({ as: 'Feather', name: 'heart' }); await icon({ name: 'no-existe' });
    assert.equal(warns.length, 2, 'as="Feather" avisa una vez; nombre desconocido, otra');
    console.warn = orig;
    ok('Icon: youricons, colores del tema, familias con as={…} y avisos');
  }
  console.log('TODO OK');
})().catch(e => { console.error('FALLO', e); process.exit(1); });
