import * as child_proc from 'child_process';

type BufStr = string | Buffer;

function getCommand(): string | undefined {
  const plat = process.platform;
  if (/^darwin/.test(plat)) {
    return 'open';
  } else if (/^win/.test(plat)) {
    return 'start';
  } else if (/^linux/.test(plat)) {
    return 'xdg-open';
  }
  return;
}

export default function (url: string): void {
  const command = getCommand();
  if (command === undefined) {
    console.log(`open a brower to ${url} to launch the application`);
  }
  child_proc.exec(
    command + ' ' + url,
    (err, stdout: BufStr, stderr: BufStr) => {
      console.log('stdout: ' + stdout.toString());
      console.log('stderr: ' + stderr.toString());
      if (err !== null && err !== undefined) {
        console.log(`exec error: ${JSON.stringify(err)}`);
      }
    },
  );
}
