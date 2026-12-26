/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    // src/farm/farm.css is written nested; older browsers need it flat.
    "tailwindcss/nesting": {},
    tailwindcss: {},
  },
};

export default config;
