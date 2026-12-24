import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export default { agentRules: false, turbopack: { root: dirname(fileURLToPath(import.meta.url)) } };
