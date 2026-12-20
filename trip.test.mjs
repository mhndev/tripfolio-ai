import test from 'node:test';
import assert from 'node:assert/strict';
import {Core,prague,artifactRequest,setupSteps,makeDraft,planRequest,applyPlan,plan,build,parse} from './trip.mjs';
import {readFileSync} from 'node:fs';
const {units,divide,validate,calculate,choose,dates}=Core;
const plain=v=>JSON.parse(JSON.stringify(v));
const ledger=expenses=>calculate({...prague(),currency:'EUR',expenses});
test('public example matches the bundled trip in both languages',()=>{
  assert.deepEqual(plain(validate(prague())),JSON.parse(readFileSync(new URL('./prague.json',import.meta.url))));
  assert.equal(validate(prague('fa')).language,'fa');
});
test('local dates are independent of DST and repeated days',()=>{
  assert.equal(dates('2026-03-28','2026-03-30').length,3);
  assert.throws(()=>dates('2026-02-29','2026-03-01'));
  assert.throws(()=>dates('2026-03-29','2026-03-28'));
});
test('minor units, comma, Persian and Arabic digits, JPY and KWD',()=>{
  assert.equal(units('۱۲٫۳۴'),1234);assert.equal(units('٢,١'),210);
  assert.equal(units('120',Core.precision('JPY')),120);
  assert.equal(units('1.002',Core.precision('KWD')),1002);
  assert.throws(()=>units('2.319'));assert.throws(()=>units('-3'));
});
test('distribute remainders without losing a cent',()=>{
  assert.deepEqual(plain(divide(100,[1,1,1])),[34,33,33]);
  assert.deepEqual(plain(divide(101,[1,0,2])),[34,0,67]);
  for(let n=1;n<100;n++)for(let total=0;total<500;total+=13){
    const res=divide(total,Array.from({length:n},(_,i)=>(i+1)%7));
    assert.equal(res.reduce((a,b)=>a+b),total);
  }
});
test('already settled and personal expenses stay out of debt',()=>{
  const result=ledger([{amount:'9',payer:1,settled:true},{amount:'5',payer:0,mode:'personal'}]);
  assert.equal(result.spent,900);assert.equal(result.personal,500);
  assert.equal(result.transfers.length,0);
});
test('unequal split and selected individuals, mixed currencies',()=>{
  const result=ledger([{amount:'11',mode:'exact',parts:['3','4','4'],payer:0},
    {amount:'6',payer:1,parts:[1,1,0],originalCurrency:'CZK',original:'150'}]);
  assert.deepEqual(plain(result.balances),[500,-100,-400]);
  const payments=result.transfers.map(x=>({type:'transfer',payer:x.from,to:x.to,amount:(x.amount/100).toFixed(2)}));
  const settled=ledger([{amount:'11',payer:0,mode:'exact',parts:[3,4,4]},{amount:6,payer:1,parts:[1,1,0]},...payments]);
  assert.equal(settled.transfers.length,0);assert.equal(settled.spent,1700);
});
test('personal share paid by someone else, partial transfer',()=>{
  const r=ledger([{amount:20,payer:0,parts:[0,1,0]},{type:'transfer',amount:3,payer:1,to:0}]);
  assert.deepEqual(plain(r.balances),[1700,-1700,0]);
});
test('reject invalid, unbalanced or empty splits',()=>{
  for(const x of [{mode:'exact',parts:[5,1,1]},{parts:[0,0,0]},{payer:4},{parts:[1,1,3]},{type:'transfer',to:0}])
    assert.throws(()=>ledger([{payer:0,amount:10,...x}]));
});
test('earliest constraint wins, re-evaluate mode by group cost or duration',()=>{
  const opts=[{mode:'walk',minutes:14,km:1,cost:0},{mode:'transit',minutes:9,km:.3,cost:2},{mode:'taxi',minutes:6,km:0,cost:6}];
  assert.equal(choose(opts,'cheap',15).mode,'walk');
  assert.equal(choose(opts,'cheap',10).mode,'transit');
  assert.equal(choose(opts,'comfort',15).mode,'taxi');
  assert.equal(choose(opts,'cheap',20,30,.1).mode,'taxi');
  assert.equal(choose(opts,'cheap',20,4),undefined);
  const t=prague();t.profiles[2].km=4;t.profiles[1].walk=7;validate(t);
  assert.equal(t.preferences.walk,7);assert.equal(t.preferences.km,4);
});
test('generated markup is inert even with closing script sequences and replacement tokens',()=>{
  const t=prague();t.stay.key='</script><img src=x onerror=alert(1)>$&';
  const page=build(t);assert.equal(page.includes(t.stay.key),false);
  assert.equal(JSON.parse(page.split('type="application/json">')[1].split('</script>')[0]).stay.key,t.stay.key);
});
test('API brief omits people, guest details, expenses, and booking metadata',()=>{
  const t=prague();t.stay.code='DO_NOT_SEND';t.expenses[0].name='TESTPRIVATE';t.journey='HIDDEN';
  assert.doesNotMatch(planRequest(t),/DO_NOT_SEND|TESTPRIVATE|Alex|HIDDEN/);
  const next=applyPlan(t,{days:t.days,expenses:[],stay:{},people:[]});
  assert.equal(next.stay.code,t.stay.code);assert.equal(next.expenses.length,3);
  assert.throws(()=>applyPlan(t,{days:[]}));
  assert.equal(parse('```json\n{"x":1}\n```').x,1);
});
test('mocked compatible provider, local and hosted, no live request',async()=>{
  for(const endpoint of ['http://127.0.0.1:11434/v1','https://api.example.org/v1/']){
    const t=prague();
    const out=await plan(t,endpoint,'example-model','example-key',async(url,request)=>{
      assert.equal(url.pathname,'/v1/chat/completions');
      assert.equal(request.headers.Authorization,'Bearer example-key');
      assert.equal(request.redirect,'error');
      assert.equal(JSON.parse(request.body).messages[0].content,planRequest(t));
      return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({days:t.days,food:[]})}}]})};
    });
    assert.equal(out.food.length,0);assert.equal(out.expenses.length,3);
  }
  await assert.rejects(plan(prague(),'http://example.org','test'),/HTTPS/);
});
test('all chat entry points request a single question before a native Artifact',()=>{
  for(const name of ['README.md','CLAUDE.md','AGENTS.md']){
    const text=readFileSync(new URL('./'+name,import.meta.url),'utf8');
    assert.match(text.slice(0,320),/Ask one short question per message\. Stop and wait for the answer\./);
    assert.match(text.slice(0,320),/create one interactive Artifact in this chat/i);
    assert.doesNotMatch(text,/two short rounds|my private offline guide|return the working HTML|return valid JSON/i);
  }
  const prompt=artifactRequest(prague());
  assert.equal((prompt.match(/\?/g)||[]).length,1);
  assert.match(prompt,/What language should I use for the guide\?/);
  assert.match(prompt,/native Artifacts/);
  assert.doesNotMatch(prompt,/Alex|Vienna|2026|Return only a JSON/);
  const fa=artifactRequest(prague('fa'),'fa');
  assert.equal((fa.match(/؟/g)||[]).length,1);
  assert.match(fa,/هر بار فقط یک سؤال/);
});
test('chat reuses real constraints and excludes identities, bookings and ledger',()=>{
  const t=prague();delete t.demo;t.stay.code='PRIVATE_CODE';t.expenses[0].name='PRIVATE_BILL';
  const chat=artifactRequest(t);
  assert.match(chat,/Use the confirmed details/);
  assert.match(chat,/Vegetarian/);
  assert.doesNotMatch(chat,/Alex|PRIVATE_CODE|PRIVATE_BILL|What language should|Return only a JSON/);
  assert.match(planRequest(t),/Return only a JSON/);
});
test('manual interview asks for one field per step and respects personal constraints',()=>{
  const v={lang:'English',destination:'Vienna',origin:'Prague',names:'A, B',start:'2027-01-03',end:'2027-01-04',arrival:'08:15',departure:'14:05',
    currency:'EUR',food:'mixed',mode:'cheap','diet:A':'Vegetarian','walk:A':'10','km:A':'8','weight:A':'1','walk:B':'15','km:B':'4','weight:B':'0'};
  for(const fa of [false,true]){
    const steps=setupSteps(v,fa);
    assert.equal(steps[0].id,'destination');
    assert.equal(new Set(steps.map(s=>s.id)).size,steps.length);
    assert.ok(steps.every(s=>(s.label.match(/[?؟]/g)||[]).length===1));
    assert.ok(!setupSteps({...v,names:'A'}).some(s=>s.id.startsWith('weight:')));
  }
  const t=makeDraft(v);
  assert.equal(t.preferences.walk,10);assert.equal(t.preferences.km,4);
  assert.deepEqual(plain(t.defaults),[1,0]);assert.equal(t.expenses.length,0);
  assert.equal(t.days.length,2);
});
test('a chat can recover a full itinerary from the README alone',()=>{
  for(const name of ['README.md','CLAUDE.md','AGENTS.md']){
    const text=readFileSync(new URL('./'+name,import.meta.url),'utf8').slice(0,3000);
    for(const term of ['Open on **Itinerary**','Gmail','outbound and return','every local date','start–end times','A ledger alone is incomplete','settled items'])
      assert.ok(text.includes(term),name+' missing '+term);
  }
});
test('copyable prompts cover both journeys, day tabs, inbox limits and opt-out',()=>{
  const input={destination:'Lisbon'};
  const en=artifactRequest(input);
  assert.match(en,/search my connected Gmail now/);
  assert.match(en,/read-only/);
  assert.match(en,/outbound and return tickets separately/);
  assert.match(en,/every local date/);
  assert.match(en,/ledger already exists/);
  assert.match(en,/Lisbon/);
  const fa=artifactRequest(input,'fa');
  assert.match(fa,/Gmail/);
  assert.match(fa,/تایم‌لاین/);
  assert.match(fa,/رفت و برگشت/);
  for(const lang of ['en','fa']){
    const p=artifactRequest(input,lang,false);
    assert.doesNotMatch(p,/Gmail/);
    assert.match(p,/Do not access my email|ایمیلم را جست‌وجو نکن/);
  }
});
test('preserve drafts but reject ledger-only and partially planned proposals',()=>{
  const t=prague(),original=JSON.stringify(t);
  assert.throws(()=>applyPlan(t,{expenses:t.expenses}),/Missing days/);
  for(const index of [0,1,2]){
    const draft=prague();
    draft.days[index].items=[];
    validate(draft);
    assert.throws(()=>applyPlan(t,draft),/needs a timed itinerary/);
    assert.throws(()=>Core.validatePlan(draft),/needs a timed itinerary/);
    assert.equal(JSON.stringify(t),original);
  }
});
test('timeline includes both travel days in English and Persian',()=>{
  for(const lang of ['en','fa']){
    const t=Core.validatePlan(prague(lang));
    assert.equal(t.days[0].items[0].time,t.arrival);
    assert.equal(Core.schedule(t,2).at(-1).finish,t.departure);
    assert.ok(t.days.every(d=>d.items.length));
  }
});
test('reject incomplete times, transfers, long walks and departure conflicts',()=>{
  for(const patch of [{duration:0},{place:' '},{options:[]},{time:'09:45'},
    {options:[{mode:'walk',minutes:16,cost:0,km:.3}]},
    {options:[{mode:'walk',minutes:5,cost:0,km:9}]},
    {options:[{mode:'walk',minutes:5,cost:0}]}]){
    const next=prague();
    Object.assign(next.days[1].items[1],patch);
    assert.throws(()=>Core.validatePlan(next));
  }
  const last=prague();
  last.departure='17:30';
  assert.throws(()=>Core.validatePlan(last),/travel window/);
});
test('unknown fares are not mistaken for free travel',()=>{
  const unknown={mode:'transit',cost:null,minutes:5,km:0};
  const known={mode:'walk',cost:0,minutes:10,km:.6};
  assert.equal(choose([unknown,known],'cheap',15),known);
  assert.equal(choose([unknown,known],'cheap',4),unknown);
});
test('unverified receipts stay visible without manufacturing debt',()=>{
  const pending={name:'Car',amount:'12.00',payer:null,pending:true};
  const t=ledger([pending,{...pending,payer:1},{amount:9,payer:0,settled:true}]);
  assert.equal(t.rows[0].total,1200);
  assert.equal(t.spent,900);
  assert.deepEqual(plain(t.paid),[900,0,0]);
  assert.deepEqual(plain(t.balances),[0,0,0]);
  assert.equal(t.transfers.length,0);
  assert.throws(()=>ledger([{...pending,settled:true}]));
  assert.throws(()=>ledger([{...pending,pending:false}]));
  assert.throws(()=>ledger([{...pending,type:'transfer',to:1}]));
  assert.deepEqual(plain(ledger([{...pending,pending:false,payer:1}]).balances),[-400,800,-400]);
});

test('README quick starts match the short Claude and Gemini prompts',()=>{
  const text=readFileSync(new URL('./README.md',import.meta.url),'utf8');
  for(const target of ['claude','gemini']){
    const prompt=artifactRequest({destination:'Prague'},'en',true,target);
    assert.ok(text.includes('```text\n'+prompt+'\n```'));
    assert.ok(prompt.length<=160&&!prompt.includes('\n'));
    assert.match(prompt,/README.*github\.com\/mhndev\/tripfolio-ai.*Prague.*Gmail/);
    assert.match(prompt,target==='claude'?/Artifact/:/Canvas/);
    for(const lang of ['en','fa']){
      const optOut=artifactRequest({destination:'Kyoto'},lang,false,target);
      assert.match(optOut,/Kyoto/);
      assert.doesNotMatch(optOut,/Gmail|Prague/);
      assert.match(optOut,/Do not access my email|به ایمیلم دسترسی نگیر/);
    }
    const t=prague();delete t.demo;t.stay.code='PRIVATE_CODE';
    const withDetails=artifactRequest(t,'en',true,target);
    assert.match(withDetails,/Vegetarian/);
    assert.doesNotMatch(withDetails,/Alex|PRIVATE_CODE/);
  }
  assert.match(text,/Full trip prompt for assistants/);
  assert.match(text,/Transportation/);
  assert.match(text,/Expenses and settlements/);
});
