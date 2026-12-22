const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog')
const paths={
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 star:'m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1Z',
 chart:'M4 20V10m7 10V4m7 16v-7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3h.01',
 arrow:'M4 12h16m-6-6 6 6-6 6',next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
 shuffle:'M3 6h2q3 0 7 6t6 6h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m5-6q2-3 4-3h3m-3-3 3 3-3 3',
 check:'m4 12 5 5 11-11',close:'m6 6 12 12M6 18 18 6',
 flip:'M4 10a8 8 0 0 1 14-4l2 3m0-5v5h-5M20 14a8 8 0 0 1-14 4l-2-3m0 5v-5h5',
 file:'M14 2H5v20h14V7Zm0 0v6h5M9 12h6m-6 4h4',
 cards:'M6 6h15v14H6zM3 16V3h14',pen:'M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4'
}
const ic=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const titles=['动词分类与基本形','ます形及相关句型','て形及相关句型 ①','て形相关句型 ②','た形及相关句型','ない形及相关句型','动词活用总结','敬体与简体','简体小句']
const nums=titles.map((_,i)=>9+i),num=n=>String(n).padStart(2,'0'),lesson=n=>words.filter(x=>x.n===n)
const verbs=[...lesson(0),...words.filter(x=>x.n!==0&&x.pos.includes('动词'))]
const wordOrigin=x=>x.n===0?'N5 补充':'第 '+num(x.n)+' 课'
const verbFilters={all:'全部动词',foundation:'N5 补充',course:'课内动词',one:'一类动词',two:'二类动词',three:'三类动词',again:'待复习',star:'已收藏'}
const read=()=>{try{return JSON.parse(localStorage.hanabiyori)||{}}catch{return {}}}
const db={errors:{},runs:{},modes:{},marks:{},stars:{},sessions:{},tests:{},...read()}
if(db.examVersion!==2){Object.assign(db,{runs:{},tests:{},modes:{},errors:{},examVersion:2})}
let timer,player,page,n,session,back=false,quiz
function toast(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2200)}
function save(){try{localStorage.hanabiyori=JSON.stringify(db)}catch{toast('浏览器未能保存进度')}}
const active=x=>db.marks[x.w]===1,done=n=>lesson(n).filter(active).length
function scene(n){if(n===17)return '<div class="scene seashore"></div>';const i=n-9;return `<div class="scene"><img alt="" loading="lazy" decoding="async" fetchpriority="low" src="assets/scenes.webp" style="left:-${(i%2)*100}%;top:${50-(Math.floor(i/2)*100+50)*1.8}%" ></div>`}
const star=x=>`<button class="icon ${db.stars[x.w]?'gold':''}" data-star="${x.w}" aria-label="${db.stars[x.w]?'取消收藏':'收藏'}">${ic('star')}</button>`
const sound=(x,key=x.w)=>`<button class="sound" data-sound="${key}" aria-label="播放${x.w}" title="${x.src}">${ic('sound')}</button>`
const link=n=>'#cards/'+n
function home(){
 const last=db.last||9
 main.innerHTML=`<section class="hero"><div class="cover"></div><div class="pattern"></div>
 <div class="petals">${[[2,16,24],[34,15,42],[45,34,20],[38,78,65],[29,68,145],[4,88,53],[43,8,77],[48,66,140],[25,5,110]].map(([l,t,r],i)=>`<i style="left:${l}%;top:${t}%;transform:rotate(${r}deg) scale(${.45+i%3*.3})"></i>`).join('')}</div>
 <div class="intro"><div class="eyebrow"><b>JLPT N5</b><span></span>第 09 – 17 课</div>
 <h1>日语复习手帖</h1>
 <p lang="ja">今日も、少しずつ。</p>
 <a class="primary" href="${link(last)}">${db.last?'继续复习':'开始复习'} <em>·</em> 第 ${num(last)} 课 ${ic('arrow')}</a></div></section>
 <a class="verb-entry" href="#verbs"><span class="verb-symbol" lang="ja">動</span><div><h3>动词总复习</h3><small>${verbs.length} 个动词　·　含 ${lesson(0).length} 个 N5 补充动词</small></div><span class="verb-count">已掌握 ${verbs.filter(active).length} / ${verbs.length}</span>${ic('next')}</a>
 <section class="sectionHead"><h2><img src="assets/sakura.svg" alt="">课程目录</h2><small>全 ${nums.length} 课　·　${words.length-lesson(0).length} 个单词</small><div class="toggle">${['grid','list'].map((k,i)=>`<button aria-label="${i?'列表':'卡片'}视图" data-view="${i}" class="${+!!db.list===i?'selected':''}">${ic(k)}</button>`).join('')}</div></section>
 <section class="courses ${db.list?'list':''}">${nums.map(n=>{
 let d=done(n),len=lesson(n).length
 return `<a class="course" href="${link(n)}">${scene(n)}<b class="num">第 ${num(n)} 课</b><div class="details"><h3>${titles[n-9]}</h3>
 <div class="stats">${ic('cards')}${len} 个单词 <span></span>${ic('book')}${lectures[n].length} 个知识点</div>
 <div class="progress"><div><i style="width:${d/len*100}%"></i></div>${Math.round(100*d/len)}%</div></div></a>`
 }).join('')}</section>`
}
$('#search').innerHTML=ic('search')
$('#info').innerHTML=ic('help')
function render(){
 stopAudio();if(dialog.open)dialog.close()
 const parts=location.hash.slice(1).split('/')
 page=parts[0]||'home'; n=Number(parts[1])
 if(!['verbs','stars','history'].includes(page)&&!nums.includes(n))page='home'
 if(!['verbs','stars','history','home','notes','quiz','cards'].includes(page))page='cards'
 $('nav').innerHTML=[['home','book','复习首页'],['verbs','cards','动词复习'],['stars','star','单词收藏'],['history','chart','学习记录']].map(([id,k,t])=>`<a class="${page===id?'on':''}" href="#${id}">${ic(k)}${t}</a>`).join('')
 if(page==='home')home()
 else if(page==='verbs')verbReview()
 else if(page==='stars')favorites()
 else if(page==='history')historyPage()
 else{
 db.last=n;save()
 main.innerHTML=`<div class="crumb"><a href="#home">${ic('prev')}课程目录</a></div>
 <div class="chapter"><div class="thumb">${scene(n)}</div><div><small>第 ${num(n)} 课</small><h2>${titles[n-9]}</h2></div><select id="chapter" aria-label="切换课程">${nums.map(i=>`<option value="${i}" ${i===n?'selected':''}>第 ${num(i)} 课</option>`).join('')}</select></div>
 <div class="tabs">${[['cards','cards','单词卡'],['notes','book','语法课堂'],['quiz','pen','随堂练习']].map(([id,k,t])=>`<a href="#${id}/${n}" class="${page===id?'on':''}">${ic(k)}${t}</a>`).join('')}</div><section id="content"></section>`
 $('#chapter').onchange=e=>location.hash=page+'/'+e.target.value
 if(page==='notes')teach()
 else if(page==='quiz')training()
 else{session=db.sessions[n];if(!session)newDeck('all');else card()}
 }
 window.scrollTo(0,0)
}
window.onhashchange=render

const filters={all:'全部单词',class:'课堂词',extra:'课后词',again:'待复习',star:'已收藏'}
function verbReview(){
 n='verbs'
 main.innerHTML=`<section class="sectionHead verb-heading"><h2>${ic('cards')}动词总复习</h2><small>${verbs.length} 个动词　·　已掌握 <span id="verbDone"></span></small></section><section id="content"></section>`
 session=db.sessions.verbs
 if(!session||!verbFilters[session.f])return newDeck('all')
 const valid=pool(session.f)
 const selected=session.a[session.i]
 const retained=session.a.filter(w=>valid.includes(w))
 const added=valid.filter(w=>!retained.includes(w))
 session.a=session.random?[...retained,...mix(added)]:valid
 session.i=selected&&session.a.includes(selected)?session.a.indexOf(selected):Math.min(session.i,session.a.length)
 save()
 card()
}
function pool(f){
 const source=n==='verbs'?verbs:n==='stars'?words.filter(x=>db.stars[x.w]):lesson(n)
 return source.filter(x=>({
  all:true,class:!x.after,extra:x.after,again:db.marks[x.w]===-1,star:db.stars[x.w],
  foundation:x.n===0,course:x.n!==0,one:x.pos==='一类动词',two:x.pos==='二类动词',
  three:x.pos==='三类动词'||x.pos==='名词・する动词'
 })[f]).map(x=>x.w)
}
function newDeck(f,random=false){
 let a=pool(f)
 if(random){const first=session?.a[session.i]??a[0];a=mix(a);if(a.length>1&&a[0]===first){const j=1+Math.floor(Math.random()*(a.length-1));[a[0],a[j]]=[a[j],a[0]]}}
 db.sessions[n]=session={f,random,a,i:0};save();card()
}
// Each ending gives the ます, て, ない and た forms, in that order.
const godanEndings={
 う:['います','って','わない','った'],
 く:['きます','いて','かない','いた'],
 ぐ:['ぎます','いで','がない','いだ'],
 す:['します','して','さない','した'],
 つ:['ちます','って','たない','った'],
 ぬ:['にます','んで','なない','んだ'],
 ぶ:['びます','んで','ばない','んだ'],
 む:['みます','んで','まない','んだ'],
 る:['ります','って','らない','った']
}
function formAudioKey(entry,index){
 if(index===0&&entry.pos!=='名词・する动词')return entry.w
 return 'v'+String(words.indexOf(entry)).padStart(3,'0')+'-'+index
}
function verbForms(entry){
 if(!entry.pos.includes('动词'))return ''
 const isSuruNoun=entry.pos==='名词・する动词'
 const base=entry.w+(isSuruNoun?'する':'')
 const reading=entry.r+(isSuruNoun?'する':'')
 let suffix=base.slice(-1)
 let endings
 if(base.endsWith('来る')){
  suffix='来る'
  endings=['来ます','来て','来ない','来た']
 }else if(base.endsWith('行く')){
  endings=['きます','って','かない','った']
 }else if(base==='ある'){
  suffix='ある'
  endings=['あります','あって','ない','あった']
 }else if(entry.pos==='一类动词'){
  endings=godanEndings[suffix]
 }else if(entry.pos==='二类动词'){
  endings=['ます','て','ない','た']
 }else{
  suffix='する'
  endings=['します','して','しない','した']
 }
 const stem=base.slice(0,-suffix.length)
 const kanaStem=reading.slice(0,-suffix.length)
 const labels=['原形','ます形','て形','ない形','た形']
 const rows=[suffix,...endings].map((ending,index)=>{
  const kana=base.endsWith('来る')?kanaStem+['くる','きます','きて','こない','きた'][index]:kanaStem===stem?'':kanaStem+ending
  const key=formAudioKey(entry,index)
  const source=key===entry.w?entry.src:'Google 日语合成'
  return `<button type="button" class="form-row" data-sound="${key}" aria-label="播放${labels[index]} ${stem}${ending}" title="${source}">
   <span class="form-label">${labels[index]}</span>
   <span class="form-word" lang="ja">${stem}<b>${ending}</b></span>
   <span class="form-kana" lang="ja">${kana}</span>
   <span class="form-speaker">${ic('sound')}</span>
  </button>`
 })
 return `<span class="verb-forms" aria-label="动词活用">${rows.join('')}</span>`
}
function card(show=false){
 back=show
 const {a,i,f,random}=session,len=a.length,x=words.find(x=>x.w===a[i])
 const scopes=n==='verbs'?verbFilters:filters
 if(n==='verbs')$('#verbDone').textContent=verbs.filter(active).length
 const asVerb=n==='verbs'&&x?.pos==='名词・する动词'
 const display=asVerb?{...x,w:x.w+'する',r:x.r+'する',pos:'三类动词',src:'Google 日语合成'}:x
 const soundKey=asVerb?formAudioKey(x,0):x?.w
 if(player && player.dataset.word!==soundKey)stopAudio()
 const btn=(act,k,t)=>`<button class="light" data-do="${act}">${ic(k)}${t}</button>`
 $('#content').innerHTML=`<div class="study"><div class="bar"><select aria-label="选择词组" id="scope">${Object.keys(scopes).filter(k=>n!=='stars'||['all','again'].includes(k)).map(key=>`<option value="${key}" ${f===key?'selected':''}>${scopes[key]} · ${pool(key).length}</option>`).join('')}</select>
 ${random?btn('order','list','恢复顺序'):''}${btn('shuffle','shuffle',random?'重新打乱':'打乱顺序')}</div>
 ${x?`<div class="flash ${back?'flipped':''}"><div class="bar"><small>${n==='stars'||n==='verbs'?wordOrigin(x):x.after?'课后练习':'课堂单词'}　${i+1} / ${len}</small>${db.marks[x.w]?`<small>${active(x)?'已掌握':'待复习'}</small>`:''}${star(x)}</div>
 <div class="face"><button class="flip-target" data-do="flip" aria-label="翻转卡片"></button><strong lang="ja">${display.w}</strong>
 ${back?`<div class="kana" lang="ja">${display.r}　<b>${display.t}</b></div><div class="meaning"><small>${display.pos}</small>${x.m}</div>
 ${verbForms(x)}
 <div class="example"><div lang="ja">${x.j}</div><span>${x.c}</span></div>${x.w==='段階'?'<small>易混词　階段（かいだん）才是楼梯。</small>':''}`:'<span class="flipHint">'+ic('flip')+' 点击翻面查看释义</span>'}</div>
 <div class="listen">${sound(display,soundKey)}<span class="audio-status" data-audio-status="${soundKey}" role="status">${player?.dataset.word===soundKey&&!player.paused&&!player.ended?'播放中…':'播放发音'}</span>${back?`<small>${display.src}</small>`:''}</div></div>
 <div class="controls"><button data-do="prev" aria-label="上一个" ${i===0?'disabled':''}>${ic('prev')}</button>
 <button class="retry" data-do="again">${ic('flip')}再复习</button><button class="primary" data-do="yes">${ic('check')}已掌握</button><button data-do="next" aria-label="下一个">${ic('next')}</button></div>
 <p class="hint">← → 切换单词　 ·　 空格翻面　 ·　 R 播放读音</p>`:
 `<div class="panel empty"><h2>${len?'本轮结束':'这组还没有单词'}</h2><p>已掌握 ${pool('all').filter(w=>db.marks[w]===1).length} / ${pool('all').length}　 ·　 待复习 ${pool('again').length}</p>
 ${btn('restart','cards','复习全部')}${pool('again').length?btn('weak','flip','复习薄弱词'):''}${len?btn('prev','prev','返回上一张'):''}</div>`}</div>`
 $('#scope').onchange=e=>newDeck(e.target.value,random)
 if(back&&x?.pos.includes('动词'))loadAudioPack(formAudioKey(x,1))
 if(x)loadAudioPack(soundKey).then(ready=>{
  if(ready && session?.a[session.i]===x.w && a[i+1])loadAudioPack(a[i+1])
 })
}
function action(k){
 const {a,i,f,random}=session
 if(k==='shuffle')return newDeck(f,true)
 if(k==='order')return newDeck(f)
 if(k==='restart'||k==='weak')return newDeck(k==='restart'?'all':'again',random)
 if(k==='flip')return a[i]&&card(!back)
 if(k==='yes'||k==='again')db.marks[a[i]]=k==='yes'?1:-1
 session.i=Math.max(0,Math.min(a.length,i+(k==='prev'?-1:1)));save();card()
}
function audioStatus(word,message,playing=false){
 document.querySelectorAll('[data-audio-status]').forEach(label=>{
  if(label.dataset.audioStatus===word)label.textContent=message
 })
 document.querySelectorAll('[data-sound]').forEach(button=>{
  if(button.dataset.sound===word){
   button.classList.toggle('playing',playing)
   button.classList.remove('preparing')
  }
 })
}
function stopAudio(){
 const previous=player
 player=null
 if(previous){
  previous.pause()
  audioStatus(previous.dataset.word,'播放发音')
 }
}
function play(w){
 if(!w)return
 stopAudio()
 const audio=new Audio()
 audio.dataset.word=w
 audio.preload='auto'
 player=audio
 let version=0,began=false,usingPack=false,networkFailed=false,packFailed=false
 const status=(message,playing=false)=>{
  if(player!==audio)return
  audioStatus(w,message,playing)
  const row=document.querySelector('.form-row[data-sound="'+w+'"]')
  if(row){
   row.classList.toggle('preparing',message.startsWith('正在')||message.startsWith('加载较慢'))
   if(message==='请再点一次喇叭'||message.startsWith('加载较慢'))toast(message)
  }
 }
 function reportFailure(){
  status('加载失败，请重试')
  toast('音频加载失败，请再点一次')
 }
 function start(source,embedded){
  if(player!==audio||began)return
  const attempt=++version
  usingPack=embedded
  audio.src=source
  status('正在准备…')
  audio.play().catch(error=>{
   if(player!==audio||attempt!==version||error.name==='AbortError')return
   if(error.name==='NotAllowedError'){
    status('请再点一次喇叭')
    return
   }
   if(!embedded&&!packFailed){
    networkFailed=true
    status('正在加载本课音频…')
    return
   }
   reportFailure()
  })
 }
 audio.addEventListener('playing',()=>{began=true;status('播放中…',true)})
 audio.addEventListener('waiting',()=>status('正在加载…'))
 audio.addEventListener('ended',()=>status('再听一次'))
 if(audioClips[w]){
  start(audioClips[w],true)
 }else{
  // Start the tiny individual file in the user's tap, and also prepare
  // the course pack for this and later cards.
  start('audio/'+encodeURIComponent(w)+'.mp3?v=fast4',false)
  loadAudioPack(w).then(ready=>{
   if(player!==audio||began||usingPack)return
   if(ready&&audioClips[w])start(audioClips[w],true)
   else{
    packFailed=true
    if(networkFailed)reportFailure()
   }
  })
 }
 setTimeout(()=>{
  if(player===audio&&!began)status('加载较慢，请稍等或重试')
 },6500)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.view!=null){db.list=d.view==='1';save();home()}
 if(d.do)action(d.do)
 if(d.sound)play(d.sound)
 if(d.star){
 db.stars[d.star]=!db.stars[d.star];save()
 document.querySelectorAll('[data-star]').forEach(el=>{if(el.dataset.star===d.star)el.outerHTML=star({w:d.star})})
 syncStars(d.star)
 if(page==='stars')favorites()
 else if(['cards','verbs'].includes(page)&&session.f==='star')card()
 else if(['cards','verbs'].includes(page))$('#scope option[value=star]').textContent='已收藏 · '+pool('star').length
 }
})
document.onkeydown=e=>{
 if(e.key===' '&&e.target.closest('.form-row'))return
 if(!['cards','stars','verbs'].includes(page)||!session||dialog.open||e.target.tagName==='SELECT'||e.altKey||e.ctrlKey||e.metaKey)return
 const op={ArrowLeft:'prev',ArrowRight:'next',' ':'flip'}[e.key]
 if(op){e.preventDefault();action(op)}
 if(e.key.toLowerCase()==='r')play($('.listen [data-sound]')?.dataset.sound)
}
function syncStars(w){
 for(const [key,s] of Object.entries(db.sessions)){
 if(key!=='stars'&&s.f!=='star')continue
 if(key!=='stars'&&!(key==='verbs'?verbs:lesson(+key)).some(x=>x.w===w))continue
 const at=s.a.indexOf(w)
 if(!db.stars[w]&&at>=0){
 s.a.splice(at,1)
 if(at<s.i)s.i--
 if(s.i>=s.a.length)s.i=Math.max(0,s.a.length-1)
 }else if(db.stars[w]&&at<0&&(s.f!=='again'||db.marks[w]===-1)){
 const current=s.a[s.i]
 s.a.push(w)
 if(!s.random)s.a.sort((a,b)=>words.findIndex(x=>x.w===a)-words.findIndex(x=>x.w===b))
 if(current)s.i=s.a.indexOf(current)
 }
 }
 save()
}
function favorites(){
 n='stars'
 const count=pool('all').length
 main.innerHTML=`<div class="sectionHead"><h2>${ic('star')}单词收藏</h2><small>跨课复习 · ${count} 个单词</small></div><section id="content"></section>`
 session=db.sessions.stars
 if(!count){
 session=null;delete db.sessions.stars;save()
 $('#content').innerHTML='<div class="panel empty"><h2>还没有收藏单词</h2><p>点击单词卡右上角的星星，就能在这里一起复习。</p><a class="primary" href="#home">去选课</a></div>'
 }else if(!session||!session.a.length)newDeck('all')
 else card()
}
function historyPage(){
 const count=words.filter(active).length
 main.innerHTML=`<h2>${ic('chart')}学习记录</h2>
 <div class="metrics">${[['已掌握',count],['待复习',words.filter(x=>db.marks[x.w]===-1).length],['未标记',words.filter(x=>!db.marks[x.w]).length]].map(([title,value])=>`<div class="panel"><small>${title}</small><h2>${value}</h2></div>`).join('')}</div>
 ${nums.map(i=>`<a class="panel row" href="${link(i)}"><div class="thumb">${scene(i)}</div><div><small>第 ${num(i)} 课</small><h3>${titles[i-9]}</h3></div><div><b>已掌握 ${done(i)} / ${lesson(i).length}</b><br><small>${db.tests[i]===undefined?'尚未练习':'最近练习 '+db.tests[i]}</small></div>${ic('next')}</a>`).join('')}<p class="hint">学习进度只保存在当前浏览器。</p>`
}
function popup(title,body){
 $('.dlg').innerHTML=`<div class="bar"><h2>${title}</h2><button class="icon" id="close" aria-label="关闭">${ic('close')}</button></div>${body}`
 $('#close').onclick=()=>dialog.close()
 dialog.showModal()
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#search').onclick=()=>{
 popup('查找单词','<input id="query" type="search" placeholder="输入日文、假名或中文" aria-label="查找单词"><div id="results"></div>')
 const field=$('#query')
 field.focus()
 field.oninput=()=>{
 const term=field.value.trim()
 const hits=term?words.filter(x=>[x.w,x.r,x.m,...(x.pos==='名词・する动词'?[x.w+'する',x.r+'する']:[])].some(v=>v.includes(term))):[]
 hits.sort((a,b)=>Number(b.w===term||b.r===term)-Number(a.w===term||a.r===term))
 $('#results').innerHTML=hits.map(x=>`<div class="row"><button class="jump" data-jump="${x.w}"><b>${x.w}</b><small>${wordOrigin(x)} · ${x.m}</small></button>${sound(x)}${star(x)}</div>`).join('')||(term?'<p>没有找到匹配的单词</p>':'')
 document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
 const x=words.find(y=>y.w===b.dataset.jump)
 const useVerbs=x.n===0||(page==='verbs'&&verbs.includes(x))
 const a=(useVerbs?verbs:lesson(x.n)).map(y=>y.w)
 const route=useVerbs?'#verbs':link(x.n)
 db.sessions[useVerbs?'verbs':x.n]={a,i:a.indexOf(x.w),f:'all',random:false};save()
 if(location.hash===route)render();else location.hash=route
 })
 }
}
$('#info').onclick=()=>popup('复习指南',`<p>点卡片或按空格翻面，左右方向键换词，R 键重听。点击星星收藏单词，再到「单词收藏」跨课复习。</p>
 <p>「再复习」会将词加入本课待复习组。「已掌握」会更新课程进度。打乱只改变当前组的顺序，浏览器会保存进度。</p>
 <h3>音调怎么看？</h3><p>⓪ 是平板型，后接助词时不降。① 表示在第一拍后下降，② 表示在第二拍后下降，以此类推。并列数字表示多种读法。小っ、ん、长音各占一拍，きゅ等拗音算一拍。</p>
 <h3>动词活用</h3><p>翻面后，点任意一行听该形式的读音。原形沿用词卡录音，名词加する的原形及其他变形使用 Google 日语合成示范。</p>
 <h3>发音来源</h3><p>音调主要沿用课堂标注。「いっしょに」按一緒标注，「気が付く」分词标示。词典示范的音调可能与卡背的某个变体不同。</p>
 <p>原课词卡有 184 段来自 <a href="https://jisho.org/" target="_blank">Jisho</a>，17 段来自东京大学 <a href="https://www.gavo.t.u-tokyo.ac.jp/ojad/chi/pages/home" target="_blank">OJAD</a>，65 段为 Google 日语合成示范。N5 补充卡使用日语合成语音，按常用场景选词，音调参考 UniDic。仅供个人复习。</p>`)
render()
