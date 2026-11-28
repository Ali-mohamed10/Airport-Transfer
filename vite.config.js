import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: {
		dedupe: ["react", "react-dom"],
	},
	optimizeDeps: {
		include: ["react-datepicker", "date-fns"],
	},
	build: {
		rollupOptions: {
			output: {
				manualChunks: {
					'vendor-react': ['react', 'react-dom', 'react-router-dom', 'react-router-hash-link', 'react-helmet-async'],
					'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/database'],
					'vendor-icons': ['react-icons', 'react-icons/hi2', 'react-icons/vsc', 'react-icons/fa', 'react-icons/fa6', 'react-icons/hi', 'react-icons/md', 'react-icons/bi'],
					'vendor-maps': ['@react-google-maps/api'],
					'vendor-utils': ['canvas-confetti', 'html-to-image', 'react-qr-code', 'browser-image-compression'],
					'vendor-ui': ['react-datepicker', 'react-phone-input-2', 'date-fns', 'next-themes'],
				},
			},
		},
		chunkSizeWarningLimit: 600,
		cssCodeSplit: true,
	},
	server: {
		proxy: {
			"/api": {
				target: "https://airport-payment.vercel.app",
				changeOrigin: true,
				secure: true,
			},
		},
	},
});
