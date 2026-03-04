/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            colors: {
                planned: '#6b7280',
                onderweg: '#1d4ed8',
                bezig: '#ea580c',
                wacht: '#a16207',
                klaar: '#15803d',
            },
        },
    },
    plugins: [],
};
