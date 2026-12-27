// Shared, dependency-free planner for the browser and the command line.
function createPlan({product, benefit='', cuts=[0,2.5,7,10], captions, visuals, source='示例'}) {
  if(typeof product!=='string'|| !product.trim()) throw Error('请填写产品名称');
  if(!Array.isArray(cuts)||cuts.length!==4||cuts[0]!==0||cuts[3]!==10||
    cuts.some((v,i)=>!Number.isFinite(v)||(i>0&&v-cuts[i-1]<0.5))) throw Error('切点须在 0–10 秒内连续递增，每段至少 0.5 秒');
  const clean=s=>s.replace(/\s+/g,' ').trim();
  product=clean(product);benefit=clean(benefit);
  const words=captions||['周末，想去哪里？',benefit||'一起去山里过一晚',product];
  if(!Array.isArray(words)||words.length!==3||!Array.from(words).every(s=>typeof s==='string'&&clean(s))) throw Error('请填写三段字幕');
  if(visuals!==undefined&&(!Array.isArray(visuals)||visuals.length!==3||!Array.from(visuals).every(s=>typeof s==='string'&&clean(s)))) throw Error('请填写三段画面说明');
  const shots=words.map((s,i)=>({
    start:cuts[i],end:cuts[i+1],purpose:['引入场景','展示卖点','品牌收尾'][i],
    visual:visuals?clean(visuals[i]):['远景，日落下的山脊与徒步者','中景，湖边搭起一顶橙色帐篷','夜幕下的营地，品牌名居中出现'][i],
    caption:clean(s)
  }));
  return {product,benefit,source,mode:'本地演示',seconds:10,ratio:'16:9',shots};
}
function toSRT(plan) {
  const stamp=v=>new Date(Math.round(v*1000)).toISOString().slice(11,23).replace('.',',');
  return plan.shots.map((s,i)=>(i+1)+'\n'+stamp(s.start)+' --> '+stamp(s.end)+'\n'+s.caption+'\n').join('\n');
}
if(typeof module!=='undefined'){
  module.exports={createPlan,toSRT};
  if(require.main===module){
    const input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
    const plan=createPlan(input);
    process.stdout.write(process.argv.includes('--srt')?toSRT(plan):JSON.stringify(plan,null,2)+'\n');
  }
}
