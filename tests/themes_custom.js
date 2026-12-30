// Temas propios además de light y dark: herencia (extends), recordar el elegido, colorScheme y toggleTheme
const assert = require('assert');
const { h, TR, act, lib, wait } = require('./harness');
const { ThemeProvider, useTheme } = lib('theme-provider');
const { theme: libTheme, DARK_COLORS, COLORS_THEME } = lib('theme');
const { mergeTheme, getColorScheme } = lib('utils/helpers');
const AsyncStorage = require('@react-native-async-storage/async-storage').default;
const ok = msg => console.log('OK ' + msg);

const themes = {
  light: { colors: { 'primary.100': '#0EA5E9' }, fontFamily: 'Inter', components: { Button: { rounded: 2 } } },
  dark: { colors: { surface: '#111111' } },
  ocean: { extends: 'dark', colors: { background: '#001122' } },
  abyss: { extends: 'ocean', colors: { surface: '#000011' } },
  sand: { colors: { background: '#fdf6e3' } },
};

(async () => {
  {
    const m = mergeTheme(libTheme, themes);
    assert.equal(m.ocean.colors.background, '#001122'); assert.equal(m.ocean.colors.surface, '#111111', 'lo de tu dark');
    assert.equal(m.ocean.colors.text, DARK_COLORS.text); assert.equal(m.ocean.colors['primary.100'], '#0EA5E9');
    assert.equal(m.ocean.fontFamily, 'Inter'); assert.equal(m.ocean.components.Button.rounded, 2);
    assert.equal(m.abyss.colors.background, '#001122'); assert.equal(m.abyss.colors.surface, '#000011');
    assert.equal(m.sand.colors.text, COLORS_THEME.text, 'sin extends parte de light');
    assert.ok(!('extends' in m.ocean)); assert.ok(m.ocean.shadows[1]);
    assert.equal(m.dark.colors.background, DARK_COLORS.background, 'el padre no cambia');
    ok('extends: hereda de dark, de otro propio o de light');
    const odd = mergeTheme(libTheme, { a: { extends: 'b' }, b: { extends: 'a', colors: { x: '#1' } }, c: { extends: 'nada' } });
    assert.equal(odd.a.colors.text, COLORS_THEME.text); assert.equal(odd.c.colors.text, COLORS_THEME.text);
    assert.equal(getColorScheme('a', { a: { extends: 'b' }, b: { extends: 'a' } }), 'light');
    assert.equal(getColorScheme('abyss', themes), 'dark');
    ok('extends en círculo o a un tema que no existe: parte de light, sin colgarse');
  }
  let ctx; const Spy = () => { ctx = useTheme(); return null; };
  const mount = async props => { let t; await act(async () => { t = TR.create(h(ThemeProvider, { theme: themes, ...props }, h(Spy))) }); await wait(20); return t; };
  {
    await AsyncStorage.removeItem('@app_theme');
    await mount();
    assert.deepEqual(ctx.themes, ['light', 'dark', 'ocean', 'abyss', 'sand']);
    await act(async () => ctx.setMode('ocean')); await wait(5);
    assert.equal(ctx.mode, 'ocean'); assert.equal(ctx.colorScheme, 'dark'); assert.equal(ctx.theme.colors.background, '#001122');
    await mount();
    assert.equal(ctx.mode, 'ocean', 'se recuerda al volver a abrir');
    ok('setMode con un tema propio: se ve, da su colorScheme y se recuerda');
    await act(async () => ctx.toggleTheme()); assert.equal(ctx.mode, 'light', 'desde uno oscuro, a claro');
    await act(async () => { ctx.toggleTheme(); ctx.toggleTheme(); ctx.toggleTheme() }); assert.equal(ctx.mode, 'dark', 'varias seguidas');
    await act(async () => ctx.setMode('sand')); await act(async () => ctx.toggleTheme()); assert.equal(ctx.mode, 'dark', 'desde uno claro, a oscuro');
    ok('toggleTheme desde un tema propio');
    await AsyncStorage.setItem('@app_theme', 'borrado');
    await mount({ defaultMode: 'sand' });
    assert.equal(ctx.mode, 'sand', 'el guardado ya no existe: defaultMode');
    ok('un tema guardado que ya no existe usa defaultMode');
  }
  console.log('TODO OK');
})().catch(e => { console.error('FALLO', e); process.exit(1); });
