'use strict';
const $=id=>document.getElementById(id);
const canvas=$('film'), video=$('local'), modal=$('modal'), fields=$('fields');
const fixed=[0,2.5,7,10];
let cuts=fixed, fileURL='', source='山野日记', preview=null, showing=false;
let at=0, playing=false, origin=0, step=0, product='', benefit='', estimate='', thumbnails=[];
let generation=0, raf=0, draft=null;
function clock(t){
  let n=Math.floor(t*10+.00001);
  return [Math.floor(n/600),Math.floor(n/10)%60].map(k=>String(k).padStart(2,'0')).join(':')+'.'+n%10;
}
const lengthSec=()=>fileURL&&!showing?video.duration:10;
function paint(seek=false){
  const duration=lengthSec(), fraction=at/duration, v=fraction*10;
  let i=v<cuts[1]?0:v<cuts[2]?1:2;
  if(!video.hidden){
    if(seek && video.readyState>=1)video.currentTime=at;
  }else{
    drawFilm(canvas,i,(v-cuts[i])/(cuts[i+1]-cuts[i]),preview?.shots[i].caption,showing);
  }
  $('time').textContent=clock(at);$('seek').value=fraction*1000;
  $('cursor').style.left=(fraction*100)+'%';
}
function stop(){
  playing=false;cancelAnimationFrame(raf);video.pause();
  $('toggle').textContent='▶';$('overlay').hidden=at>0&&at<lengthSec()
}
function tick(){
  if(!playing)return;
  at=video.hidden?Math.min(lengthSec(),(performance.now()-origin)/1000):video.currentTime;
  paint();
  if(at>=lengthSec()||(!video.hidden&&video.ended)){stop();return}
  raf=requestAnimationFrame(tick);
}
function toggle(){
  if(playing){stop();return}
  if(at>=lengthSec()-.01){at=0;paint(true)}
  playing=true;origin=performance.now()-1000*at;
  if(!video.hidden)video.play().catch(()=>{stop();$('status').textContent='请重新选择可播放的视频。'});
  $('overlay').hidden=true;$('toggle').textContent='Ⅱ';tick();
}
$('toggle').onclick=$('overlay').onclick=canvas.onclick=video.onclick=toggle;
$('seek').oninput=()=>{
  at=Number($('seek').value)*lengthSec()/1000;
  origin=performance.now()-1000*at;$('overlay').hidden=true;paint(true);
};
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await $('player').requestFullscreen();
  }catch{$('status').textContent='当前浏览器不支持全屏预览。'}
};
function player(result){
  stop();at=0;showing=result;
  video.hidden=result||!fileURL;canvas.hidden=!video.hidden;
  $('label').textContent=result?'模拟成片 · '+preview.product:'参考片 · '+source;
  $('format').textContent=(video.hidden?'16:9':'本地')+'　/　'+Number(lengthSec().toFixed(1))+' 秒';
  $('duration').textContent=clock(lengthSec());$('overlay').hidden=false;
  $('overlay').setAttribute('aria-label',result?'播放模拟成片':'播放参考片');
  $('switch').hidden=!preview;$('switch').textContent=result?'看参考片':'看成片';
  $('strips').replaceChildren();$('labels').replaceChildren();
  for(let i=0;i<3;i++){
    const tile=document.createElement('canvas'), strip=document.createElement('div'), tag=document.createElement('span');
    tile.width=160;tile.height=90;drawFilm(tile,i,.42,'',false);
    const frame=video.hidden?tile.toDataURL():thumbnails[i];
    if(frame)strip.style.backgroundImage='url('+frame+')';
    strip.style.flex=tag.style.flex=String(cuts[i+1]-cuts[i]);
    tag.textContent=['01 开场','02 场景','03 收尾'][i];
    $('strips').append(strip);$('labels').append(tag);
  }
  paint(true);
}
$('switch').onclick=()=>player(!showing);
function clearSource(){
  $('player').inert=false;
  stop();video.removeAttribute('src');video.load();
  if(fileURL)URL.revokeObjectURL(fileURL);
  fileURL='';source='山野日记';cuts=fixed;estimate='';thumbnails=[];
  preview=draft=null;product=benefit='';$('output').hidden=true;$('status').textContent='';
}
function fillField(id,title,value,placeholder,max=32){
  const label=document.createElement('label'), input=document.createElement('input');
  label.textContent=title;input.type='text';input.id=id;input.value=value;
  input.maxLength=max;input.placeholder=placeholder;input.autocomplete='off';
  input.required=id!=='benefit';input.oninput=()=>input.setCustomValidity('');
  label.append(input);fields.append(label);
}
function renderStep(n){
  step=n;fields.replaceChildren();
  $('step').textContent='0'+(n+1)+' / 04　·　'+['参考片','产品','卖点','分镜'][n];
  $('title').textContent=['参考片节奏拆解','你的产品叫什么？','最想突出的卖点是？','确认三段字幕'][n];
  $('hint').textContent=[
    fileURL?estimate+' 预览按相同比例缩放至 10 秒，画面使用示例插画。':'示例片长 10 秒。先用远景吸引注意，再展示使用场景，最后留时间给品牌。',
    '最后一个镜头会显示你填写的名称。','只写一个短句，留空时沿用示例文案。',
    '点击文字可以修改。预览使用内置动画，模拟即梦生成素材和 CapCut 剪辑。'][n];
  $('back').textContent=n?'上一步':'取消';
  $('next').textContent=['填写产品名 →','下一步 →','查看分镜 →','生成动态预览 →'][n];
  if(n===0){
    const scale=fileURL?video.duration/10:1;
    for(let i=0;i<3;i++){
      const row=document.createElement('div'), strong=document.createElement('strong');
      row.className='shot';strong.textContent=+(cuts[i]*scale).toFixed(1)+'–'+ +(cuts[i+1]*scale).toFixed(1)+' 秒';
      row.append(strong,(fileURL?['开场 · 建议引出问题','中段 · 建议展示场景','结尾 · 建议露出产品名']:['日落远景 · 留下悬念','帐篷中景 · 展示露营场景','营地夜色 · 留白收尾'])[i]);
      fields.append(row)
    }
  }else if(n===1)fillField('product','产品名称 · 必填',product,'例如，山野相机',20);
  else if(n===2)fillField('benefit','一句话卖点 · 选填',benefit,'例如，一键记录星空轨迹',28);
  else draft.shots.forEach((s,i)=>fillField('line'+i,s.start+'–'+s.end+' 秒　'+s.purpose,s.caption,'填写字幕'));
  if(!modal.open)modal.showModal();
  (fields.querySelector('input')||$('next')).focus();
}
function cancel(){generation++;modal.close();$('status').textContent='已退出本次填写。'}
$('close').onclick=cancel;
modal.oncancel=e=>{e.preventDefault();cancel()};
$('back').onclick=()=>{
  if(step===0)return cancel();
  if(step===1)product=$('product').value.trim();
  if(step===2)benefit=$('benefit').value.trim();
  if(step===3)draft.shots.forEach((s,i)=>s.caption=$('line'+i).value.trim());
  renderStep(step-1)
};
$('wizard').onsubmit=e=>{
  e.preventDefault();
  for(const item of fields.querySelectorAll('input:required')){
    if(!item.value.trim()){item.setCustomValidity('请填写有效文字');item.reportValidity();return}
  }
  if(step===1)product=$('product').value.trim();
  if(step===2){
    benefit=$('benefit').value.trim();
    if(!draft||draft.product!==product||draft.benefit!==benefit)
      draft=createPlan({product,benefit,cuts,source:fileURL?'本地参考片':source});
  }
  if(step<3){renderStep(step+1);return}
  preview=createPlan({product,benefit,cuts,source:draft.source,captions:[0,1,2].map(i=>$('line'+i).value)});
  draft=JSON.parse(JSON.stringify(preview));
  modal.close();$('output').hidden=false;$('status').textContent='已生成 10 秒动态预览，可切换参考片对比。';
  player(true);$('player').scrollIntoView({block:'nearest'});toggle();
};
$('sample').onclick=()=>{generation++;clearSource();player(false);renderStep(0)};
$('edit').onclick=()=>{stop();product=preview.product;benefit=preview.benefit;draft=JSON.parse(JSON.stringify(preview));renderStep(1)};
$('upload').onclick=()=>{$('file').value='';$('file').click()};
function waitMedia(event,token){
  return new Promise((resolve,reject)=>{
    const finish=ok=>{
      clearTimeout(timeout);video.removeEventListener(event,success);video.removeEventListener('error',failure);
      ok&&token===generation?resolve():reject(Error('视频格式或解码异常'));
    };
    const success=()=>finish(true),failure=()=>finish(false),timeout=setTimeout(failure,6500);
    video.addEventListener(event,success);video.addEventListener('error',failure);
  })
}
// Estimate two distinct shot changes using sparse pixel differences. Do not infer semantics.
async function inspect(token){
  const tile=document.createElement('canvas');tile.width=96;tile.height=54;
  const ctx=tile.getContext('2d',{willReadFrequently:true});
  let prev=null, scores=[], frames=[];
  for(let i=0;i<20;i++){
    if(token!==generation)throw Error('已取消');
    const ready=waitMedia('seeked',token);video.currentTime=(i+.3)*video.duration/20;await ready;
    ctx.drawImage(video,0,0,96,54);const px=ctx.getImageData(0,0,96,54).data;
    frames.push(tile.toDataURL('image/jpeg',.7));
    if(prev&&i>=3&&i<=17){
      let score=0;
      for(let k=0;k<px.length;k+=4)score+=Math.abs(px[k]-prev[k])+Math.abs(px[k+1]-prev[k+1])+Math.abs(px[k+2]-prev[k+2]);
      scores.push({i,score:score/(96*54*3)});
    }
    prev=px
  }
  scores.sort((a,b)=>b.score-a.score);
  const a=scores[0],b=scores.find(s=>Math.abs(s.i-a.i)>=4);
  if(b.score>8){
    cuts=[0,Math.min(a.i,b.i)/2,Math.max(a.i,b.i)/2,10];
    estimate='已在本机采样 20 帧，按画面变化估算两个切点。'
  }else estimate='画面变化较小，已套用示例切点。';
  thumbnails=cuts.slice(0,3).map(i=>frames[i*2+1]);
}
$('file').onchange=async()=>{
  const file=$('file').files[0];if(!file)return;
  clearSource();const token=++generation;
  $('status').textContent='正在本地读取画面…';$('player').inert=true;
  try{
    source=file.name;fileURL=URL.createObjectURL(file);
    const ready=waitMedia('loadedmetadata',token);video.src=fileURL;await ready;
    if(!video.videoWidth||!Number.isFinite(video.duration)||video.duration<2||video.duration>120)
      throw Error('请选择 2–120 秒的可播放视频。');
    await inspect(token);
    if(token!==generation)return;
    $('status').textContent=estimate;player(false);renderStep(0);
  }catch(e){
    if(token!==generation)return;
    clearSource();player(false);$('status').textContent='读取失败。请改用 2–120 秒的 MP4 或 WebM 视频，或使用示例。';
  }finally{if(token===generation)$('player').inert=false}
};
function save(ext,data){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));
  a.href=url;a.download='Cutform.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
$('srt').onclick=()=>save('srt',toSRT(preview));
$('json').onclick=()=>save('json',JSON.stringify(preview,null,2));
player(false);
