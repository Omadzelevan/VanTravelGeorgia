import { scryptSync, randomBytes } from 'node:crypto';
import { stdin, stdout } from 'node:process';

function readPassword(prompt) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
    throw new Error('Run this command in an interactive terminal so the password can be hidden while typing.');
  }
  return new Promise((resolve, reject) => {
    let password = '';
    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    const finish = (error) => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
      if (error) reject(error); else resolve(password);
    };
    const onData = (buffer) => {
      for (const character of buffer.toString('utf8')) {
        if (character === '\u0003') return finish(new Error('Password entry cancelled.'));
        if (character === '\r' || character === '\n') return finish();
        if (character === '\u007f' || character === '\b') {
          if (password.length) { password = password.slice(0, -1); stdout.write('\b \b'); }
          continue;
        }
        if (character >= ' ' && password.length < 128) { password += character; stdout.write('*'); }
      }
    };
    stdin.on('data', onData);
  });
}

const password = await readPassword('Choose an admin password (12–128 characters): ');
if (password.length < 12) throw new Error('Password must be at least 12 characters.');
const salt = randomBytes(16).toString('hex');
const hash = scryptSync(password, salt, 64).toString('hex');
stdout.write(`ADMIN_PASSWORD_HASH=${salt}:${hash}\n`);
