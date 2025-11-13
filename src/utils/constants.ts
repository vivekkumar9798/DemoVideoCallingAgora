import { resolveEnv } from './callUtils';

export const AGORA_APP_ID = resolveEnv('AGORA_APP_ID') ?? '556fa4997926491eb07135235b08a384';

export const AGORA_CHANNEL_NAME = resolveEnv('AGORA_CHANNEL_NAME') ?? 'DemoVideoCalling';

export const AGORA_TOKEN =
  resolveEnv('AGORA_TOKEN') ??
  '007eJxTYEjzM5gmZiYhGDP704PpN/vnTW1Kje+dELfcx1ePS6LHs02BwdTULC3RxNLS3NLIzMTSMDXJwNzQ2NTI2DTJwCLR2MLkWq9oZkMgI8Of/+8ZGRkgEMQXYHBJzc0Py0xJzXdOzMnJzEtnYAAAHGoiPw==';

export const LOCAL_UID = Number(resolveEnv('AGORA_LOCAL_UID') ?? 0);

