/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f7f8',
          100: '#cceff1',
          200: '#99dfe3',
          300: '#66cfd5',
          400: '#33bfc7',
          500: '#00777E',
          600: '#006069',
          700: '#004851',
          800: '#003036',
          900: '#00181b',
        },
        activus: {
          teal: '#00777E',
          lightTeal: '#7ED3EF',
          cream: '#F5F5DC',
          darkGray: '#2c3e50',
        },
      },
    },
  },
  plugins: [],
}
