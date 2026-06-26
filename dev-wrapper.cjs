process.argv = [process.argv[0], 'dev', '-p', '3000'];
const origFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = (typeof input === 'string' ? input : input?.url || '');
  if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')) {
    return new Response('@font-face{font-family:\"Geist Mono\";src:local(\"Arial\");font-display:swap}',
      { status: 200, headers: { 'content-type': 'text/css' } });
  }
  return origFetch(input, init);
};
require('./node_modules/next/dist/bin/next');
