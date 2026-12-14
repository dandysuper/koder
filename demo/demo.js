const $ = selector => document.querySelector(selector);
const scene = $('#scene');
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const samples = {
  cart: {
    title:'Cart totals', file:'cart.js', problem:'Two $12 books cost $12 in the cart. Fix the total.',
    question:'Why do two $12 books cost just $12 in the cart?',
    answer:'The cart adds the price once per row. It needs to multiply the price by the number of copies.',
    before:'return price;', after:'return price * count;', signature:'subtotal(price, count)',
    result: changed => changed ? 12 * 2 : 12, expected:24, test:'2 books × $12'
  },
  sale: {
    title:'Sale prices', file:'sale.js', problem:'A 20% discount makes a $50 shirt cost $10. Fix it.',
    question:'Why does a $50 shirt cost $10 after a 20% discount?',
    answer:'The shop displays the discount itself. Subtract it from the original price to get the sale price.',
    before:'return price * rate;', after:'return price * (1 - rate);', signature:'sale(price, rate)',
    result: changed => changed ? 50 * (1 - .2) : 50 * .2, expected:40, test:'$50 with 20% off'
  }
};
let key='cart', stage='start', mode='Build', fileOpen=false, first=true;
function button(action, label, cls='') {
  return '<button class="'+cls+'" data-action="'+action+'">'+label+'</button>';
}
function code(sample, diff, applied){
  const line = diff ? '<del>−  '+sample.before+'</del><ins>+  '+sample.after+'</ins>' : '<span>   '+(applied?sample.after:sample.before)+'</span>';
  return '<div class="card"><div class="row">'+icon(diff?'FileDiff':'FileCode')+'src/'+sample.file+(diff?'<span class="spacer"></span><b>+1</b><em>−1</em>':'')+'</div><pre><span>function '+sample.signature+' {</span>'+line+'<span>}</span></pre></div>';
}
function draw() {
  const s = samples[key], start=stage==='start', applied=stage==='applied';
  $('#filename').textContent=s.file;
  $('#title').textContent=fileOpen?'src/'+s.file:start?'New chat':s.title;
  $('.toolbar button[data-action=file]').setAttribute('aria-expanded',String(fileOpen));
  for (const id of ['cart','sale']) $('[data-action='+id+']').classList.toggle('selected',id===key&&!start);
  $('[data-action=home]').classList.toggle('selected',start&&!fileOpen&&!first);
  $('[data-action=code]').classList.toggle('selected',!start||fileOpen||first);
  const suggestion = mode==='Build'?s.problem:s.question;
  let html='';
  if (fileOpen) {
    html=code(s,false,applied)+'<p>'+s.test+' = $'+s.result(applied)+'</p>'+button('file','Back to chat','outline');
  } else if (start) {
    html='<h1>Welcome to Koder'+(first?'<i></i>':'')+'</h1>'+
    '<div class="project">'+icon('Folder')+'corner-shop</div>'+
    '<div class="composer"><button data-action="run" class="prompt">'+suggestion+'</button><div class="controls">'+
    button('mode',mode+icon('ChevronDown'),'mode')+'<span class="spacer"></span><small>Sample project</small>'+
    '<button data-action="run" class="primary" aria-label="Run example">'+icon('CornerDownLeft')+'</button></div></div>'+
    '<div class="choices">'+button('cart','Cart totals',key==='cart'?'selected':'')+button('sale','Sale prices',key==='sale'?'selected':'')+'</div>';
  } else {
    html='<p class="user">'+suggestion+'</p><p>'+s.answer+'</p>';
    if(stage==='answer') html+=button('build','Show the fix','primary');
    if(stage==='review') html+=code(s,true,false)+'<div class="row">'+button('apply',icon('Check')+'Apply','primary')+button('decline','Decline','outline')+'</div>';
    if(applied) html+='<p class="good">'+icon('Check')+s.test+' = $'+s.result(true)+'. Saved in the demo.</p>'+button('undo',icon('Undo2')+'Undo','outline');
    if(stage==='declined'||stage==='undone') html+='<p>'+(stage==='declined'?'Change declined.':'Change undone.')+' The original code is back in place.</p>'+button('build','Review again','outline');
    html+=button('reset','New chat','again');
  }
  scene.innerHTML='<div class="inner '+(start&&!fileOpen?'welcome':'')+'">'+html+'</div>';
  if(first&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const heading=$('h1'), copy=heading.firstChild;
    const full=copy.data;
    let pos=0;
    copy.data='';
    const timer=setInterval(()=>{
      copy.data=full.slice(0,++pos);
      if(!heading.isConnected||pos>=full.length)clearInterval(timer);
    },55);
  }
  first=false;
  scene.scrollTop=0;
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button');
  if(!target)return;
  const action=target.dataset.action;
  if(action==='theme'){
    const dark=document.body.classList.toggle('dark');
    target.innerHTML=icon(dark?'Sun':'Moon');
    target.setAttribute('aria-label','Switch to '+(dark?'light':'dark')+' mode');
    return;
  }
  if(action==='sidebar'){ $('#workspace').classList.toggle('collapsed');return; }
  if(action==='file'||action==='code'){fileOpen=!fileOpen;}
  else {
    fileOpen=false;
    if(action==='cart'||action==='sale'){key=action; stage=target.closest('aside')?'review':'start';if(stage==='review')mode='Build';}
    if(action==='home'||action==='reset'){stage='start';key='cart';mode='Build';}
    if(action==='mode') mode=mode==='Build'?'Ask':'Build';
    if(action==='run') stage=mode==='Ask'?'answer':'review';
    if(action==='build'){mode='Build';stage='review';}
    if(action==='apply') stage='applied';
    if(action==='decline') stage='declined';
    if(action==='undo') stage='undone';
  }
  draw();
  if(!target.isConnected) {
    const next=scene.querySelector('[data-action="'+action+'"]')||scene.querySelector('button');
    next?.focus({preventScroll:true});
  }
});
draw();
