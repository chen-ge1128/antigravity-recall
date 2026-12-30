import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {hook,digest,expandRows} from './recall.mjs';

const dir=path.dirname(fileURLToPath(import.meta.url));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'反重力 test-'));
const base=path.join(profile,'.gemini');
const app='antigravity', id=randomUUID();
const log=path.join(base,app,'brain',id,'.system_generated','logs','transcript.jsonl');
fs.mkdirSync(path.dirname(log),{recursive:true});
const e={conversationId:id,rootConversationId:id,hookEventName:'PreInvocation',transcriptPath:log};
const request=(step_index,s)=>({step_index,source:'USER_EXPLICIT',type:'USER_INPUT',status:'DONE',content:'<USER_REQUEST>'+s+'</USER_REQUEST><ADDITIONAL_METADATA>隐藏元数据</ADDITIONAL_METADATA>'});
const response=(step_index,content)=>({step_index,content,source:'MODEL',type:'PLANNER_RESPONSE',status:'DONE'});
const marker=(step_index,content)=>({step_index,content,source:'SYSTEM',type:'CHECKPOINT',status:'DONE'});
const write=rows=>fs.writeFileSync(log,rows.map(d=>JSON.stringify(d)).join('\n')+'\n');
const rows=[request(0,'给桌面程序增加离线导出'),request(1,'密码=p@ssword'),request(2,'不要修改数据库。保留兼容模式。'),
  response(3,'已完成导出。边界测试尚未通过。'),request(4,'改成只导出 CSV'),request(5,'继续')];
const cp=marker(6,'已完成导出');
write(rows);
assert.deepEqual(hook(e,base),{});
write([...rows,{...cp,status:'RUNNING'}]);
assert.deepEqual(hook(e,base),{});
write([...rows,cp]);
for(const bad of [{rootConversationId:randomUUID()},{conversationId:'../abc'},{transcriptPath:log+'.bak'},{hookEventName:'Stop'}])
  assert.deepEqual(hook({...e,...bad},base),{});
const items=digest(rows,cp);
const result=JSON.stringify(items);
assert.match(result,/离线导出/);
assert.match(result,/不要修改数据库/);
assert.match(result,/CSV/);
assert.match(result,/尚未通过/);
assert.doesNotMatch(result,/已完成导出|p@ssword|隐藏元数据|继续/);
assert.deepEqual(digest([request(1,'仅保留 PDF')],marker(3,'仅保留 PDF。')),[]);
console.log('PASS 过滤、约束、原文去重、未完成压缩、子代理与会话隔离');

const env={...process.env,USERPROFILE:profile,HOME:profile};
function child(args,input) {
  const ret=spawnSync(process.execPath,args,{cwd:dir,env,input,encoding:'utf8',timeout:6000});
  assert.equal(ret.status,0,ret.stderr);
  return ret.stdout.trim();
}
assert.equal(child(['-p',"require('node:os').homedir()"]),profile);
child(['setup.mjs','install']);
const plugin=path.join(base,'config','plugins','local-checkpoint-recall');
const runner=path.join(plugin,'recall.mjs');
const cmd=JSON.parse(fs.readFileSync(path.join(plugin,'hooks.json'),'utf8'))['local-checkpoint-recall'].PreInvocation[0].command;
assert.equal(cmd,'"'+process.execPath+'" "'+runner+'" hook');
function invoke() {
  const ret=spawnSync(process.env.ComSpec,['/d','/s','/c','"'+cmd+'"'],{windowsVerbatimArguments:true,
    env,cwd:plugin,input:JSON.stringify(e),encoding:'utf8',timeout:6000});
  assert.equal(ret.status,0,ret.stderr);
  return JSON.parse(ret.stdout);
}
const msg=invoke().injectSteps[0].systemMessage.systemMessage;
assert.doesNotMatch(msg,/p@ssword|CSV|数据库|边界测试/);
assert.match(msg,/步骤 0, 2, 3, 4/);
assert.doesNotMatch(msg,/PowerShell|node\.exe/i);
assert.ok(fs.existsSync(path.join(plugin,'rules','AGENTS.md')));
assert.deepEqual(invoke(),{});
write([...rows,cp,request(7,'改成导出 JSON'),marker(8,'已核对')]);
assert.ok(invoke().injectSteps);
assert.deepEqual(invoke(),{});
write([...rows,cp,request(7,'旧的不可恢复分支'),request(7,'仅保留 PDF'),marker(8,'换了分支')]);
const branch=invoke().injectSteps[0].systemMessage.systemMessage;
assert.match(branch,/步骤/);
assert.doesNotMatch(branch,/旧的不可恢复分支/);
const long={...response(10,'start\nZ814=BRK-347\nend'),created_at:'2026-12-29T00:01:00Z'};
const short={...long,content:'start\n<truncated 12 bytes>\nend',truncated_fields:['content']};
const fullFile=path.join(path.dirname(log),'transcript_full.jsonl');
fs.writeFileSync(fullFile,JSON.stringify(long)+'\n');
assert.deepEqual(expandRows(log,[short]),[long]);
const stale={...short,created_at:'other'};
assert.deepEqual(expandRows(log,[stale]),[stale]);
write([short,marker(11,'已生成清单')]);
assert.deepEqual(hook({...e,lastUserInput:'不使用工具，查 Z814'},base),{});
const found=hook({...e,lastUserInput:'查 Z814'},base).injectSteps[0].systemMessage.systemMessage;
assert.match(found,/步骤 10/);
assert.doesNotMatch(found,/BRK-347|Z814/);
console.log('PASS 截断恢复、旧行排除、精确编号定位、只读限制');
assert.equal(child([runner,'hook'],'not json'),'{}');
child(['setup.mjs','uninstall']);
assert.ok(!fs.existsSync(plugin));
console.log('PASS 临时用户安装、cmd 调用、查询、重复压缩、回退、损坏输入、卸载');
