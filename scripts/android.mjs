// Builds the Android app: web build → copy into android/ → Gradle.
//   npm run android            debug APK  (android/app/build/outputs/apk/debug/app-debug.apk)
//   npm run android -- install also installs it on a running emulator or a USB-connected phone
// Uses the JDK in .tools/ when there is one (Capacitor 9 needs Java 21) and the default Android SDK folder.
import { execSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const env = { ...process.env };

const tools = join(root, '.tools');
const jdk = existsSync(tools) && readdirSync(tools).find((d) => d.startsWith('jdk-21'));
if (jdk) env.JAVA_HOME = join(tools, jdk);
if (!env.JAVA_HOME) throw new Error('Java 21 not found: set JAVA_HOME or put a JDK 21 in .tools/');

if (!env.ANDROID_HOME) {
  env.ANDROID_HOME = process.platform === 'win32'
    ? join(env.LOCALAPPDATA ?? '', 'Android', 'Sdk')
    : join(env.HOME ?? '', process.platform === 'darwin' ? 'Library/Android/sdk' : 'Android/Sdk');
}
const adb = join(env.ANDROID_HOME, 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');

const run = (cmd, cwd = root) => execSync(cmd, { cwd, env, stdio: 'inherit' });
const install = process.argv.includes('install');

run('npm run build');
run('npx cap sync android');
const gradlew = join(root, 'android', process.platform === 'win32' ? 'gradlew.bat' : 'gradlew');
run(`"${gradlew}" assembleDebug`, join(root, 'android'));
const apk = join(root, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
console.log(`\nAPK: ${apk}`);
if (install) {
  run(`"${adb}" install -r "${apk}"`);
  run(`"${adb}" shell monkey -p com.codequest.app -c android.intent.category.LAUNCHER 1`);
}
