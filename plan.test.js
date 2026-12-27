const test=require('node:test'), assert=require('node:assert/strict');
const {createPlan,toSRT}=require('./.agents/skills/cutform/plan');
const input={product:'山野相机',benefit:'一键记录星空轨迹'};
test('产品名必填',()=>assert.throws(()=>createPlan({product:'  '})));
test('留空卖点时给出中性场景文案',()=>assert.equal(createPlan({product:'相机'}).shots[1].caption,'一起去山里过一晚'));
test('自定义分镜和字幕',()=>{
 const p=createPlan({...input,cuts:[0,2,8,10],captions:['早','中','晚'],visuals:['海','云','山']});
 assert.equal(p.shots[1].visual,'云');
 assert.equal(p.shots[2].start,p.shots[1].end);
 assert.match(toSRT(p),/00:00:02,000 --> 00:00:08,000\n中/);
});
test('拒绝无效时间轴',()=>{
 for(const cuts of [[0,1,1,10],[0,0.1,6,10],[0,2,7,12],[0,2,7],[0,7,3,10]])assert.throws(()=>createPlan({...input,cuts}));
});
test('字幕格式及结尾',()=>{
 const s=toSRT(createPlan(input));
 assert.equal(s.trim().split('\n\n').length,3);
 assert.ok(s.endsWith('00:00:10,000\n山野相机\n'));
});
test('多行数据不能插入额外字幕块',()=>{
 assert.equal(toSRT(createPlan({...input,benefit:'好\n\n用'})).trim().split('\n\n').length,3)
});
