// For whoever runs the server, when somebody has lost both their password and their recovery code:
//   node server/letin.js NAME
// Prints a new recovery code for that account. Run it where the server runs (Render: the
// service's Shell page), so only someone who can sign in there can use it. Be sure who is asking.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { openAccounts } from './accounts.js';

const file = join(process.env.DATA_DIR ?? '.data', 'cod.sqlite'), name = process.argv[2];
if (!name) { console.log('Whose? node server/letin.js NAME'); process.exit(1); }
if (!existsSync(file)) { console.log(`There are no accounts at ${file}. Is this the server?`); process.exit(1); }
const accounts = openAccounts(file), made = await accounts.letIn(name);
console.log(made ? `\nNew recovery code for ${made.name}:\n\n  ${made.recovery}\n\nIn the game: Sign in, "Forgot your password?", then this code and a new password.\nThe old code no longer works. The password hasn't changed.\n` : `Nobody is called ${name}.`);
accounts.close();
process.exit(made ? 0 : 1);
