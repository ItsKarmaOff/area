// Launch with node --loader ts-node/esm --experimental-specifier-resolution=node run-debug.mjs

(async () => {
  try {
    await import('./src/index.ts');
    console.log('import succeeded');
  } catch (err) {
    // Print a detailed dump of the thrown value
    console.error('IMPORT ERROR (detailed):');
    try {
      console.error('typeof:', typeof err);
      console.error('instanceof Error:', err instanceof Error);
      console.error('name:', err && err.name);
      console.error('message:', err && err.message);
      console.error('stack:');
      console.error(err && err.stack);
      console.error('own property names:', Object.getOwnPropertyNames(err || {}));
      console.error('raw object:', err);
    } catch (inner) {
      console.error('failed to inspect error:', inner);
      console.error('raw error:', err);
    }
    process.exit(1);
  }
})();
