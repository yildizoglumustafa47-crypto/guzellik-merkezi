const demo = process.env.DEMO_MODE !== 'false';
export default {
  ...(demo ? { output: 'export', trailingSlash: true } : {}),
  env: { DEMO_MODE: demo ? 'true' : 'false' },
  experimental: { serverActions: { bodySizeLimit: '5mb' } }
};
