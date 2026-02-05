/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx}',
    './src/app/components/**/*.{js,ts,jsx,tsx}',
    './src/app/shared/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        "primary-color": "#127285",
        "disbaled-color": "#E5E7EB"
      },
      boxShadow: {
        'card-shadow': "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px"
      }
    },
  },
  plugins: [],
}
