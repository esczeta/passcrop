import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Replace 'passcrop' with your exact GitHub repo name.
  base: '/passcrop/',
});
