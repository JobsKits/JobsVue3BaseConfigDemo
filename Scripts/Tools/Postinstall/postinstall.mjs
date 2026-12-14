import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const resolveFromApp = createRequire(join(root, 'package.json')).resolve;
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const app = readJson(join(root, 'package.json'));
const expected = new Set(Object.keys(app.dependencies).filter((name) => name.startsWith('@jobs-vue/')));

for (const entry of ['index.html', 'src/main.js', 'public/static/jobs.png', 'public/static/splash.jpg']) {
  if (!existsSync(join(root, entry))) throw new Error(`缺少启动入口或资源 ${entry}`);
}

if (!expected.size) throw new Error('应用未声明本地私有包。');

const packages = join(root, 'JobsByVuePackages');
for (const entry of readdirSync(packages, { withFileTypes: true }).filter((item) => item.isDirectory())) {
  const directory = join(packages, entry.name);
  const workspace = readJson(join(directory, 'package.json'));
  if (!expected.delete(workspace.name) || !workspace.private || app.dependencies[workspace.name] !== workspace.version) {
    throw new Error(`无效的本地私有包 ${workspace.name}`);
  }
  if (realpathSync(resolveFromApp(workspace.name)) !== realpathSync(join(directory, workspace.main))) {
    throw new Error(`${workspace.name} 解析到了工程外。`);
  }
}

if (expected.size) throw new Error(`缺少本地包 ${[...expected].join(', ')}`);
console.log('[Jobs Vue 3 postinstall] 已核验当前私有工作区和启动资源。');
