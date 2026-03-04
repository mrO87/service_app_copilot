export const statusStyles = {
    Gepland: { label: 'Gepland', color: 'planned', border: 'border-planned' },
    Onderweg: { label: 'Onderweg', color: 'onderweg', border: 'border-onderweg' },
    Bezig: { label: 'Bezig', color: 'bezig', border: 'border-bezig' },
    'Wacht op onderdelen': { label: 'Wacht op onderdelen', color: 'wacht', border: 'border-wacht' },
    Klaar: { label: 'Klaar', color: 'klaar', border: 'border-klaar' },
};

export const technician = {
    id: 'tech-1',
    name: 'Olivier Bossuyt',
    role: 'technieker',
    phone: '+32 470 11 22 33',
    currentPosition: { lat: 51.2194, lng: 4.4025 },
};

export const customers = [
    {
        id: 'cust-1',
        name: 'Brasserie De Kroon',
        city: 'Antwerpen',
        address: 'Grote Markt 10, 2000 Antwerpen',
        vat: 'BE0476.123.456',
        contact: 'Tom Van der Velde',
        phone: '+32 3 222 11 34',
        email: 'tom@dekroon.be',
        language: 'NL',
    },
    {
        id: 'cust-2',
        name: 'Hotel Ter Groene Poorte',
        city: 'Brugge',
        address: 'Hoefijzerlaan 18, 8000 Brugge',
        vat: 'BE0419.889.123',
        contact: 'Els Devriendt',
        phone: '+32 50 44 55 66',
        email: 'techniek@tergroenepoorte.be',
        language: 'NL/FR',
    },
    {
        id: 'cust-3',
        name: 'Restaurant Flavor',
        city: 'Gent',
        address: 'Korenmarkt 7, 9000 Gent',
        vat: 'BE0781.654.320',
        contact: 'Nadia Mertens',
        phone: '+32 9 333 00 91',
        email: 'service@flavorgent.be',
        language: 'NL',
    },
    {
        id: 'cust-4',
        name: "Frituur 't Hoekje",
        city: 'Mechelen',
        address: 'Bruul 54, 2800 Mechelen',
        vat: 'BE0523.778.999',
        contact: 'Koen Diels',
        phone: '+32 15 44 21 20',
        email: 'koen@thoekje.be',
        language: 'NL',
    },
];

export const devices = [
    {
        id: 'dev-1',
        customerId: 'cust-1',
        brand: 'Electrolux',
        model: 'EVO',
        serial: 'EVO-ANT-22014',
        installationDate: '2019-03-10',
        warrantyExpiry: '2027-03-10',
    },
    {
        id: 'dev-2',
        customerId: 'cust-2',
        brand: 'Rational',
        model: 'SCC WE 61',
        serial: 'RAT-BRU-11009',
        installationDate: '2018-09-15',
        warrantyExpiry: '2026-09-15',
    },
    {
        id: 'dev-3',
        customerId: 'cust-3',
        brand: 'MKN',
        model: 'FlexiChef',
        serial: 'MKN-GEN-77411',
        installationDate: '2020-11-20',
        warrantyExpiry: '2028-11-20',
    },
    {
        id: 'dev-4',
        customerId: 'cust-4',
        brand: 'Electrolux',
        model: 'RCDR2M20',
        serial: 'ELE-MEC-66102',
        installationDate: '2021-06-01',
        warrantyExpiry: '2029-06-01',
    },
    {
        id: 'dev-5',
        customerId: 'cust-1',
        brand: 'Zanussi',
        model: 'GreenGenius',
        serial: 'ZAN-ANT-92831',
        installationDate: '2022-01-06',
        warrantyExpiry: '2030-01-06',
    },
];

export const interventionHistory = {
    'dev-1': [
        {
            date: '2025-11-13',
            technician: 'Olivier Bossuyt',
            issue: 'Koelvermogen te laag',
            parts: 'Filterdroger vervangen',
            duration: '1u20',
        },
    ],
    'dev-2': [
        {
            date: '2025-10-08',
            technician: 'Olivier Bossuyt',
            issue: 'Foutcode E12 verwarming',
            parts: 'Element gecontroleerd, geen vervanging',
            duration: '2u00',
        },
    ],
    'dev-3': [],
    'dev-4': [
        {
            date: '2025-12-18',
            technician: 'Olivier Bossuyt',
            issue: 'Lek in leiding',
            parts: 'Koppeling 3/8 vervangen',
            duration: '1u10',
        },
    ],
    'dev-5': [],
};

export const partsCatalog = [
    { code: 'ELX-4452', description: 'Condensorventilator 230V', stock: 4, price: 188.5 },
    { code: 'RAT-1118', description: 'Temperatuursensor PT1000', stock: 9, price: 42.0 },
    { code: 'MKN-9821', description: 'Afdichtring set deur', stock: 12, price: 36.75 },
    { code: 'ZAN-3320', description: 'Filterdroger 1/4', stock: 7, price: 24.95 },
];

export const initialInterventions = [
    {
        id: 'int-20260218-001',
        sequence: 1,
        customerId: 'cust-1',
        deviceId: 'dev-1',
        date: '2026-02-18',
        plannedTime: '08:00',
        durationMin: 90,
        driveToNextMin: 40,
        status: 'Onderweg',
        travelDistanceKm: 34,
        problem: 'Koelcel haalt setpoint niet',
        arrivalTime: '',
        workStartTime: '',
        workEndTime: '',
    },
    {
        id: 'int-20260218-002',
        sequence: 2,
        customerId: 'cust-2',
        deviceId: 'dev-2',
        date: '2026-02-18',
        plannedTime: '10:15',
        durationMin: 120,
        driveToNextMin: 55,
        status: 'Gepland',
        travelDistanceKm: 88,
        problem: 'Stoomfunctie zonder druk',
        arrivalTime: '',
        workStartTime: '',
        workEndTime: '',
    },
    {
        id: 'int-20260218-003',
        sequence: 3,
        customerId: 'cust-3',
        deviceId: 'dev-3',
        date: '2026-02-18',
        plannedTime: '13:30',
        durationMin: 105,
        driveToNextMin: 30,
        status: 'Bezig',
        travelDistanceKm: 51,
        problem: 'Onregelmatige opwarming ketel',
        arrivalTime: '13:20',
        workStartTime: '13:32',
        workEndTime: '',
    },
    {
        id: 'int-20260218-004',
        sequence: 4,
        customerId: 'cust-4',
        deviceId: 'dev-4',
        date: '2026-02-18',
        plannedTime: '16:00',
        durationMin: 75,
        driveToNextMin: 0,
        status: 'Wacht op onderdelen',
        travelDistanceKm: 23,
        problem: 'Compressor start niet op',
        arrivalTime: '16:05',
        workStartTime: '16:12',
        workEndTime: '',
    },
];

export const weekTemplate = {
    '2026-02-16': [
        { id: 'w-1', customer: 'Brasserie De Kroon', time: '08:00', status: 'Klaar', hours: 1.5 },
        { id: 'w-2', customer: 'Restaurant Flavor', time: '11:00', status: 'Klaar', hours: 2.0 },
    ],
    '2026-02-17': [
        { id: 'w-3', customer: 'Hotel Ter Groene Poorte', time: '09:30', status: 'Klaar', hours: 1.75 },
    ],
    '2026-02-18': [],
    '2026-02-19': [
        { id: 'w-4', customer: "Frituur 't Hoekje", time: '10:15', status: 'Gepland', hours: 1.5 },
    ],
    '2026-02-20': [
        { id: 'w-5', customer: 'Brasserie De Kroon', time: '14:30', status: 'Gepland', hours: 2.5 },
    ],
};

export const backlogActions = [
    { id: 'b-1', label: 'Opvolgbezoek temperatuurlogger Flavor', priority: 'Normaal' },
    { id: 'b-2', label: 'Dringend: defecte ventilator De Kroon', priority: 'Dringend' },
];

export const documentLinks = {
    exploded: 'https://drive.google.com/mock/exploded-view.pdf',
    elektrisch: 'https://drive.google.com/mock/schema.pdf',
    handleiding: 'https://drive.google.com/mock/handleiding.pdf',
    service: 'https://drive.google.com/mock/service-manual.pdf',
};
