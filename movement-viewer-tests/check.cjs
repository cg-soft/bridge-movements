const fs=require('fs'),{movementsFor}=require('../movement-viewer/movements.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
const parse=(f,h)=>{const o={};for(const s of fs.readFileSync(f,'utf8').split('\n## ')){const m=s.match(/^(\d+) tables/);if(m)o[m[1]]=s.split('\n').filter(l=>/^\| \d+ \| .* v /.test(l)).map(l=>l.split('|').slice(2,-1).map(c=>c.trim().match(/^(\S+) v (\S+) \/ (\d+)$/).slice(1)))}return o};
const D=parse(__dirname+'/../24-board-pair-movements.md'),S=parse(__dirname+'/../acblscore-odd-size-setup-sheets.md');
for(let T=3;T<=20;T++)for(const m of movementsFor(T)){const R=m.rounds.length,n=`${T} ${m.name}`,seen=new Set,met=new Set;
 m.rounds.forEach((q,r)=>{ok(q.length==T,n);ok(new Set(q.flatMap(c=>[c.ns,c.ew])).size==2*T,n+' seats r'+r);
  q.forEach(c=>{ok(c.set>=1&&Number.isInteger(c.set),n);for(const p of[c.ns,c.ew]){ok(!seen.has(p+'/'+c.set),n+' repeat board '+p);seen.add(p+'/'+c.set)}const k=[c.ns,c.ew].sort().join();ok(!met.has(k),n+' repeat opp '+k);met.add(k)})});
 {const need=Math.max(...m.rounds.map(q=>Math.max(...q.map(c=>q.filter(d=>d.set==c.set).length))));ok(m.copies==need,`${n} uses ${m.copies} sets, needs ${need}`);m.rounds.forEach((q,r)=>ok(new Set(q.map(c=>c.copy+'/'+c.set)).size==T,`${n} shares R${r+1}`))}
 {m.stands.forEach(s=>m.rounds.forEach((q,r)=>ok(!q.some(c=>c.copy==0&&c.set==(s.index+r)%m.setCount+1),n+' stand R'+(r+1))))}
 m.side.forEach(s=>s.steps.forEach((x,r)=>{const on=m.rounds[r].filter(c=>c.copy==s.copy).map(c=>c.set);ok([...x.out,...x.back,...on].sort((a,b)=>a-b).join()==m.stock[s.copy].join(),`${n} piles lose boards R${r+1}`);if(r){const prev=s.steps[r-1],new_=on.filter(z=>!m.rounds[r-1].some(c=>c.copy==s.copy&&c.set==z));ok(new_.every(z=>prev.out.includes(z)),`${n} draw R${r+1}`);if(x.held)ok(prev.out.length==new_.length,`${n} early refill R${r+1}`)}}));
 if(m.side.length)console.log('  refills after moving to round',m.side.map(s=>'ABC'[s.copy]+':'+s.steps.map((x,r)=>x.held?r+1:0).filter(Boolean)).join(' '));
 ok([24,25].includes(m.played),n+' '+m.played);if(!/^(One-winner )?(Skip )?Mitchell/.test(m.name))ok(m.played==m.inPlay,n+' not all boards');
 if(m.isPick){ // same structure as shared document, up to pair names
  const map={};D[T].forEach((row,t)=>row.forEach((c,r)=>{const q=m.rounds[r][t];ok(q.set==c[2],`${n} set T${t+1} R${r+1}`);[[c[0],q.ns],[c[1],q.ew]].forEach(([a,b])=>{ok((map[a]??=b)==b,`${n} pair T${t+1} R${r+1}`)})}));
  if(S[T])S[T].forEach((row,t)=>row.forEach((c,r)=>{const q=m.rounds[r][t],sw=r==R-1&&!m.pivots.includes(t+1);ok((sw?[q.ew,q.ns]:[q.ns,q.ew]).join()==c.slice(0,2).join()&&q.set==c[2],`${n} setup sheet T${t+1} R${r+1}`)}))}
 console.log(n,`${R}x${m.per}`,`${m.played}/${m.inPlay}`,'copies',m.copies,'met',m.met+'/'+m.field)}
for(const T of [3,4,5]){const m=movementsFor(T)[0],n={3:5,4:6,5:8}[T],tb=(r,p)=>m.rounds[r].findIndex(c=>c.ns==p||c.ew==p);let f=true;for(let r=1;r<m.rounds.length;r++)for(let p=1;p<=n;p++)if(tb(r,p)!==tb(r-1,p===1?n:p-1))f=false;ok(f===/one lower/.test(m.pairs),T+' Howell follow text');if(f)ok(m.pairs.includes('pair 1 follows pair '+n+'.'),T+' wrap')}
for(let T=3;T<=20;T++){const l=movementsFor(T);l.filter(m=>m.winners==2).forEach(m=>{const o=l.find(x=>x.name=='One-winner '+m.name),R=m.rounds.length;ok(o,T+' '+m.name+' lacks one winner');if(!o)return;
 ok(o.switchFrom==R-(R>=12?2:1)&&!o.pivots.length&&m.switchFrom===null,T+' switch point');ok(new Set(o.rounds.flat().flatMap(c=>[+c.ns,+c.ew])).size==2*T,T+' numbering');
 m.rounds.forEach((q,r)=>q.forEach((c,i)=>{const d=o.rounds[r][i];ok(d.set==c.set&&d.copy==c.copy&&+d.ns==+c.ns.slice(4)&&+d.ew==+c.ew.slice(4)+T,T+' same seats')}));ok(!/[NE]-[SW] pairs/.test(o.pairs),T+' pair text')});
 l.filter(m=>/Hesitation/.test(m.name)).forEach(m=>ok(m.switchFrom==m.rounds.length-1&&m.pivots.length,T+' hesitation switch'))}
console.log(bad?bad+' failures':'ALL PASS');

{const e=require('child_process').execFileSync('python3',['-c',`import zipfile,json;z=zipfile.ZipFile('${__dirname}/../movement-viewer/PAIRS24.zip');print(json.dumps({n:z.read(n).hex() for n in z.namelist()}))`],{maxBuffer:1e8});const F=JSON.parse(e);let n=0;
for(let T=3;T<=20;T++)for(const m of movementsFor(T)){n++;const R=m.rounds.length,d=Buffer.from(F['PAIRS24/'+m.file+'.MOV']||'','hex'),x=[];for(let t=0;t<T;t++)for(let r=0;r<R;r++){const c=m.rounds[r][t],p=[c.ns,c.ew].map(v=>+v.replace(/^\D+/,''));if(m.switchFrom!==null&&r>=m.switchFrom&&!m.pivots.includes(t+1))p.reverse();x.push(...p,c.set)}
ok(d.length==707+3*T*R&&d.subarray(707).equals(Buffer.from(x))&&d.subarray(0,6).equals(Buffer.from([0x5d,0x8d,m.winners==1?1:0,T,R,m.setCount])),'zip file '+m.file)}
ok(Object.keys(F).length==n+1,'zip file count');console.log(n+' zip files compared:',bad?'FAIL':'ALL PASS')}

{let n=0;const W={M0303:9,'M0303-S':9,M0403:9,'M0403-S':9,M1912:1,'M1912-S':1,M2012:1,'M2012-S':1};
for(let T=3;T<=20;T++)for(const m of movementsFor(T)){ok((W[m.file]??null)===m.suggests,m.file+' suggestion note');for(const k of['about','result']){const f=`${__dirname}/../movement-viewer/acblscore/${m.file}-${k}.png`;ok(fs.existsSync(f)&&fs.statSync(f).size>800,'picture '+f);n++}}
ok(fs.readdirSync(__dirname+'/../movement-viewer/acblscore').length===n,'picture count');console.log(n+' ACBLscore pictures:',bad?'FAIL':'ALL PASS')}
