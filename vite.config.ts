import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, normalizePath } from 'vite'

const privateDirectories = ['tango', 'private-data']
const privatePaths = privateDirectories.map((directory) =>
  normalizePath(fileURLToPath(new URL(`./${directory}/`, import.meta.url))),
)

export default defineConfig({
  base: './',
  publicDir: false,
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', ...privateDirectories.map((directory) => `**/${directory}/**`)],
    },
  },
  plugins: [
    {
      name: 'exclude-private-source',
      apply: 'build',
      enforce: 'pre',
      load(id) {
        if (privatePaths.some((directory) => id.startsWith(directory))) {
          this.error('Tệp trong tango/ và private-data/ chỉ dùng cục bộ và không được đưa vào bản build.')
        }
      },
    },
    react(),
    tailwindcss(),
  ],
})
