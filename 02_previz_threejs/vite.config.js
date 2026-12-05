// base './' so the built app works from any sub-path (deployed at https://alumo.capricon.lk/previz/)
export default { base: './', build: { target: 'es2022', outDir: 'dist', chunkSizeWarningLimit: 2000 } };
