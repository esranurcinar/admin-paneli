import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
                // Vitrin yazı tipleri (npm @fontsource ile projeye gömülü)
                display: ['"Bricolage Grotesque Variable"', ...defaultTheme.fontFamily.sans],
                body: ['"Instrument Sans Variable"', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                // Vitrin paleti
                pine: { DEFAULT: '#1F4D3A', dark: '#163829', light: '#E4ECE6' },
                mustard: { DEFAULT: '#F2C230', light: '#FBF0C9' },
                mist: '#F2F3F0',
                ink: '#1B1F24',
                line: '#DCDFD8',
            },
        },
    },

    plugins: [forms],
};
