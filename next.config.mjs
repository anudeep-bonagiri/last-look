import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export default { agentRules: false, devIndicators: false, turbopack: { root: dirname(fileURLToPath(import.meta.url)) } };
