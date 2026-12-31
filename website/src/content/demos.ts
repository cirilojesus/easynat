// Los ejemplos en vivo por componente: en web (npm run demos) y en el móvil (Expo Snack). Cada uno es una app entera. En inglés para los dos idiomas.
// `imports`, lo que usa además de ThemeProvider, Box y ScrollView. `full`: ocupa toda la pantalla (listas y visores), sin ScrollView
const app = (imports: string, body: string, before = '', full = false) => {
    const code = before + body;
    const hooks = ['useEffect', 'useRef', 'useState'].filter(h => code.includes(h));
    const names = ['ThemeProvider', 'Box', ...(full ? [] : ['ScrollView']), ...imports.split(', ').filter(n => n && n !== 'Box' && n !== 'ScrollView')];
    return `${hooks.length ? `import { ${hooks.join(', ')} } from 'react';\n` : ''}import { ${names.join(', ')} } from 'easynat';
${before ? `\n${before}\n` : ''}
function Demo() {
${body}
}

export default function App() {
    return (
        <ThemeProvider defaultMode="system">
            <Box flex={1} bg="background" safeArea>
                ${full ? '<Demo />' : `<ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
                    <Demo />
                </ScrollView>`}
            </Box>
        </ThemeProvider>
    );
}
`;
};

export const DEMOS: Record<string, string> = {
    'theme-provider': app('Box, Text, Button, useTheme', `    const { themes, mode, setMode } = useTheme();
    return (
        <Box variant="card" gap={3}>
            <Text variant="title">Theme: {mode}</Text>
            <Text color="text.muted">Every component follows the theme.</Text>
            <Box flexDir="row" flexWrap="wrap" gap={2}>
                {themes.map(name => (
                    <Button key={name} size="sm" variant={name === mode ? 'solid' : 'outline'} onPress={() => setMode(name)}>{name}</Button>
                ))}
            </Box>
        </Box>
    );`, `const theme = {
    ocean: { extends: 'dark', colors: { background: '#04121f', surface: '#0a2036', 'primary.100': '#22d3ee' } },
    sand: { colors: { background: '#fdf6e3', 'primary.100': '#b45309' } },
};`).replace('defaultMode="system"', 'theme={theme} defaultMode="ocean"'),
    box: app('Box, Text', `    return (
        <Box gap={3} _md={{ flexDir: 'row' }}>
            <Box variant="card row_between" _md={{ flex: 1 }}>
                <Text>Order #1024</Text>
                <Box variant="badge_sm" bg="success.100">Paid</Box>
            </Box>
            <Box p={4} rounded={3} bg="primary.100" _text={{ color: 'white' }} _md={{ flex: 1 }}>
                A column on phones, a row on wide screens
            </Box>
        </Box>
    );`),
    icon: app('Box, Icon, Text', `    return (
        <Box gap={4}>
            {['outline', 'solid', 'duotone', 'sketch', 'pixel'].map(variant => (
                <Box key={variant} variant="card row_between">
                    <Text>{variant}</Text>
                    <Box flexDir="row" gap={3}>
                        {['heart', 'star', 'home', 'search'].map(name => (
                            <Icon key={name} name={name} variant={variant} color="primary.100" size={26} />
                        ))}
                    </Box>
                </Box>
            ))}
        </Box>
    );`),
    button: app('Button', `    const save = () => new Promise(done => setTimeout(done, 1200));
    return (
        <>
            <Button loadingOnPress onPress={save} feedback={{ children: 'Saved!', colorScheme: 'success' }}>Save (async)</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="subtle" colorScheme="danger">Delete</Button>
            <Button variant="ghost" size="sm">Small ghost</Button>
        </>
    );`),
    input: app('Input', `    const [name, setName] = useState('');
    return (
        <>
            <Input label="Name" value={name} onChangeText={setName} placeholder="Ana" />
            <Input label="Email" variant="filled" keyboardType="email-address" placeholder="ana@example.com" />
            <Input label="Password" secureTextEntry />
        </>
    );`),
    select: app('Select, Text', `    const [city, setCity] = useState('mad');
    return (
        <>
            <Select
                label="City"
                value={city}
                onChange={setCity}
                options={[
                    { label: 'Madrid', value: 'mad' },
                    { label: 'Lisbon', value: 'lis' },
                    { label: 'Berlin', value: 'ber' },
                ]}
            />
            <Text color="text.muted">Value: {city}</Text>
        </>
    );`),
    slider: app('Slider, Text', `    const [volume, setVolume] = useState(40);
    return (
        <>
            <Text>Volume: {volume}</Text>
            <Slider value={volume} onChange={setVolume} />
        </>
    );`),
    'date-picker': app('DatePicker, Text', `    const [date, setDate] = useState(null);
    return (
        <>
            <DatePicker label="Date" onChange={setDate} />
            <Text color="text.muted">{date ? date.iso : 'Pick a date'}</Text>
        </>
    );`),
    alert: app('Button, showAlert', `    return (
        <>
            <Button colorScheme="success" onPress={() => showAlert('Saved', 'success')}>Success</Button>
            <Button colorScheme="danger" onPress={() => showAlert('Something went wrong', 'danger')}>Danger</Button>
            <Button variant="outline" onPress={() => showAlert('Remember to save', 'info')}>Info</Button>
        </>
    );`),
    modal: app('Button, openModal, showAlert, Text', `    const remove = async () => {
        const ok = await openModal({
            header: { children: <Text variant="h5" p={4}>Delete order?</Text> },
            children: ({ close }) => (
                <Box p={4} gap={4}>
                    <Text>This cannot be undone.</Text>
                    <Button colorScheme="danger" onPress={() => close(true)}>Delete</Button>
                </Box>
            ),
        }).result;
        if (ok) showAlert('Order deleted', 'success');
    };
    return <Button onPress={remove}>Open modal</Button>;`),
    chart: app('Box, Chart', `    return (
        <>
            <Box variant="card">
                <Chart type="line" data={[12, 28, 22, 40, 36, 58]} labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']} />
            </Box>
            <Box variant="card">
                <Chart type="column" data={[3, 6, 4, 8]} labels={['Q1', 'Q2', 'Q3', 'Q4']} />
            </Box>
        </>
    );`),
    table: app('Table', `    return (
        <Table
            data={PRODUCTS}
            selectable
            columns={[
                { key: 'name', title: 'Product', sortable: true, flex: 2 },
                { key: 'price', title: 'Price', sortable: true, align: 'right', format: v => '$' + v.toFixed(2) },
                { key: 'stock', title: 'Stock', sortable: true, align: 'right' },
            ]}
        />
    );`, `const PRODUCTS = [
    { id: 1, name: 'Keyboard', price: 89.9, stock: 12 },
    { id: 2, name: 'Mouse', price: 24.5, stock: 40 },
    { id: 3, name: 'Monitor', price: 319, stock: 5 },
    { id: 4, name: 'Headphones', price: 149, stock: 0 },
];`),
    carousel: app('Box, Carousel, Text', `    return (
        <Carousel height={180}>
            {['primary.100', 'success.100', 'danger.100'].map((bg, i) => (
                <Box key={bg} flex={1} bg={bg} rounded={3} alignItems="center" justifyContent="center">
                    <Text color="white" fontSize={32}>{i + 1}</Text>
                </Box>
            ))}
        </Carousel>
    );`),
    text: app('Text', `    return (
        <Box gap={2}>
            <Text variant="overline">Summary</Text>
            <Text variant="h3">Orders</Text>
            <Text variant="subtitle">Last 30 days</Text>
            <Text>Normal text, with a <Text fontWeight="700" color="primary.100">highlighted</Text> part.</Text>
            <Text variant="small muted">Updated 2 min ago</Text>
            <Text variant="error">That email is not valid</Text>
        </Box>
    );`),
    pressable: app('Icon, Pressable, Text', `    const [taps, setTaps] = useState(0);
    return (
        <>
            {['Invoice 0012', 'Invoice 0013'].map(name => (
                <Pressable key={name} onPress={() => setTaps(n => n + 1)} flexDir="row" alignItems="center" gap={2}
                    p={3} rounded={2} bg="surface" borderWidth={1} borderColor="border" _pressed={{ bg: 'primary.50' }}>
                    <Icon name="file" color="primary.100" />
                    <Text>{name}</Text>
                </Pressable>
            ))}
            <Text color="text.muted">Taps: {taps}</Text>
        </>
    );`),
    image: app('Image', `    return (
        <>
            <Image source={{ uri: photo(1015) }} rounded={3} />
            <Box flexDir="row" gap={2}>
                <Image source={{ uri: photo(1016) }} flex={2} h={90} resizeMode="cover" rounded={2} />
                <Image source={{ uri: photo(1018) }} flex={1} h={90} resizeMode="cover" rounded={2} />
            </Box>
            <Box flexDir="row" gap={3} alignItems="center">
                <Image source={{ uri: photo(1025) }} size={64} rounded={40} />
                <Image source={{ uri: 'https://example.com/missing.png' }} alt="No photo" size={64} rounded={2} />
            </Box>
        </>
    );`, `const photo = id => 'https://picsum.photos/id/' + id + '/600/400';`),
    'scroll-view': app('FlatList, Text', `    return (
        <FlatList
            data={ORDERS}
            keyExtractor={o => String(o.id)}
            _contentContainerStyle={{ p: 4, gap: 3 }}
            renderItem={({ item }) => (
                <Box variant="card row_between">
                    <Text fontWeight="600">Order #{item.id}</Text>
                    <Text color="text.muted">{item.total}</Text>
                </Box>
            )}
        />
    );`, `const ORDERS = Array.from({ length: 40 }, (_, i) => ({ id: 1000 + i, total: '$' + (12 + i * 3) }));`, true),
    'linear-gradient': app('EALinearGradient, Text', `    return (
        <>
            <EALinearGradient colors={[{ color: 'primary.100' }, { color: 'secondary.100' }]} angle={45} height={120} width="100%" />
            <EALinearGradient colors={[{ color: '#22c55e' }, { color: '#facc15' }, { color: '#ef4444' }]} angle={90} height={60} width="100%" />
            <Text color="text.muted">Theme colors or your own, at any angle.</Text>
        </>
    );`),
    'keyboard-avoiding-view': app('Button, Input, KeyboardAvoidingView, ScrollView, Text, useKeyboardHeight', `    const height = useKeyboardHeight();
    return (
        <KeyboardAvoidingView flex={1}>
            <Box flex={1} p={4} gap={3} justifyContent="flex-end">
                <Text color="text.muted">Keyboard: {Math.round(height)} px (on your phone)</Text>
                <Input label="Message" placeholder="Tap here" />
            </Box>
            <Box p={3}><Button>Send</Button></Box>
        </KeyboardAvoidingView>
    );`, '', true),
    'status-bar': app('Button, StatusBar, Text', `    const [dark, setDark] = useState(false);
    return (
        <>
            <StatusBar barStyle={dark ? 'dark-content' : 'light-content'} bg={dark ? 'transparent' : 'primary.100'} />
            <Text>Open it on your phone to see the status bar change.</Text>
            <Button onPress={() => setDark(d => !d)}>{dark ? 'Light icons' : 'Dark icons'}</Button>
        </>
    );`),
    portal: app('Button, Portal, Spinner, Text', `    const [saving, setSaving] = useState(false);
    const save = () => {
        setSaving(true);
        setTimeout(() => setSaving(false), 1500);
    };
    return (
        <>
            <Text>The overlay covers the whole screen, wherever you write it.</Text>
            <Button onPress={save}>Show overlay</Button>
            {saving && (
                <Portal>
                    <Box variant="overlay"><Spinner size="large" color="white" /></Box>
                </Portal>
            )}
        </>
    );`),
    'hold-button': app('HoldButton, Icon, showAlert', `    return (
        <>
            <HoldButton colorScheme="danger" icon={<Icon name="trash" />} onComplete={() => showAlert('Deleted', 'danger')}>Hold to delete</HoldButton>
            <HoldButton colorScheme="success" onComplete={() => showAlert('Confirmed', 'success')}>Hold to confirm</HoldButton>
        </>
    );`),
    'slide-button': app('showAlert, SlideButton', `    return (
        <>
            <SlideButton text="Slide to confirm order" completedText="Order confirmed!" onComplete={() => showAlert('Order confirmed', 'success')} />
            <SlideButton variant="dark" text="Slide to pay" completedText="Paid!" onComplete={() => {}} />
        </>
    );`),
    'search-input': app('SearchInput, Text', `    const [fruit, setFruit] = useState(null);
    return (
        <>
            <SearchInput data={FRUITS} _item={{ label: 'label', value: 'value' }} value={fruit} onChange={setFruit} clearable />
            <Text color="text.muted">Try "ap" or "berry"</Text>
        </>
    );`, `const FRUITS = ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry', 'Grape', 'Pineapple', 'Strawberry'].map(label => ({ label, value: label.toLowerCase() }));`),
    'checkbox-radio-switch': app('CheckBox, Radio, Switch', `    const [terms, setTerms] = useState(true);
    const [plan, setPlan] = useState('pro');
    const [news, setNews] = useState(true);
    return (
        <>
            <Box variant="card" gap={3}>
                <CheckBox label="I accept the terms" checked={terms} onChange={setTerms} />
                <CheckBox label="Large and green" size="lg" colorScheme="success" checked={terms} onChange={setTerms} />
            </Box>
            <Box variant="card" gap={3}>
                {['free', 'pro', 'team'].map(p => <Radio key={p} label={p} value={p} checked={plan === p} onChange={setPlan} />)}
            </Box>
            <Box variant="card"><Switch label="Notifications" value={news} onValueChange={setNews} /></Box>
        </>
    );`),
    form: app('Button, Control, FormGroupRef, showAlert', `    return (
        <>
            <Control formGroup={form} formControl="name" label="Name" isRequired />
            <Control formGroup={form} formControl="email" label="Email" keyboardType="email-address" isRequired />
            <Control formGroup={form} formControl="password" label="Password" isPassword isRequired />
            <Control formGroup={form} formControl="terms" isCheckBox label="I accept the terms" />
            <Button onPress={() => form.submit(
                values => showAlert('Welcome, ' + values.name, 'success'),
                () => showAlert('Check the marked fields', 'danger'),
            )}>Create account</Button>
        </>
    );`, `// [initial value, rules]
const form = new FormGroupRef({
    name: ['', { required: true, minLength: 3 }],
    email: ['', { required: true, email: true }],
    password: ['', { required: true, minLength: 6 }],
    terms: [false, { required: true }],
});`),
    label: app('Input, Label', `    return (
        <>
            <Box>
                <Label isRequired>Comment</Label>
                <Box p={3} rounded={2} borderWidth={1} borderColor="border">Your own field</Box>
            </Box>
            <Input label="On top" placeholder="Ana" />
            <Input label="Floating" isFloat />
        </>
    );`),
    spinner: app('Button, showSpinner, Spinner', `    const upload = () => {
        let progress = 0;
        const s = showSpinner({ message: 'Uploading…', progress });
        const timer = setInterval(() => {
            progress += 10;
            s.update({ progress });
            if (progress >= 100) { clearInterval(timer); s.hide(); }
        }, 200);
    };
    return (
        <>
            <Box flexDir="row" gap={5} alignItems="center">
                <Spinner />
                <Spinner size="large" color="primary.100" />
                <Spinner size="large" color="danger.100" />
            </Box>
            <Button onPress={() => showSpinner({ message: 'Connecting…', duration: 1500 })}>Full screen</Button>
            <Button variant="outline" onPress={upload}>With progress</Button>
        </>
    );`),
    'progress-bar': app('Button, ProgressBar', `    const [value, setValue] = useState(35);
    return (
        <>
            <ProgressBar progress={value} />
            <ProgressBar progress={value} color="success.100" text={value + ' of 100'} />
            <ProgressBar progress={value} color="danger.100" text={false} h={8} />
            <Button size="sm" onPress={() => setValue(v => (v >= 100 ? 0 : Math.min(v + 15, 100)))}>Add 15</Button>
        </>
    );`),
    skeleton: app('Button, Skeleton, Text', `    const [loading, setLoading] = useState(true);
    return (
        <>
            <Box variant="card">
                {loading
                    ? <Skeleton structure={[{ w: 48, h: 48, rounded: 24 }, { w: '70%', h: 14 }, { w: '40%', h: 12 }]} />
                    : <Text>Ana García · Designer</Text>}
            </Box>
            <Button variant="outline" onPress={() => setLoading(l => !l)}>{loading ? 'Finish loading' : 'Load again'}</Button>
        </>
    );`),
    menu: app('Button, Icon, Menu, showAlert', `    const pick = name => () => showAlert(name, 'info');
    return (
        <Menu trigger={({ onPress }) => <Button variant="outline" onPress={onPress}>Options</Button>}>
            <Menu.Group title="File">
                <Menu.Item label="New" onPress={pick('New')} />
                <Menu.Item label="Open" onPress={pick('Open')} />
            </Menu.Group>
            <Menu.Divider />
            <Menu placement="right" trigger={({ onPress }) => (
                <Button variant="ghost" rounded={0} justifyContent="space-between" _text={{ color: 'text' }}
                    iconRight={<Icon name="chevron-right" />} onPress={onPress}>Export as</Button>
            )}>
                <Menu.Item label="PDF" onPress={pick('PDF')} />
                <Menu.Item label="Excel" onPress={pick('Excel')} />
            </Menu>
            <Menu.Item label="Log out" _text={{ color: 'danger.100' }} onPress={pick('Log out')} />
        </Menu>
    );`),
    tooltip: app('Button, Icon, Text, Tooltip', `    return (
        <Box pt={10} gap={6} alignItems="center">
            <Tooltip label="Saved every 5 minutes">
                <Icon name="info" size={28} color="primary.100" />
            </Tooltip>
            <Tooltip label="Below, without arrow" placement="bottom" hasArrow={false} bg="primary.100" _text={{ color: 'white' }}>
                <Icon name="help-circle" size={28} />
            </Tooltip>
            <Tooltip label="Copy link" openOn="longPress">
                {t => <Button {...t} variant="outline" icon={<Icon name="copy" />}>Hold me</Button>}
            </Tooltip>
            <Text color="text.muted">Tap the icons, or hover them</Text>
        </Box>
    );`),
    collapse: app('Button, Collapse, Text', `    return (
        <Collapse trigger={props => <Button variant="outline" {...props}>See details</Button>}>
            <Box p={3} gap={2}>
                <Text fontWeight="600">Order #1024</Text>
                <Text color="text.muted">Two keyboards and one mouse. Delivery on Friday.</Text>
            </Box>
        </Collapse>
    );`),
    accordion: app('Accordion, Button, Text', `    return (
        <Accordion defaultIndex={0}>
            {QUESTIONS.map(q => (
                <Accordion.Item key={q.title} trigger={props => <Button variant="subtle" mb={1} {...props}>{q.title}</Button>}>
                    <Text p={3}>{q.answer}</Text>
                </Accordion.Item>
            ))}
        </Accordion>
    );`, `const QUESTIONS = [
    { title: 'When does it arrive?', answer: 'In two or three working days.' },
    { title: 'Can I return it?', answer: 'Yes, you have 30 days.' },
    { title: 'How do I pay?', answer: 'By card or bank transfer.' },
];`),
    stagger: app('Button, Stagger, Text', `    const [visible, setVisible] = useState(true);
    return (
        <>
            <Button onPress={() => setVisible(v => !v)}>{visible ? 'Hide' : 'Show'}</Button>
            <Stagger visible={visible} preset="fadeUp" staggerDelay={80} gap={3}>
                {['One', 'Two', 'Three', 'Four'].map(name => (
                    <Box key={name} variant="card"><Text>{name}</Text></Box>
                ))}
            </Stagger>
        </>
    );`),
    breadcrumbs: app('Breadcrumbs, Icon', `    return (
        <Box gap={5}>
            <Breadcrumbs items={[{ label: 'Home', icon: <Icon name="home" size={14} />, onPress: go }, { label: 'Shop', onPress: go }, { label: 'Shoes' }]} />
            <Breadcrumbs items={PATH} maxItems={3} separator="slash" />
            <Breadcrumbs variant="chips" items={PATH.slice(0, 3)} />
            <Breadcrumbs variant="arrows" items={PATH.slice(0, 3)} />
        </Box>
    );`, `const go = () => {};
const PATH = [{ label: 'Home', onPress: go }, { label: 'Clothes', onPress: go }, { label: 'Men', onPress: go }, { label: 'Shoes' }];`),
    filter: app('Filter, filterData, Table', `    const [filters, setFilters] = useState({});
    return (
        <>
            <Filter fields={FIELDS} onChange={setFilters} />
            <Table data={filterData(ORDERS, filters, FIELDS)} columns={[
                { key: 'customer', title: 'Customer', flex: 2 },
                { key: 'status', title: 'Status' },
                { key: 'total', title: 'Total', align: 'right', format: v => '$' + v },
            ]} />
        </>
    );`, `const ORDERS = [
    { id: 1, customer: 'Ana', status: 'paid', total: 120 },
    { id: 2, customer: 'Luis', status: 'pending', total: 45 },
    { id: 3, customer: 'Marta', status: 'paid', total: 310 },
    { id: 4, customer: 'Andrew', status: 'pending', total: 80 },
];
const FIELDS = [
    { name: 'customer', type: 'text', placeholder: 'Search a customer…' },
    { name: 'status', type: 'select', label: 'Status', options: [{ label: 'Paid', value: 'paid' }, { label: 'Pending', value: 'pending' }] },
];`),
    'async-list': app('AsyncList, ListStore, Text', `    return (
        <AsyncList
            store={orders}
            skeleton
            _contentContainerStyle={{ p: 4, gap: 3 }}
            renderItem={({ item }) => <Box variant="card"><Text>{item.name}</Text></Box>}
        />
    );`, `// It loads the next page as you scroll. Here fetch is made up: put your API
const orders = new ListStore({
    pageSize: 15,
    keyField: 'id',
    fetch: async ({ page, pageSize }) => {
        await new Promise(done => setTimeout(done, 700));
        const first = (page - 1) * pageSize;
        return { data: Array.from({ length: pageSize }, (_, i) => ({ id: first + i, name: 'Order ' + (first + i + 1) })), total: 60 };
    },
});`, true),
    'render-html': app('RenderHTML', `    return (
        <RenderHTML
            html={HTML}
            scroll={false}
            collapsedHeight={110}
            tagsStyles={{ h2: { color: 'primary.100' } }}
        />
    );`, `const HTML = \`
<h2>Mechanical keyboard</h2>
<p>With <b>quiet</b> switches and <i>white</i> light. <a href="https://easynat.web.app">See more</a></p>
<ul><li>Wireless</li><li>Up to 40 hours</li><li>USB-C</li></ul>
<blockquote>The best one I have had.</blockquote>
<p>It includes a cable, a wrist rest and spare keys.</p>\`;`),
    'rich-text-editor': app('RichTextEditor, Text', `    const [text, setText] = useState('');
    return (
        <>
            <RichTextEditor defaultValue="<p>Write <b>here</b>…</p>" minHeight={160} onChange={(html, plain) => setText(plain)} />
            <Text color="text.muted">{text.length} characters</Text>
        </>
    );`),
    'read-more': app('ReadMore', `    return (
        <>
            <Box variant="card"><ReadMore numberOfLines={3}>{TEXT}</ReadMore></Box>
            <Box variant="card"><ReadMore numberOfLines={3} triggerPlacement="inline">{TEXT}</ReadMore></Box>
            <Box variant="card"><ReadMore fade fadeColor="surface" triggerAlign="center">{TEXT}</ReadMore></Box>
        </>
    );`, `const TEXT = 'This keyboard has quiet switches, white light and a battery that lasts up to forty hours. It connects by cable or without one, to three devices at a time, and you can change every key. In the box you will find a USB-C cable, a wrist rest and spare keys for Mac and Windows, with a two-year warranty.';`),
    'image-viewer': app('Button, ImageViewer, openImageViewer', `    return (
        <>
            <ImageViewer images={PHOTOS} h={260} />
            <Button onPress={() => openImageViewer(PHOTOS, { indicator: 'thumbnails' })}>Full screen</Button>
        </>
    );`, `const PHOTOS = [1015, 1016, 1018].map(id => 'https://picsum.photos/id/' + id + '/900/600');`),
    'image-editor': app('Button, Image, openImageEditor', `    const [photo, setPhoto] = useState('https://picsum.photos/id/1015/900/600');
    const edit = async () => {
        const result = await openImageEditor(photo);
        if (result) setPhoto(result.dataUri);
    };
    return (
        <>
            <Image source={{ uri: photo }} rounded={3} />
            <Button onPress={edit}>Edit photo</Button>
        </>
    );`),
    'pdf-viewer': app('PDFViewer', `    return <PDFViewer source={{ uri: PDF }} />;`, `const PDF = 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf';`, true),
    watermark: app('Button, Image, watermarkImage', `    const [photo, setPhoto] = useState(PHOTO);
    const corner = async () => setPhoto((await watermarkImage(PHOTO, { text: 'Ana García', date: true })).dataUri);
    const tile = async () => setPhoto((await watermarkImage(PHOTO, { text: 'SAMPLE', position: 'tile', color: '#ffffff88', bold: true })).dataUri);
    return (
        <>
            <Image source={{ uri: photo }} rounded={3} />
            <Button onPress={corner}>Name and date</Button>
            <Button variant="outline" onPress={tile}>Repeated text</Button>
        </>
    );`, `const PHOTO = 'https://picsum.photos/id/1016/900/600';`),
};
