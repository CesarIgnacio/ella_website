import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function logClickableUrl() {
  return {
    name: 'ella:log-clickable-url',
    configureServer(server) {
      server.httpServer?.once('listening', () => {
        const address = server.httpServer.address()
        const port = typeof address === 'object' && address ? address.port : server.config.server.port
        const protocol = server.config.server.https ? 'https' : 'http'

        // Even when binding to 0.0.0.0, users typically open via localhost.
        const url = `${protocol}://localhost:${port}/`

        // Many terminals make plain URLs clickable.
        console.log(`\nApp running: ${url}\n`)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), logClickableUrl()],
  server: {
    // Pick a preferred starting port, but allow Vite to auto-increment if it’s taken.
    port: 5173,
    strictPort: false,
  },
})
