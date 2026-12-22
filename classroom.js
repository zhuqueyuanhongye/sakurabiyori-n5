function lines(arr){return arr.map(([j,c,kana])=>`<figure><b lang="ja">${j}</b>${kana?'<div lang="ja">'+kana+'</div>':''}<figcaption>${c}</figcaption></figure>`).join('')}
function teach(){
 const chapters=lectures[n]
 let pattern=0,options='',nav='',body=''
 chapters.forEach((s,i)=>{
  const ix=i+1,examples=examplesFor(n,s)
  const isPattern=s.type==='#'&&![15,16].includes(n)
  const badge=isPattern?'句型'+('一二三四五六七八九十'[pattern++]):s.type==='+'?'补充':s.title==='六个句型对比'?'总结':num(ix)
  const title=s.title.replace(/^补充 · /,'')
  options+=`<option value="part${ix}">${badge}　${title}</option>`
  nav+=`<button data-scroll="part${ix}"><b>${badge}</b>${title.split('　')[0]}</button>`
  body+=`<section><h3 id="part${ix}" class="${s.type==='+'?'addon':''}"><span>${badge}</span><div>${title.split('　')[0]}${title.includes('　')?'<em>'+title.split('　')[1]+'</em>':''}</div></h3>
  ${s.formula?`<div class="formula"><small>${s.type==='%'&&n!==17?'变形':'接续'}</small><b lang="ja">${s.formula}</b></div>`:''}
  ${s.points.map(([a,b])=>`<p>${b?'<strong>'+a+'</strong>　'+b:a}</p>`).join('')}
  ${examples.length?'<h4>例句</h4>'+lines(examples):''}
  ${s.table.length?(s.points.length?'<h4>对照表</h4>':'')+'<div class="table"><table><tbody>'+s.table.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':''}</section>`
 })
 $('#content').innerHTML=`<div class="reader"><select class="jumpLesson" aria-label="本课目录"><option value="">本课目录　·　跳转到知识点</option>${options}<option value="core">课末核心例句</option></select><div class="side panel"><b>本课目录</b>${nav}<button data-scroll="core"><b>★</b>课末核心例句</button>
 <a class="primary" href="#quiz/${n}">去练习 ${ic('arrow')}</a></div>
 <article class="lesson panel"><div class="lessonbar"><small>第 ${num(n)} 课　/　语法课堂</small><label><input type="checkbox" id="hideKana"> 隐藏译文和解析</label></div>
 ${body}
 <h3 id="core">课末核心例句</h3>${lines(core[n].map(([j,c],i)=>[j,c+'<div class="focusnote">语法　'+focusNotes[n][i]+'</div>']))}
 <a class="primary start" href="#quiz/${n}">开始随堂练习 ${ic('arrow')}</a></article></div>`
 document.querySelectorAll('[data-scroll]').forEach(b=>b.onclick=()=>$('#'+b.dataset.scroll).scrollIntoView({behavior:'smooth'}))
 $('.jumpLesson').onchange=e=>{if(e.target.value)$('#'+e.target.value).scrollIntoView();e.target.selectedIndex=0}
 $('#hideKana').onchange=e=>$('.lesson').classList.toggle('hiddenKana',e.target.checked)
}

const groups={V:'文字・語彙',G:'文法',R:'読解',H:'聴解'}
function mix(a){
 const copy=a.slice()
 for(let i=copy.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy
}
function exercises(){return papers[n]}
function training(){
 const all=exercises(),box=$('#content')
 const err=db.errors[n]??=[]
 const saved=db.runs[n]
 const total=all.length
 box.innerHTML=`<div class="training"><div class="panel startBlock"><div><small>JLPT N5　/　第 ${num(n)} 课</small><h2>${total} 题随堂练习</h2><p>全日文出题，提交后查看中文解析。听力为日语合成示范。</p></div><div class="actions">
 ${saved?`<button class="primary" data-mode="continue">${saved.i===saved.ids.length?'查看成绩':'继续第 '+(saved.i+1)+' 题'}</button>`:''}
 <button class="${saved?'light':'primary'}" data-mode="full">${saved?'重新开始':'开始练习'} ${ic('arrow')}</button>
 <button class="light" data-mode="wrong" ${err.length?'':'disabled'}>错题重练 · ${err.length}</button></div></div>
 <div class="sectionHead"><h2>专项练习</h2><small>按题型练习，可随时重做</small></div>
 <div class="choices">${Object.entries(groups).map(([k,v])=>`<button data-mode="${k}" class="panel"><div><b>${v}</b><br><small>${all.filter(x=>x.kind===k).length} 题　${db.modes[n+k]?'上次 '+db.modes[n+k]:''}</small></div>${ic('next')}</button>`).join('')}</div></div>`
 box.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
 const mode=b.dataset.mode
 if(mode==='continue')quiz=saved
 else{
 let set=mode==='full'?all:mode==='wrong'?all.filter(x=>err.includes(x.id)):all.filter(x=>x.kind===mode)
 if(!['full','R'].includes(mode))set=mix(set)
 quiz={mode,ids:set.map(x=>x.id),i:0,pass:[],errors:[]}
 }
 question()
 })
}
function storeRun(){if(quiz.mode==='full')db.runs[n]=structuredClone(quiz);save()}

function question(){
 player?.pause()
 const {mode,ids,i,pass,errors}=quiz,box=$('#content'),all=exercises()
 const total=ids.length,x=all.find(y=>y.id===ids[i])
 const leave='<button class="light" id="leave">もどる</button>'
 if(!x){
 if(mode==='full'){db.tests[n]=pass.length+'/'+total;delete db.runs[n]}
 else if(groups[mode])db.modes[n+mode]=pass.length+'/'+total
 save()
 box.innerHTML=`<div class="panel quiz"><h2>答对 ${pass.length} / ${total} 题</h2><p>${errors.length?'错题已经收好，可以集中再练一次。':'这一组全部答对了！'}</p>
 ${Object.keys(groups).map(k=>{
 const items=all.filter(y=>y.kind===k&&ids.includes(y.id))
 return items.length?`<div class="row">${groups[k]}<b>${items.filter(y=>pass.includes(y.id)).length} / ${items.length}</b></div>`:''
 }).join('')}<div class="actions">${errors.length?'<button class="primary" id="repeat">只练本轮错题</button>':''}${leave}</div></div>`
 if(errors.length)$('#repeat').onclick=()=>{quiz={mode:'wrong',ids:errors,i:0,pass:[],errors:[]};question()}
 $('#leave').onclick=training
 return
 }
 const {kind,q,ans,why,passage,word,id,request,right}=x
 const order=word?ans:mix(ans)
 const index=order.indexOf(right)
 storeRun()
 box.innerHTML=`<section lang="ja" class="panel quiz"><div class="bar"><b>N5　${groups[kind]}　 ${i+1} / ${total}</b>${leave}</div>
 <div class="progress"><div><i style="width:${100*(i+1)/total}%"></i></div></div><p class="direction">${request}</p>
 ${passage?`<div class="reading">${passage}</div>`:''}
 ${word?`<button class="light replay" data-sound="${word}">${ic('sound')} もういちど 聞く</button>`:`<h2>${q}</h2>`}
 <div class="options ${word?'audioOpts':''}">${order.map((v,j)=>`<button class="light opt"><span>${j+1}</span>${word?'':v}</button>`).join('')}</div>
 <div class="actions"><button class="primary" id="submit" disabled>答えを 確認する</button><button class="light" id="skip">わかりません</button></div>
 <div id="feedback" lang="zh-CN" aria-live="polite"></div></section>`
 const buttons=[...box.querySelectorAll('.opt')]
 let choice=-1
 function answer(j){
 const ok=j===index
 ;(ok?pass:errors).push(id)
 db.errors[n]=db.errors[n].filter(k=>k!==id)
 if(!ok)db.errors[n].push(id)
 if(mode==='full'){db.runs[n]=structuredClone({...quiz,i:i+1})}
 save()
 buttons.forEach((b,k)=>{b.disabled=true;b.classList.remove('picked');b.classList.add(k===index?'correct':k===j?'wrong':'neutral')})
 $('.quiz .actions').hidden=true
 $('#feedback').innerHTML=`<b>${ok?'回答正确':'已加入错题'}　·　正确答案 ${index+1}　${word?x.spoken[index]:right}</b>${word?`<p lang="ja">「${q}」<br>${x.spoken.map((a,k)=>(k+1)+'　'+a).join('<br>')}</p>`:''}<p>${why}</p><button class="primary" id="forward">${i+1===total?'查看成绩':'下一题'} ${ic('next')}</button>`
 $('#forward').onclick=()=>{quiz.i++;question()}
 $('#forward').scrollIntoView({block:'nearest'})
 }
 buttons.forEach((b,k)=>b.onclick=()=>{choice=k;buttons.forEach(el=>el.classList.toggle('picked',el===b));$('#submit').disabled=false})
 $('#submit').onclick=()=>answer(choice)
 $('#skip').onclick=()=>answer(-1)
 $('#leave').onclick=()=>{player?.pause();training()}
 if(word)play(word)
 if(box.getBoundingClientRect().top<0)box.scrollIntoView()
}

