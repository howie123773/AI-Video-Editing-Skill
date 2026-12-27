// Three silent, procedurally illustrated shots. Only the canvas and local clock are used.
function drawFilm(canvas, scene, phase, caption, branded) {
  const g = canvas.getContext('2d'), W = 1280, H = 720;
  g.save();
  g.scale(canvas.width/W,canvas.height/H);
  let seed=81+scene;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const alpha=(a,fn)=>{g.save();g.globalAlpha=a;fn();g.restore()};
  function poly(points,color){
    g.fillStyle=color; g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.closePath(); g.fill();
  }
  function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  function line(x,y,u,v,c,w=2){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  function gradient(y,v,colors){
    const f=g.createLinearGradient(0,y,0,v);
    colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f
  }
  const night=scene===2, near=scene===1, t=phase;
  g.fillStyle=gradient(0,510,night?['#091732','#164361','#418396','#dbb798']:
      near?['#418289','#f5b772','#ffdb93']:['#317987','#afbbb0','#ffd490','#ff8053']);
  g.fillRect(0,0,W,H);
  if(night){
    for(let i=0;i<425;i++){
      const x=rand()*W,y=rand()*405,r=.4+rand()*1.65;
      alpha(.6+.33*Math.sin(i+6*t),()=>disk(x,y,r,'#fff8da'));
    }
    disk(790,162,52,'#fff8d9');disk(767,147,51,'#163e5a');
  }else{
    let x=near?336:848,y=(near?288:239)+14*t;
    const glow=g.createRadialGradient(x,y,32,x,y,325);
    glow.addColorStop(0,'#ffdf89');glow.addColorStop(1,'#ffad5300');g.fillStyle=glow;g.fillRect(0,0,W,550);
    disk(x,y,near?84:120,'#fff2ba');
    for(let i=0;i<38;i++){
      let cx=rand()*1550-185+45*t,cy=40+rand()*275,s=rand()*210+20;
      alpha(.22+rand()*.39,()=>poly([[cx,cy],[cx+s*.43,cy-7],[cx+s*.72,cy-5],[cx+s,cy]],'#ffdab1'));
    }
  }
  function pine(x,y,h,c){
    g.fillStyle=c;g.fillRect(x-h*.016,y-h,h*.032,h);
    for(let k=1;k<8;k++){
      const a=y-h+(k-1)*h*.107,b=a+h*.28,r=(.041+k*.018)*h;
      poly([[x,a],[x+r,b],[x+.31*r,b-.036*h],[x+.42*r,b+.005*h],[x,b-.027*h],[x-r,b]],c);
    }
  }
  function ridge(y,amp,scale,c,drift,trees=0) {
    const offset=rand()*5,pts=[];
    let noise=0;
    for(let x=-25;x<=1320;x+=5){
      let z=(x+drift*t)/scale+offset;
      noise=noise*.76+rand()*7-3.5;
      let top=y+amp*(Math.sin(z)+.36*Math.sin(2.9*z)+.18*Math.sin(6.1*z))+noise;
      pts.push([x,top]);if(trees && rand()>.35)pine(x,top+7,10+rand()*trees,c);
    }
    poly([...pts,[1320,750],[-25,750]],c)
  }
  ridge(365,47,145,night?'#335775':'#cd8262',9);
  if(!near){
    g.save();g.translate(-12*t,0);
    poly([[-20,405],[138,293],[225,322],[317,241],[356,251],[452,140],[492,187],[517,179],[602,287],[649,268],[803,383],[1100,480],[-20,550]],night?'#1e3752':'#865764');
    const snow=night?'#7c9aaa':'#ffe0ae';
    poly([[317,241],[356,251],[452,140],[426,195],[432,223],[384,247],[397,233],[327,281],[340,253]],snow);
    poly([[452,140],[492,187],[517,179],[602,287],[555,260],[517,217],[512,232],[474,190]],snow);
    poly([[452,140],[415,252],[378,295],[392,307],[308,340],[327,284],[360,276]],night?'#263f57':'#b46a61');
    poly([[517,179],[497,254],[532,318],[500,301],[553,368],[607,363]],night?'#122c44':'#644959');g.restore()
  }
  ridge(401,45,195,night?'#153849':'#654756',23);
  const water=night?['#498297','#13354b']:['#ffb66b','#448187'];
  g.fillStyle=gradient(441,670,water);g.fillRect(0,441,W,279);
  for(let i=0;i<375;i++){
    const x=rand()*1300,y=442+rand()*192;
    let b=Math.abs(x-(near?336:826))<rand()*134;
    alpha(.2+rand()*.38,()=>line(x+7*Math.sin(t*8+i),y,x+rand()*70,y,b?'#ffeab2':'#4b6571',rand()*3));
  }
  for(let i=0;i<5;i++){
    g.save();g.translate(622,183);g.scale(1,1);let x=i*39+95*t-50,y=22*Math.sin(i)+i*3;
    let w=Math.sin(i*3+t*12)*6;line(x-10,y-w,x,y+3,'#233438',2.5);line(x,y+3,x+9,y-4-w,'#233438',2.5);g.restore();
  }
  const dark=night?'#091c2c':'#143336';
  function bank(left){
    const color=night?'#0f2b3d':'#285056';
    g.save();if(!left){g.translate(W,0);g.scale(-1,1)}
    let pts=[];const len=left?490:330;
    for(let x=-20;x<len;x+=5){
      let y=344+x*(147/len)+Math.sin(x/48)*8+rand()*8;pts.push([x,y]);
      pine(x,y+1,(len-x)/len*(30+rand()*60),color)
    }
    poly([...pts,[0,501]],color);g.restore()
  }
  bank(true);bank(false);
  g.save();g.translate(-33*t,0);
  poly([[-30,500],[98,519],[229,562],[335,592],[522,580],[610,567],[692,558],[761,565],[838,597],[941,575],[1078,542],[1330,486],[1330,744],[-10,744]],dark);
  for(let i=0;i<70;i++){
    const x=rand()*305;
    pine(x,570+x*.42,rand()*155+40,dark);pine(1315-x,610+x*.32,rand()*215+35,dark)
  }
  if(near||night){
    g.save();g.translate(near?670:944,near?611:603);g.scale(near?1.36:.63,near?1.36:.63);
    poly([[-213,5],[-48,-204],[62,-188],[212,7],[-48,20]],'#f87933');
    poly([[-213,5],[-48,-204],[78,12],[-48,20]],'#ffa247');
    poly([[-187,3],[-49,-167],[39,12]],night?'#ffe68e':'#492f2b');
    line(-48,-204,78,12,'#ffe5a4',4);line(-48,-202,-277,7,'#ffdb97');line(62,-188,267,7,'#ffdb97');
    g.restore();
    for(let i=0;i<29;i++)disk(950+rand()*155,510+rand()*140-30*t,rand()*2.6,'#ffe2a1')
  }else{
    g.save();g.translate(688,560);g.rotate(.025*Math.sin(4*t));
    line(-6,-47,-14,2,'#112733',12);line(5,-47,11,3,'#112733',13);
    line(11,-68,25,-45,'#eb5425',9);line(25,-49,38,4,dark,3);
    poly([[-18,-41],[-12,-78],[8,-82],[17,-47],[15,-35],[-16,-36]],'#ff5927');
    disk(-1,-89,11,dark);disk(-3,-96,9,'#fd672e');line(-15,-93,11,-93,'#fb5425',5);
    poly([[-24,-67],[-16,-76],[-3,-70],[-3,-43],[-26,-42]],'#794133');g.restore()
  }
  for(let i=0;i<520;i++){
    let x=rand()*1330,y=612+rand()*140;
    line(x,y,x+rand()*14-7,y-rand()*29,i%6===0?'#aa633f':'#0b292e',2)
  }
  for(let x of [22,119,1261,1330])pine(x,731,250+rand()*295,'#09272c');
  g.restore();
  if(branded){
    g.fillStyle=gradient(330,720,['#04191600','#041916c9']);g.fillRect(0,330,W,390);
    if(night){g.fillStyle='#ff703d';g.fillRect(594,435,92,7)}
    g.fillStyle='white';g.textAlign='center';g.font='bold '+(night?84:57)+'px "PingFang SC",sans-serif';
    g.fillText(caption,640,night?550:603,1100)
  }
  g.restore();
}
