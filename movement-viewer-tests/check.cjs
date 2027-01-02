const fs=require('fs'),{movementsFor}=require('../movement-viewer/movements.js');
// Every movement of both games at a size, and the games one at a time.
const GAMES=['club','tournament'],both=T=>GAMES.flatMap(g=>movementsFor(T,g));
let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
const parse=(f,h)=>{const o={};for(const s of fs.readFileSync(f,'utf8').split('\n## ')){const m=s.match(/^(\d+) tables/);if(m)o[m[1]]=s.split('\n').filter(l=>/^\| \d+ \| .* v /.test(l)).map(l=>l.split('|').slice(2,-1).map(c=>c.trim().match(/^(\S+) v (\S+) \/ (\d+)$/).slice(1)))}return o};
const D=parse(__dirname+'/../24-board-pair-movements.md'),S=parse(__dirname+'/../acblscore-odd-size-setup-sheets.md'),D2=parse(__dirname+'/../26-28-board-pair-movements.md');
for(const game of GAMES)for(let T=3;T<=20;T++)for(const m of movementsFor(T,game)){const R=m.rounds.length,n=`${T} ${m.name}`,seen=new Set,met=new Set;
 m.rounds.forEach((q,r)=>{ok(q.length==T,n);ok(new Set(q.flatMap(c=>[c.ns,c.ew])).size==2*T,n+' seats r'+r);
  q.forEach(c=>{ok(c.set>=1&&Number.isInteger(c.set),n);for(const p of[c.ns,c.ew]){ok(!seen.has(p+'/'+c.set),n+' repeat board '+p);seen.add(p+'/'+c.set)}const k=[c.ns,c.ew].sort().join();ok(!met.has(k),n+' repeat opp '+k);met.add(k)})});
 {const need=Math.max(...m.rounds.map(q=>Math.max(...q.map(c=>q.filter(d=>d.set==c.set).length))));ok(m.copies==need,`${n} uses ${m.copies} sets, needs ${need}`);m.rounds.forEach((q,r)=>ok(new Set(q.map(c=>c.copy+'/'+c.set)).size==T,`${n} shares R${r+1}`))}
 {m.stands.forEach(s=>m.rounds.forEach((q,r)=>ok(!q.some(c=>c.copy==0&&c.set==(s.index+r)%m.setCount+1),n+' stand R'+(r+1))))}
 m.side.forEach(s=>s.steps.forEach((x,r)=>{const on=m.rounds[r].filter(c=>c.copy==s.copy).map(c=>c.set);ok([...x.out,...x.back,...on].sort((a,b)=>a-b).join()==m.stock[s.copy].join(),`${n} piles lose boards R${r+1}`);if(r){const prev=s.steps[r-1],new_=on.filter(z=>!m.rounds[r-1].some(c=>c.copy==s.copy&&c.set==z));ok(new_.every(z=>prev.out.includes(z)),`${n} draw R${r+1}`);if(x.held)ok(prev.out.length==new_.length,`${n} early refill R${r+1}`)}}));
 if(m.side.length)console.log('  refills after moving to round',m.side.map(s=>'ABC'[s.copy]+':'+s.steps.map((x,r)=>x.held?r+1:0).filter(Boolean)).join(' '));
 ok((game==='club'?[24,25]:[26,27,28]).includes(m.played),n+' '+m.played);if(game!=='club'||!/^(One-winner )?(Skip )?Mitchell/.test(m.name))ok(m.played==m.inPlay,n+' not all boards');
 if(m.isPick){ // same structure as shared document, up to pair names
  const map={};(game==='club'?D:D2)[T].forEach((row,t)=>row.forEach((c,r)=>{const q=m.rounds[r][t];ok(q.set==c[2],`${n} set T${t+1} R${r+1}`);[[c[0],q.ns],[c[1],q.ew]].forEach(([a,b])=>{ok((map[a]??=b)==b,`${n} pair T${t+1} R${r+1}`)})}));
  if(game==='club'&&S[T])S[T].forEach((row,t)=>row.forEach((c,r)=>{const q=m.rounds[r][t],sw=r==R-1&&!m.pivots.includes(t+1);ok((sw?[q.ew,q.ns]:[q.ns,q.ew]).join()==c.slice(0,2).join()&&q.set==c[2],`${n} setup sheet T${t+1} R${r+1}`)}))}
 console.log(game,n,`${R}x${m.per}`,`${m.played}/${m.inPlay}`,'copies',m.copies,'met',m.met+'/'+m.field)}
for(const m of[3,4,5,6,7,8].flatMap(both).filter(m=>m.code==='HX')){const T=m.tables,n=2*T-m.stays,tb=(r,p)=>m.rounds[r].findIndex(c=>c.ns==p||c.ew==p);let f=true;for(let r=1;r<m.rounds.length;r++)for(let p=1;p<=n;p++)if(m.file==='HX0304'||tb(r,p)!==tb(r-1,p===1?n:p-1))f=false;ok(f===/one lower/.test(m.pairs),T+' Howell follow text');if(f)ok(m.pairs.includes('pair 1 follows pair '+n+'.'),T+' wrap')}
for(let T=3;T<=20;T++){const l=both(T);l.filter(m=>m.winners==2).forEach(m=>{const o=l.find(x=>x.file==m.file+'-S'&&x.name=='One-winner '+m.name),R=m.rounds.length;ok(o,T+' '+m.name+' lacks one winner');if(!o)return;
 ok(o.switchFrom==R-(R>=12?2:1)&&!o.pivots.length&&m.switchFrom===null,T+' switch point');ok(new Set(o.rounds.flat().flatMap(c=>[+c.ns,+c.ew])).size==2*T,T+' numbering');
 m.rounds.forEach((q,r)=>q.forEach((c,i)=>{const d=o.rounds[r][i];ok(d.set==c.set&&d.copy==c.copy&&+d.ns==+c.ns.slice(4)&&+d.ew==+c.ew.slice(4)+T,T+' same seats')}));ok(!/[NE]-[SW] pairs/.test(o.pairs),T+' pair text')});
 l.filter(m=>/Hesitation/.test(m.name)).forEach(m=>ok(m.switchFrom==m.rounds.length-1&&m.pivots.length,T+' hesitation switch'))}
console.log(bad?bad+' failures':'ALL PASS');

{const e=require('child_process').execFileSync('python3',['-c',`import zipfile,json;z=zipfile.ZipFile('${__dirname}/../movement-viewer/PAIRS.zip');print(json.dumps({n:z.read(n).hex() for n in z.namelist()}))`],{maxBuffer:1e8});const F=JSON.parse(e);let n=0;
const {withLatePair}=require('../movement-viewer/movements.js');for(const T of[...Array.from({length:18},(_,i)=>i+3),6.5])for(const b of T===6.5?movementsFor(T).filter(m=>m.latePair):both(T))for(const m of[b,withLatePair(b)]){if(!m)continue;n++;const L=+!!m.latePair,T=m.tables,R=m.rounds.length,name=m!==b?b.lateFile:b.file,d=Buffer.from(F['PAIRS/'+name+'.MOV']||'','hex'),x=[];for(let t=0;t<T;t++)for(let r=0;r<R;r++){const c=m.rounds[r][t],p=[c.ns,c.ew].map(v=>+v.replace(/^\D+/,''));if(m.switchFrom!==null&&r>=m.switchFrom&&!m.pivots.includes(t+1))p.reverse();x.push(...p,c.set)}
 // The half-table: whoever sits out, N-S, against a phantom E-W, no boards. Round 1 must match the normal file.
 const ph=m.winners==1?2*T+2:T+1;if(L)for(const p of m.sitsOut)x.push(+p.replace(/^\D+/,''),ph,0);
 if(m!==b){const o=Buffer.from(F['PAIRS/'+b.file+'.MOV'],'hex');for(let t=0;t<T;t++){const i=707+3*t*R;ok(o.subarray(i,i+3).equals(d.subarray(i,i+3)),'round 1 moved '+name)}}
ok(d.length==707+3*(T+L)*R&&d.readInt8(668)===(L?(m.winners==1?ph:-ph):0)&&d.subarray(707).equals(Buffer.from(x))&&d.subarray(0,6).equals(Buffer.from([0x5d,0x8d,m.winners==1?1:0,T+L,R,m.setCount])),'zip file '+name)}
ok(Object.keys(F).length==n+1,'zip file count');console.log(n+' zip files compared:',bad?'FAIL':'ALL PASS')}

{let n=0;const W={M0303:9,'M0303-S':9,M0403:9,'M0403-S':9,M1912:1,'M1912-S':1,M2012:1,'M2012-S':1};
for(const m of[...Array.from({length:18},(_,i)=>both(i+3)).flat(),movementsFor(6.5)[1]]){ok((W[m.file]??null)===m.suggests,m.file+' suggestion note');ok(({W1109:33,W1513:30,W1713:26,W1913:26}[m.file]??null)===m.acblLists,m.file+' ACBLscore own file note');for(const k of['about','result']){const f=`${__dirname}/../movement-viewer/acblscore/${m.file}-${k}.png`;ok(fs.existsSync(f)&&fs.statSync(f).size>800,'picture '+f);n++}}
ok(fs.readdirSync(__dirname+'/../movement-viewer/acblscore').length===n,'picture count');console.log(n+' ACBLscore pictures:',bad?'FAIL':'ALL PASS')}

// A late pair joins from round 2: only the seat it takes changes, one pair sits out each round, nobody
// sits out twice, and nobody repeats a board or an opponent. Only the two-winner 3-table Mitchell can't take one.
{const {withLatePair}=require('../movement-viewer/movements.js');let n=0;const none=[],t0=Date.now();
for(let T=3;T<=20;T++)for(const m of both(T)){const before=JSON.stringify(m.rounds),l=withLatePair(m);ok(JSON.stringify(m.rounds)===before,m.file+' late pair altered the movement');if(!l){none.push(m.file);continue}n++;
 const P=m.rounds[0].flatMap(c=>[c.ns,c.ew]);ok(!P.includes(l.latePair),m.file+' late number');ok(new Set(l.sitsOut).size===m.rounds.length&&l.sitsOut[0]===l.latePair,m.file+' sit-outs');
 const seen=new Set,met=new Set;l.rounds.forEach((q,r)=>{const here=q.flatMap(c=>[c.ns,c.ew]);ok(new Set([...here,l.sitsOut[r]]).size===2*T+1,m.file+' late seats R'+(r+1));
  let changed=0;q.forEach((c,i)=>{const o=m.rounds[r][i];ok(c.set===o.set&&c.copy===o.copy,m.file+' late boards');for(const s of['ns','ew'])if(c[s]!==o[s]){changed++;ok(c[s]===l.latePair&&o[s]===l.sitsOut[r]&&(m.winners===1||s==='ns'),m.file+' late seat R'+(r+1))}
   for(const p of[c.ns,c.ew]){ok(!seen.has(p+'/'+c.set),m.file+' late repeat board '+p);seen.add(p+'/'+c.set)}const k=[c.ns,c.ew].sort().join();ok(!met.has(k),m.file+' late repeat opponent '+k);met.add(k)});ok(changed===(r?1:0),m.file+' late changes R'+(r+1))})}
ok(none.join()==='M0303,M0909',"can't take a late pair: "+none);console.log(n+' movements with a late pair, '+(Date.now()-t0)+' ms:',bad?'FAIL':'ALL PASS')}

// Half sizes: the next full size with one stationary N-S pair missing. Same seats, boards and file; nobody sits out
// twice, no two tables need the same stack, no more sets than the full size, and no longer a sit-out than a late pair's.
{const {withLatePair}=require('../movement-viewer/movements.js');let n=0;const saved=[];
for(const g of GAMES)for(let T=4;T<=20;T++){const F=movementsFor(T,g),H=movementsFor(T-.5,g).filter(m=>!m.latePair);ok(F.length===H.length&&H[0].isPick,T+' half list');if(!(g==='tournament'&&T===8))ok(H[0].per<=movementsFor(T-1,g)[0].per,T+' longer sit-out');
 H.forEach((m,k)=>{const f=F[k],{table:t,missing}=m.half,name=m.file+' half';n++;ok(m.file===f.file&&m.per===f.per&&m.played===f.played&&m.inPlay===f.inPlay,name+' same movement');ok(!withLatePair(m),name+' late');
  const out=[],used=m.stock.map(()=>new Set);m.rounds.forEach((q,r)=>{const o=f.rounds[r];q.forEach((c,i)=>{ok(c.ns===o[i].ns&&c.ew===o[i].ew&&c.set===o[i].set,name+' seats');if(c.copy>=0)used[c.copy].add(c.set);else ok(i===t-1,name+' boards missing')});
   ok(q[t-1].ns===missing,name+' missing pair moved');out.push(q[t-1].ew);const b=q.filter(c=>c.copy>=0).map(c=>c.copy+'/'+c.set);ok(new Set(b).size===b.length,name+' shares R'+(r+1));
   m.stands.forEach(s=>ok(!b.includes('0/'+((s.index+r)%m.setCount+1)),name+' stand'))});
  ok(new Set(out).size===m.rounds.length&&out.join()===m.sitsOut.join(),name+' sit-outs');ok(used.every((s,c)=>[...s].sort((a,b)=>a-b).join()===m.stock[c].join()),name+' stock');
  m.side.forEach(s=>s.steps.forEach((x,r)=>{const on=m.rounds[r].filter(c=>c.copy===s.copy).map(c=>c.set);ok([...x.out,...x.back,...on].sort((a,b)=>a-b).join()===m.stock[s.copy].join(),name+' piles')}));
  const need=Math.max(...m.rounds.map(q=>{const c={};q.forEach((x,i)=>{if(i!==t-1)c[x.set]=(c[x.set]||0)+1});return Math.max(...Object.values(c))}));ok(m.copies<=f.copies&&m.copies===need,`${name} uses ${m.copies} sets, needs ${need}`);if(m.copies<f.copies)saved.push(T-.5+' '+m.file)})}
console.log(n+' half-table movements, fewer sets at '+saved.join(', ')+':',bad?'FAIL':'ALL PASS')}
if(bad)process.exitCode=1;

// Table mats: following only what the mats say must give back the movement, for every size, late pairs included.
{const {withLatePair}=require('../movement-viewer/movements.js'),{matsFor}=require('../movement-viewer/mats.js');let n=0,pages=0;const num=p=>String(+p.replace(/^\D+/,''));
for(let T=3;T<=20;T+=.5)for(const b of both(T))for(const m of[b,withLatePair(b)]){if(!m)continue;n++;const M=matsFor(m),name=`${T} ${m.file} mats`,R=m.rounds.length;pages+=M.length;ok(M.length===m.tables+(m.latePair?1:0),name+' count');
 for(let r=0;r<R;r++)m.rounds[r].forEach((c,i)=>{const q=M[i].rows[r],h=m.half&&m.half.table===i+1;ok(q.ew===num(c.ew)&&q.ns===(h?null:num(c.ns)),name+' pairs');ok(q.boards===(c.copy<0?null:`${(c.set-1)*m.per+1}-${c.set*m.per}${m.copies>1?' '+'ABC'[c.copy]:''}`),name+' boards');
  ok(q.turn===(!h&&m.switchFrom!==null&&r>=m.switchFrom&&!m.pivots.includes(i+1)),name+' turn');ok(!q.next===(r===R-1),name+' end');if(!q.next)return;
  for(const s of['ns','ew']){const x=q.next[s];if(x===null){ok(h&&s==='ns',name+' empty seat');continue}if(x==='sit out'){ok(num(m.sitsOut[r+1])===q[s],name+' sit-out');continue}
   const t=x.match(/^table (\d+)/),to=t?+t[1]:i+1,side=/N-S/.test(x)?'ns':/E-W/.test(x)?'ew':s;ok(M[to-1].rows[r+1][side]===q[s],`${name} ${q[s]} lost after R${r+1}`)}
  const y=q.next.boards;if(y===null)return;const t=y.match(/^table (\d+)$/);if(y==='stay'||t){const d=m.rounds[r+1][t?t[1]-1:i];ok(d.copy===c.copy&&(d.set===c.set||d.rest===c.set),name+' boards lost')}else ok(!M.some(k=>k.rows[r+1].boards===q.boards)&&/^(collecting [ABC]$|side table|bye-stand)/.test(y),name+' boards place')});
 if(m.latePair)M[m.tables].rows.forEach((q,r)=>{ok(q.out===num(m.sitsOut[r]),name+' half');if(q.next){const [,t,d]=q.next.out.match(/^table (\d+) (.*)$/);ok(M[t-1].rows[r+1][d==='N-S'?'ns':'ew']===q.out,name+' half next')}})}
console.log(`${pages} table mats for ${n} movements:`,bad?'FAIL':'ALL PASS')}
if(bad)process.exitCode=1;

// Guide cards: every pair that changes seats has one, and it matches the movement round by round.
{const {withLatePair}=require('../movement-viewer/movements.js'),{cardsFor}=require('../movement-viewer/mats.js');let n=0;const num=p=>String(+p.replace(/^\D+/,''));
for(let T=3;T<=20;T+=.5)for(const b of both(T))for(const m of[b,withLatePair(b)]){if(!m)continue;const C=cardsFor(m),name=`${T} ${m.file} cards`,at=(q,r,p)=>q[r].findIndex(c=>c.ns===p||c.ew===p);
 const want=b.rounds[0].flatMap(c=>[c.ns,c.ew]).filter(p=>new Set(b.rounds.flatMap((q,r)=>{const i=at(b.rounds,r,p);return i<0?[]:i+(q[i].ns===p?'n':'e')})).size>1);if(m.latePair)want.push(m.latePair);
 ok(C.map(c=>c.title).sort().join()===want.map(p=>m.winners===2?p:'Pair '+p).sort().join(),name+' pairs');
 for(const p of want){n++;const k=C.find(c=>c.title===(m.winners===2?p:'Pair '+p));if(!k)continue;ok(k.rows.flatMap(x=>x.rounds).join()===m.rounds.map((_,r)=>r+1).join(),name+' rounds');m.rounds.forEach((q,r)=>{const w=k.rows.find(x=>x.rounds.includes(r+1)),i=at(m.rounds,r,p);if(i<0){ok(w.table===null&&m.sitsOut[r]===p,name+' out');return}const c=q[i],h=m.half&&m.half.table===i+1;
  ok(+w.table===i+1&&w.sit===(c.ns===p?'N-S':'E-W')&&w.against===(h?null:num(c.ns===p?c.ew:c.ns)),name+' seat');const lo=Math.min(...w.rounds.map(x=>m.rounds[x-1][i].set)),hi=Math.max(...w.rounds.map(x=>m.rounds[x-1][i].set));ok(w.rounds.length===1||hi-lo===w.rounds.length-1&&c.rest,name+' joined rounds');ok(h?w.boards===null:w.boards.startsWith(`${(lo-1)*m.per+1}-${hi*m.per}`),name+' boards');ok(w.turn===(!h&&m.switchFrom!==null&&r>=m.switchFrom&&!m.pivots.includes(i+1)),name+' turn')})}}
console.log(n+' guide cards:',bad?'FAIL':'ALL PASS')}
if(bad)process.exitCode=1;

// The two-way rover: second choice at 6 1/2 tables only. Twelve pairs keep the 6-table relay's seats for two rounds each.
{const l=movementsFor(6.5),m=l[1],[base]=movementsFor(6).filter(x=>x.file==='RM0606-S'),ks=[];for(let T=3;T<=20;T+=.5)both(T).forEach((x,i)=>{if(x.latePair)ks.push(T+'/'+i)});ok(ks.join()==='6.5/1'&&l[0].isPick&&!m.isPick,'rover place '+ks);
 ok(m.file==='TR0612'&&m.rounds.length===12&&m.per===2&&m.played===24&&m.inPlay===24&&m.copies===2&&m.switchFrom===10&&!m.half,'rover shape');
 const seen=new Set,met={},seats=[];m.rounds.forEach((q,r)=>{let n=0;q.forEach((c,i)=>{const o=base.rounds[r>>1][i],g=Math.ceil(c.set/2);ok(g===o.set&&Math.ceil(c.rest/2)===g&&c.rest!==c.set&&c.set%2===(r+1)%2&&c.copy===o.copy,'rover boards R'+(r+1));
   for(const s of['ns','ew'])if(c[s]!==o[s]){n++;seats.push(i+1+s);ok(r&&c[s]==='13'&&m.sitsOut[r]===o[s]&&s===(r%2?'ns':'ew'),'rover seat R'+(r+1))}
   for(const [p,v] of[[c.ns,c.ew],[c.ew,c.ns]]){ok(!seen.has(p+'/'+c.set),'rover repeat board '+p);seen.add(p+'/'+c.set);((met[p]??={})[v]??=[]).push(r)}});ok(n===(r?1:0),'rover count R'+(r+1))});
 ok(new Set(m.sitsOut).size===12&&m.sitsOut[0]==='13','rover sit-outs');ok(new Set(seats).size===11,'rover seats');
 const twice=Object.values(met['13']).filter(x=>x.length>1);ok(twice.length===1&&twice[0].length===2,'rover repeat opponents');
 for(const p in met)if(p!=='13')for(const v in met[p])if(v!=='13')ok(met[p][v].every(r=>r>>1===met[p][v][0]>>1),'rover repeat opponents '+p+' '+v);
 m.side.forEach(s=>s.steps.forEach((x,r)=>{const on=m.rounds[r].filter(c=>c.copy===s.copy).flatMap(c=>[c.set,c.rest]);ok([...x.out,...x.back,...on].sort((a,b)=>a-b).join()===m.stock[s.copy].join(),'rover piles R'+(r+1));if(r%2)ok(x.out.join()===s.steps[r-1].out.join()&&!x.held,'rover piles move mid-table')}));
 {const M=require('../movement-viewer/mats.js').matsFor(m);ok(M.length===7&&M.slice(0,6).every(x=>x.notes.some(n=>/all four together/.test(n))),'rover mat note')}
 console.log('two-way rover, meets '+m.metRange+', rover '+m.metLate+':',bad?'FAIL':'ALL PASS')}
if(bad)process.exitCode=1;

// A board set serving exactly one table has one side table; any other has a distributing and a collecting table.
{const {withLatePair}=require('../movement-viewer/movements.js'),{matsFor}=require('../movement-viewer/mats.js');let n=0;const seen=[];
for(let T=3;T<=20;T+=.5)for(const b of both(T))for(const m of[b,withLatePair(b)]){if(!m)continue;const name=T+' '+m.file;ok(!/two places|instead of one|up two/.test(m.pairs),name+' skip wording');let singles=0;
 m.side.forEach(s=>{const at=new Set(m.rounds.flatMap(q=>q.flatMap((c,i)=>c.copy===s.copy?[i+1]:[]))),one=at.size===1;ok(!!s.single===one,name+' side table '+s.copy);if(!one)return;n++;const t=[...at][0];
  // One spare group, used in a single round: it waits on the side table before and after.
  if(s.steps.some((x,r)=>m.rounds[r][t-1].copy!==s.copy)){ok(m.stock[s.copy].length===1&&m.rounds.filter(q=>q[t-1].copy===s.copy).length===1&&s.steps.every((x,r)=>x.out.join()===(m.rounds[r][t-1].copy===s.copy?'':m.stock[s.copy].join())),name+' spare');
   const r=m.rounds.findIndex(q=>q[t-1].copy===s.copy),M=matsFor(m)[t-1],place='side table '+'ABC'[s.copy];ok(M.rows[r].next.boards===place&&M.notes.includes(`Take the boards for round ${r+1} from ${place}.`),name+' spare mat');return}
  singles++;
  s.steps.forEach((x,r)=>{ok(!x.held&&!x.back.length&&[...x.out,m.rounds[r][t-1].set].sort((a,b)=>a-b).join()===m.stock[s.copy].join(),name+' side table stock R'+(r+1))});
  // The next boards are in front (last); the ones just played go behind everything else, and the rest keep their order.
  s.steps.forEach((x,r)=>{const next=m.rounds[r+1],p=s.steps[r-1];if(next)ok(x.out[x.out.length-1]===next[t-1].set,name+' side table front R'+(r+1));if(p)ok(x.out.join()===[m.rounds[r-1][t-1].set,...p.out.slice(0,-1)].join(),name+' side table back R'+(r+1))});
  const M=matsFor(m)[t-1],place='side table '+'ABC'[s.copy];ok(M.rows.slice(0,-1).every(q=>q.next.boards===place)&&M.notes.includes(`Take new boards from ${place}.`),name+' side table mat')});
 if(m.side.length){ok(/side table and puts used/.test(m.boards)===singles>0,name+' side table words');ok(/distributing/.test(m.boards)===m.side.some(s=>!s.single),name+' distributing words')}
 if(singles&&m===b)seen.push(T+' '+m.file)}
console.log(n+' single side tables ('+seen.join(', ')+'):',bad?'FAIL':'ALL PASS')}
if(bad)process.exitCode=1;

// Seeding note: only where seating strong pairs side by side is uneven, and the tables named put it right.
{const got=[];let n=0;for(let T=3;T<=20;T+=.5)for(const m of both(T)){const S=m.seeds;if(Number.isInteger(T)&&S)got.push(m.file);if(!S)continue;n++;if(m.half){ok(!S.includes(m.half.table),m.file+' seed at the empty table');continue}
 const met={},at={};m.rounds.forEach(q=>q.forEach(c=>{(met[c.ns]??=new Set).add(c.ew);(met[c.ew]??=new Set).add(c.ns)}));m.rounds[0].forEach((c,i)=>at[i+1]=[c.ns,c.ew]);
 const range=s=>{const P=s.flatMap(t=>at[t]),v=Object.keys(met).map(p=>P.filter(x=>met[p].has(x)).length);return [Math.min(...v),Math.max(...v)]};
 const a=range(S),b=range([1,2,3,4]);ok(a[0]>=2&&a[1]-a[0]<=2&&a[1]-a[0]<b[1]-b[0],m.file+' seeded '+a);ok(b[0]<=1&&b[1]>=4,m.file+' unseeded '+b)}
ok(got.sort().join()===['HW1712','HW1912',...'M1108 M1208 W1208 W1408 M1512 M1612 W1612 M1712 M1812 W1812 M1912 M2012 W2012 W1209 W1613 W1713 W1813 W1913 W2013'.split(' ').flatMap(f=>[f,f+'-S'])].sort().join(),'seeding notes '+got);console.log(n+' seeding notes:',bad?'FAIL':'ALL PASS')}
if(bad)process.exitCode=1;

// Links name the tables and the file, so within a table count no two choices may share a file name.
{const {withLatePair}=require('../movement-viewer/movements.js');let n=0;for(let T=3;T<=20;T+=.5){const ids=both(T).flatMap(m=>m.halfSize||!withLatePair(m)?[m.file]:[m.file,m.lateFile]);n+=ids.length;ok(new Set(ids).size===ids.length,T+' link names');ids.forEach(f=>ok(/^[\w-]+$/.test(f),f+' in a link'))}
console.log(n+' links:',bad?'FAIL':'ALL PASS')}
if(bad)process.exitCode=1;

// Boards come off the top of every pile and go back underneath.
{const {withLatePair}=require('../movement-viewer/movements.js');let n=0;const turned=new Set;
const same=(a,b)=>a.join()===b.join();
for(let T=3;T<=20;T+=.5)for(const b of both(T))for(const m of[b,withLatePair(b)]){if(!m)continue;const on=(r,c,s)=>m.rounds[r].some(x=>x.copy===c&&(x.set===s||x.rest===s));
 const fifo=(was,now,r,c,w)=>{const k=was.findIndex(s=>!on(r,c,s)),left=k<0?[]:was.slice(k);n++;ok(left.every(s=>!on(r,c,s)),w+' not off the top');ok(same(left,now.slice(0,left.length))&&now.slice(left.length).every(s=>on(r-1,c,s)),w+' not underneath')};
 m.side.forEach(s=>{for(let r=1;r<m.rounds.length;r++){const p=s.steps[r-1],x=s.steps[r],w=`${T} ${m.file} set ${s.copy} R${r+1}`,top=a=>[...a].reverse();
  if(s.single){fifo(top(p.out),top(x.out),r,s.copy,w);continue}
  fifo(p.back,x.held||x.back,r,s.copy,w);
  if(x.held){ok(p.out.every(z=>on(r,s.copy,z)),w+' early refill');ok(same(x.held,s.reversed?x.out:top(x.out)),w+' order moving across');if(s.reversed)turned.add(T+' '+m.file)}else fifo(top(p.out),top(x.out),r,s.copy,w)}
  ok(/end up on top/.test(m.boards)===m.side.some(z=>z.reversed),T+' '+m.file+' reversing words')});
 m.waiting.forEach((steps,c)=>steps.forEach((q,r)=>{const w=`${T} ${m.file} waiting ${c} R${r+1}`;ok(same(q.flat().sort((a,b)=>a-b),m.stock[c].filter(s=>!on(r,c,s))),w);ok(q.length<3,w+' piles');if(r)q.forEach((now,i)=>fifo(steps[r-1][i]||[],now,r,c,w))}))}
console.log(n+' pile moves, reversed: '+[...turned].join(', ')+':',bad?'FAIL':'ALL PASS')}
if(bad)process.exitCode=1;
// ACBL's choice: every size has an entry; a marked file is in the list; no note exactly when ACBL's choice is the recommended one (or has a listed reason).
{const {acbl}=require('../movement-viewer/movements.js');let n=0,marks=0;for(const g of['club','tournament'])for(let T=3;T<=20;T+=.5){const a=acbl(T,g),l=movementsFor(T,g),pick=l.find(m=>m.isPick);n++;
 if(a.file){marks++;ok(l.filter(m=>m.file===a.file).length===1,g+T+' ACBL mark '+a.file)}ok(a.file===pick.file||a.note,g+T+' ACBL note missing');
 for(const w of a.note.match(/same (\d\d) boards/g)||[])ok(+w.match(/\d\d/)[0]===pick.played,g+T+' note boards');ok(T%1===0||!/every pair plays the same/.test(a.note),g+T+' sit-out note');ok((g==='club'&&T>=16)===/No movement here is marked ACBL/.test(a.note)&&(g!=='club'||T<16||!a.file),g+T+' no-mark note');ok(!/undefined|\$\{/.test(a.note),g+T+' note text')}
console.log(n+' sizes with ACBL advice, '+marks+' marked:',bad?'FAIL':'ALL PASS')}
