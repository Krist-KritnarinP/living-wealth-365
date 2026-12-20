import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// Note: Let Vite 8 / Rolldown auto-split chunks cleanly to avoid CJS helper circular-chunk deadlocks.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})
