import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
	resolve: {
		alias: {
			'@': path.resolve(__dirname, 'src'),
			'@/pages': path.resolve(__dirname, 'pages'),
		},
	},

	// Ensure files with .js that contain JSX are parsed correctly by esbuild
	// This maps .js files to the jsx loader during dependency optimization.
	optimizeDeps: {
		esbuildOptions: {
			loader: {
				'.js': 'jsx',
			},
		},
	},

	// Also set esbuild transform options during dev/build
	esbuild: {
		// Treat .js files as JSX so components like `Layout.js` parse correctly
		loader: 'jsx',
	},
	plugins: [
		// React plugin (default config)
		react(),
		// Tailwind Vite plugin
		tailwindcss(),
	],
})
