/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: "#0B1622",      // Sidebar y Encabezado de Marca (20% oscuro)
          cyan: "#00A8E8",      // Logo cian eléctrico y acento de navegación
          primary: "#0284C7",   // Botones y acciones primarias
          primaryHover: "#0369A1",
        },
        workspace: {
          bg: "#F8FAFC",        // Área de trabajo principal (80% claro)
          card: "#FFFFFF",      // Tarjetas, Contenedores y Tablas
          border: "#E2E8F0",    // Bordes sutiles (1px)
          tableHeader: "#F1F5F9",
        },
        slateText: {
          primary: "#0F172A",   // Texto principal (WCAG AAA)
          secondary: "#475569", // Texto secundario
          muted: "#64748B",     // Texto apagado / etiquetas
        },
        financialStatus: {
          solventText: "#15803D",
          solventBg: "#DCFCE7",
          pendingText: "#B45309",
          pendingBg: "#FEF3C7",
          urgentText: "#B91C1C",
          urgentBg: "#FEE2E2",
        },
        // Legacy cyber colors mapped cleanly to prevent breaks
        cyber: {
          bg: "#0B1622",
          surface: "#FFFFFF",
          border: "#E2E8F0",
          accent: "#00A8E8",
          gold: "#B45309",
          success: "#15803D",
          danger: "#B91C1C",
        }
      }
    },
  },
  plugins: [],
}
