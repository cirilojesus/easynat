// Los ejemplos en vivo por componente: en web (npm run demos) y en el móvil (Expo Snack). Cada uno es una app entera. En inglés para los dos idiomas.
const app = (imports: string, body: string, before = '') => `${before.includes('useState') || body.includes('useState') ? "import { useState } from 'react';\n" : ''}import { ThemeProvider, Box, ScrollView, ${imports.replace(/^Box, /, '')} } from 'easynat';
${before ? `\n${before}\n` : ''}
function Demo() {
${body}
}

export default function App() {
    return (
        <ThemeProvider>
            <Box flex={1} bg="background" safeArea>
                <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
                    <Demo />
                </ScrollView>
            </Box>
        </ThemeProvider>
    );
}
`;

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
};`).replace('<ThemeProvider>', '<ThemeProvider theme={theme} defaultMode="ocean">'),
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
};
