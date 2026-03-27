/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
      },
      // 参考58同城风格的最大宽度
      maxWidth: {
        'page': '1200px',      // 主内容区最大宽度
        'page-wide': '1400px', // 宽屏内容区
      },
      // 最小高度设置
      minHeight: {
        'page': 'calc(100vh - 112px)',  // 页面最小高度（减去header和footer）
        'content': 'calc(100vh - 180px)', // 内容区最小高度
      },
    },
  },
  plugins: [],
}
