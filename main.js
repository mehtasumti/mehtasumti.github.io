const $ = selector => document.querySelector(selector);
const modal=$('dialog'), detail=$('#detail');
const ghIcon='<svg aria-hidden="true"><use href="#gh"/></svg>';
function icon(key){
 const service=services[key];
 if(service)return '<img alt="" src="icons/'+service[0]+'.png">';
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+({
   verify:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6Z M8 12l3 3 5-6',
   person:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M4 21v-2a8 6 0 0 1 16 0v2Z',
   restore:'M4 5v6h6 M4 11a8 8 0 1 1 2 7 M12 8v5l3 2',
   transfer:'M8 5h12m-4-4 4 4-4 4 M16 18H4m4 4-4-4 4-4'
 }[key])+'"/></svg>';
}
function lane([label,...nodes]){
 const custom={verify:'Validation',person:'Person',restore:'Recovery',transfer:'Transfer job'};
 return '<div class="lane"><div class="lanelabel">'+label+'</div><div class="path">'+nodes.map(([key,desc])=>'<div class="node">'+icon(key)+'<b>'+(services[key]?.[1]||custom[key])+'</b><small>'+desc+'</small></div>').join('')+'</div></div>';
}
function link([label,path]){return '<a class="inline" target="_blank" rel="noopener" href="https://github.com/mehtasumti/'+path+'">'+ghIcon+label+'</a>'}
function selectProjects(trigger){
 document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b===trigger)));
 const type=trigger.dataset.type;
 let count=0;
 document.querySelectorAll('#cards .card').forEach(card=>{
  const p=projects[card.dataset.i];
  card.hidden=!(type==='all'||type===p.kind||(type==='git'&&p.repos.length));
  if(!card.hidden) count++;
 });
 $('#resultCount').textContent=(count===projects.length?'':count+' of ')+projects.length+' projects';
}
$('.filters').onclick=e=>{const b=e.target.closest('button');if(b)selectProjects(b)};
document.querySelectorAll('a[href="#projects"]').forEach(el=>el.addEventListener('click',()=>selectProjects($('.filters [data-type=all]'))));
function openDetail(html,isProject=false){
 modal.classList.toggle('project',isProject);
 modal.classList.toggle('exercise',!isProject);
 detail.innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 $('.close').focus({preventScroll:true});
}
$('#projects').onclick=e=>{
 if(e.target.closest('a'))return;
 const card=e.target.closest('.card');
 if(!card)return;
 openProject(Number(card.dataset.i));
};
function openProject(i){
 const p=projects[i];
 openDetail(`<div class="eyebrow">${p.label}</div><h2 id="detailtitle">${p.name}</h2><h3>Problem</h3><p>${p.problem}</p><h3>What I built</h3><p>${p.summary}</p><h3>Result</h3><p>${p.result}</p>
 ${p.repos.length?'<div class="sources">'+p.repos.map(link).join('')+'</div>':'<a class="inline" href="Sumti-Mehta-Resume.pdf#page=2" target="_blank" rel="noopener">View project in resume ↗</a>'}
 <figure><figcaption><img src="icons/aws.svg" alt="AWS">Architecture overview</figcaption>${p.lanes.map(lane).join('')}</figure>
 <h3>Design decisions</h3><p>${p.decision}</p><h3>${p.kind==='ai'&&!p.flow?'How the workflow behaves':'What I’d check'}</h3><p>${p.check}</p><h3>${p.lab?'Try the scenario':'What I’d do next'}</h3><p>${p.next}</p>${p.lab?'<button class="btn" data-case="0">Try the rollback simulation</button>':''}`,true);
};
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
const menu=$('.hamburger'),nav=$('nav');
function setMenu(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.querySelector('use').setAttribute('href',open?'#close':'#menu');
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
function active(){
 const links=[...nav.querySelectorAll('a')];
 const atEnd=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3;
 const current=atEnd?links.at(-1):links.filter(a=>$(a.hash).getBoundingClientRect().top<=window.innerHeight*.35).pop()||links[0];
 links.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',active,{passive:true});active();
$('#copy').onclick=async()=>{
 const el=$('#copy');
 try{await navigator.clipboard.writeText($('.contact a').textContent);el.textContent='Copied!'}
 catch{const r=document.createRange();r.selectNodeContents($('.contact a'));window.getSelection().removeAllRanges();window.getSelection().addRange(r);el.textContent='Email selected'}
 setTimeout(()=>el.textContent='Copy email',2400)
};

// The only stored state is the set of completed exercises on this device.
const progressKey='sumti-aws-lab-v1';
let completed=new Set(), currentCase=0, step=0, mistakes=new Set();
try{
 const ids=JSON.parse(localStorage.getItem(progressKey)||'[]');
 completed=new Set(ids.filter(i=>Number.isInteger(i)&&incidents[i]));
}catch{}
function chart(item){
 const data=item.trend,high=Math.max(...data);
 const points=data.map((n,i)=>[10+i*380/(data.length-1),88-76*n/high]);
 const line=points.map(pt=>pt.join(',')).join(' ');
 const x=points[item.baseline][0]-22;
 const last=points.at(-1);
 return `<div class="spark"><div class="metric"><b>${item.metric}</b><strong>${data.at(-1)}${item.unit}</strong></div>
 <svg viewBox="0 0 400 100" role="img" aria-label="${item.metric}, from ${data[0]}${item.unit} to ${data.at(-1)}${item.unit}">
 <path d="M10 12H390M10 50H390M10 88H390" stroke="#dce7f4"/>
 <polygon points="10,88 ${line} 390,88" fill="#d7e9fc" opacity=".65" stroke="none"/>
 <path d="M${x} 6V94" stroke="#6883a2" stroke-dasharray="3 5"/>
 <polyline points="${line}" stroke="#1d61b2" stroke-width="3.5"/>
 <circle cx="${last[0]}" cy="${last[1]}" r="5" fill="#1d61b2" stroke="white"/></svg>
 <div class="metric"><small>Before · ${data[0]}${item.unit}</small><small>${item.mark}</small></div></div>`;
}
function showPicker(){
 $('#progressText').textContent=completed.size+' of '+incidents.length+' solved';
 $('.progress progress').value=completed.size;
 $('#picker').innerHTML=incidents.map((item,i)=>`<button data-select="${i}" aria-pressed="${i===currentCase}"><img alt="" src="icons/${item.icon}.png"><span><b>${item.title}</b><small>${item.service}</small></span>${completed.has(i)?'<span class="tick" aria-label="Solved">✓</span>':''}</button>`).join('');
 const item=incidents[currentCase];
 $('#brief').innerHTML=`<h3>${item.headline}</h3><p>${item.brief}</p>${chart(item)}<div class="lab-actions"><button class="btn" data-case="${currentCase}">${completed.has(currentCase)?'Play again':'Start the incident'}</button><button class="textbtn" data-random>Surprise me</button></div>`;
}
function choose(i){
 currentCase=i;
 showPicker();
}
$('#picker').onclick=e=>{
 const b=e.target.closest('[data-select]');
 if(!b)return;
 choose(Number(b.dataset.select));
 const selected=$('#picker [aria-pressed=true]');
 selected.focus({preventScroll:true});
 if(window.matchMedia('(max-width:740px)').matches)$('#brief').scrollIntoView({block:'nearest'});
};
function question(){
 const item=incidents[currentCase];
 const [prompt,measure,,...options]=item.steps[step];
 openDetail(`<div class="eyebrow">${item.service} · Decision ${step+1} of 2</div><h2 id="detailtitle">${item.title}</h2>
 <div class="readout"><div>${measure[0]}<strong>${measure[1]}</strong></div><div>${measure[2]}<strong>${measure[3]}</strong></div></div>
 <p>${prompt}</p><div class="choices">${options.map(([label],i)=>`<button data-answer="${i}"><span aria-hidden="true">${'ABC'[i]}</span>${label}</button>`).join('')}</div>
 <div id="response" role="status"></div>
 <div class="lab-actions"><button class="textbtn" data-exit>Choose another case</button><button class="textbtn" data-restart>Restart</button></div>`);
}
function start(i){
 currentCase=i;step=0;mistakes.clear();question();
}
function evaluateAnswer(button){
 const answer=Number(button.dataset.answer);
 const [, ,correct,...options]=incidents[currentCase].steps[step];
 const right=answer===correct;
 if(!right)mistakes.add(step);
 button.classList.add(right?'right':'incorrect');
 button.disabled=true;
 if(right)detail.querySelectorAll('[data-answer]').forEach(el=>el.disabled=true);
 const panel=$('#response');
 panel.className=right?'success':'miss';
 panel.innerHTML=`<b>${right?'Good call':'Try another option'}</b> ${options[answer][1]}${right?'<button class="btn" data-advance>'+(step?'View results':'Next decision')+'</button>':''}`;
 if(right)panel.querySelector('button').focus({preventScroll:true});
 else detail.querySelector('[data-answer]:not(:disabled)').focus({preventScroll:true});
 panel.scrollIntoView({block:'nearest'});
}
const responses=[
 [2,'I’d move traffic back to blue, run a checkout myself and watch errors recover. Then I’d add that exact checkout path to the next release test.'],
 [0,'I’d compare the target group’s health check with the paths the new build serves, fix the mismatch and test the site through the load balancer.'],
 [3,'I’d test a single object with the application role, narrow access to the required prefix and confirm that a different prefix still returns AccessDenied.'],
 [1,'I’d check the message IDs before replaying the batch. Then I’d isolate failed records and test that processing an order twice still creates one order.'],
 [3,'I’d compare NAT traffic with the backup schedule, verify the new storage route and check both the restored files and the next bill.'],
 [4,'I’d inspect the retrieved chunks and document dates, refresh the index and rerun the original question. I’d check the citation against the new policy.']
];
function finish(){
 completed.add(currentCase);
 const [related,action]=responses[currentCase];
 showPicker();
 try{localStorage.setItem(progressKey,JSON.stringify([...completed]))}catch{}
 const item=incidents[currentCase];
 let next=(currentCase+1)%incidents.length;
 if(completed.size<incidents.length)while(completed.has(next))next=(next+1)%incidents.length;
 openDetail(`<div class="eyebrow">Simulation complete</div><h2 id="detailtitle">${item.title}</h2>
 <div class="readout"><div>First try<strong>${2-mistakes.size} of 2</strong></div><div>Cases solved<strong>${completed.size} of ${incidents.length}</strong></div></div>
 <h3>How I’d handle this in real life</h3><p>${action}</p><button class="textbtn" data-related="${related}">Explore ${projects[related].name} →</button>
 <h3>Decision recap</h3><ol class="recap">${item.steps.map((row,i)=>`<li>${row[row[2]+3][0]}<small>${mistakes.has(i)?'Solved after a retry':'Correct on the first try'}</small></li>`).join('')}</ol>
 <div class="lab-actions"><button class="btn" data-case="${next}">Next scenario</button><button class="textbtn" data-restart>Play again</button><button class="textbtn" data-exit>All cases</button></div>`);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.hasAttribute('data-case'))start(Number(b.dataset.case));
 else if(b.hasAttribute('data-related'))openProject(Number(b.dataset.related));
 else if(b.hasAttribute('data-random')){
  const others=incidents.map((_,i)=>i).filter(i=>i!==currentCase);
  const remaining=others.filter(i=>!completed.has(i));
  const picks=remaining.length?remaining:others;
  start(picks[Math.floor(Math.random()*picks.length)]);
 }else if(b.hasAttribute('data-answer'))evaluateAnswer(b);
 else if(b.hasAttribute('data-advance')){if(step===1)finish();else{step++;question()}}
 else if(b.hasAttribute('data-restart'))start(currentCase);
 else if(b.hasAttribute('data-exit')){modal.close();$('#lab').scrollIntoView({block:'start'})}
});
modal.addEventListener('close',()=>{
 if(!modal.classList.contains('exercise'))return;
 const returnToPicker=$('#lab').contains(document.activeElement);
 showPicker();
 if(returnToPicker)$('#brief [data-case]').focus({preventScroll:true});
});
showPicker();

document.documentElement.classList.add('ready');

// A cross-post counts once. Its headline follows the selected publication.
$('.pubfilters').addEventListener('click',e=>{
 const trigger=e.target.closest('[data-pub]');
 if(!trigger)return;
 const publisher=trigger.dataset.pub;
 document.querySelectorAll('[data-pub]').forEach(b=>b.setAttribute('aria-pressed',String(b===trigger)));
 let visible=0;
 document.querySelectorAll('#blog .post').forEach(post=>{
  const links=[...post.querySelectorAll('[data-publisher]')];
  const selected=links.find(a=>publisher==='All'||a.dataset.publisher===publisher);
  post.hidden=!selected;
  if(!selected)return;
  visible++;
  post.querySelector('h3 a').href=selected.href;
  links.forEach(a=>a.hidden=publisher!=='All'&&a!==selected);
 });
 $('#article-count').textContent=visible+' articles';
});

// Default to still images without JavaScript or when the OS requests less motion.
const motionControl=$('.motion');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const covers=[...document.querySelectorAll('img[data-gif]')];
function displayFlows(playing){
 covers.forEach(img=>{
  if(!img.dataset.still)img.dataset.still=img.getAttribute('src');
  img.src=playing?img.dataset.gif:img.dataset.still;
 });
 motionControl.dataset.playing=String(playing);
 motionControl.querySelector('b').textContent=playing?'Pause GIFs':'Play GIFs';
 motionControl.setAttribute('aria-label',playing?'Pause project GIFs':'Play project GIFs');
}
motionControl.hidden=false;
motionControl.addEventListener('click',()=>displayFlows(motionControl.dataset.playing!=='true'));
reducedMotion.addEventListener('change',()=>displayFlows(!reducedMotion.matches));
displayFlows(!reducedMotion.matches);
