import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';

const name='local-checkpoint-recall';
const source=path.dirname(fileURLToPath(import.meta.url));
const root=path.join(os.homedir(),'.gemini');
const target=path.join(root,'config','plugins',name);
const files=['plugin.json','recall.mjs','hooks.json','rules'];
function requireReal(dir) {
  if (path.relative(dir,fs.realpathSync.native(dir))) throw Error('请使用真实目录，检测到链接或目录重定向。');
}
function run(action) {
  if (process.platform!=='win32' || parseInt(process.versions.node)<22) throw Error('需要 Windows 和 Node.js 22 或更新版本。');
  if (action==='install') {
    if (fs.existsSync(target)) throw Error('已存在同名插件，未覆盖。');
    if (/[%"\r\n]/.test(target+process.execPath)) throw Error('安装路径含有不支持的字符。');
    fs.mkdirSync(path.dirname(target),{recursive:true});
    requireReal(path.dirname(target));
    const tmp=path.join(root,name+'-'+randomUUID());
    fs.mkdirSync(tmp);
    const command='"'+process.execPath+'" "'+path.join(target,'recall.mjs')+'" hook';
    const manifest={name,displayName:'Antigravity Recall · 压缩后核对',version:'1.1.0',
      description:'压缩后按需核对当前会话的历史修订和精确数据。'};
    const hooks={[name]:{enabled:true,PreInvocation:[{type:'command',command,timeout:5}]}};
    fs.writeFileSync(path.join(tmp,'plugin.json'),JSON.stringify(manifest,null,2));
    fs.writeFileSync(path.join(tmp,'hooks.json'),JSON.stringify(hooks,null,2));
    fs.copyFileSync(path.join(source,'recall.mjs'),path.join(tmp,'recall.mjs'));
    fs.mkdirSync(path.join(tmp,'rules'));
    fs.copyFileSync(path.join(source,'rules','AGENTS.md'),path.join(tmp,'rules','AGENTS.md'));
    fs.renameSync(tmp,target);
    console.log('已安装。请重新打开反重力，在插件列表确认已启用。',target);
  } else if (action==='uninstall') {
    if (!fs.existsSync(target)) return console.log('未检测到本插件。');
    requireReal(target);
    if (JSON.parse(fs.readFileSync(path.join(target,'plugin.json'),'utf8')).name!==name ||
        fs.readdirSync(target).some(f=>!files.includes(f))) throw Error('目录内容有变化，未移动。');
    const backup=path.join(root,name+'-disabled-'+randomUUID());
    fs.renameSync(target,backup);
    console.log('已移出插件目录。请重新打开反重力。备份位于',backup);
  } else throw Error('使用 install 或 uninstall。');
}
try { run(process.argv[2]); }
catch (e) {console.error(e.message);process.exitCode=1;}
