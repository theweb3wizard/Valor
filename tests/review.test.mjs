import test from 'node:test';
import assert from 'node:assert/strict';
import {addContributions,closeCycle,decide,empty,manifest,parseImport,parsePayouts,reconcile,recommendation,replay,totals,updatePolicy,validatePolicy,DEFAULT_POLICY,MAX_ROWS} from '../src/lib/review.ts';
import {SAMPLE} from '../src/lib/sample.ts';

const row=(overrides={})=>({sourceId:'chat:1',contributor:'@nova',category:'Support',evidence:'Synthetic evidence with a concrete next step.',quality:3,specificity:3,impact:3,...overrides});
const fresh=(rows=[row()],policy=DEFAULT_POLICY)=>addContributions(empty(policy,'custom','pilot-2027-01'),rows);
const approve=(s,id='R001',reason='Evidence reviewed by operator.')=>decide(s,id,'approve',reason);
const reject=(s,id='R001')=>decide(s,id,'reject','Not eligible for this fictional test.');
const closed=(rows=[row()])=>closeCycle(rows.reduce((s,_,i)=>approve(s,'R'+String(i+1).padStart(3,'0')),fresh(rows)));
const payout=(o={})=>({cycleId:'pilot-2027-01',sourceId:'chat:1',contributor:'@nova',currency:'USD',amountCents:1500,status:'reported_paid',reference:'report:1',...o});
const csvHeader='sourceId,contributor,category,evidence,quality,specificity,impact';
const payoutHeader='cycleId,sourceId,contributor,currency,amountCents,status,reference';

test('fictional initial batch has distinct origin and cannot append custom evidence',()=>{
 const s=addContributions(empty(DEFAULT_POLICY,'synthetic'),SAMPLE);
 assert.equal(s.origin,'synthetic');assert.equal(s.cycleId,'sample-2027-01');assert.equal(manifest(s).origin,'synthetic');
 assert.throws(()=>addContributions(s,[row()]),/fictional review/);
 assert.equal(replay(JSON.stringify(manifest(s))).origin,'synthetic');
 assert.throws(()=>parseImport(JSON.stringify(manifest(s))),/Use Replay manifest/);
});
test('custom import accepts CSV quoted commas, escaped quotes and multiline evidence',()=>{
 const rows=parseImport(csvHeader+'\nchat:1,@nova,Support,"A comma, a \"quote\" and\nnewline",3,3,3'.replace('"quote"','""quote""'));
 assert.equal(rows[0].evidence,'A comma, a "quote" and\nnewline');
 assert.equal(rows[0].quality,3);
});
test('CSV optional overlap flag and strict parsing',()=>{
 assert.equal(parseImport(csvHeader+',overlap\nchat:1,@nova,Support,evidence,3,3,3,true')[0].overlap,true);
 assert.throws(()=>parseImport(csvHeader+'\nchat:1,@nova,Support,"open,3,3,3'),/Unclosed/);
 assert.throws(()=>parseImport(csvHeader+'\nchat:1,@nova,Support,text,3,3'),/wrong column/);
 assert.throws(()=>parseImport(csvHeader+'\nchat:1,@nova,Support,"x"z,3,3,3'),/Unexpected/);
});
test('valid JSON array and contribution object wrapper',()=>{
 assert.equal(parseImport(JSON.stringify([row()]))[0].sourceId,'chat:1');
 assert.equal(parseImport(JSON.stringify({contributions:[row()]}))[0].impact,3);
});
test('reject malformed or oversized input without partial changes',()=>{
 assert.throws(()=>parseImport('[]'),/1–200/);assert.throws(()=>parseImport('x'.repeat(200001)),/200,000/);
 assert.throws(()=>parseImport(JSON.stringify([row({quality:4})])),/Row 1/);
 assert.throws(()=>parseImport(JSON.stringify([row({sourceId:'=cmd()'})])),/Source ID/);
 assert.throws(()=>parseImport(JSON.stringify([row({impact:3.5})])),/Impact/);
 assert.throws(()=>addContributions(empty(),Array.from({length:MAX_ROWS+1},()=>row())),/limited/);
});
test('evidence text with spreadsheet formulas remains inert JSON data',()=>{
 const s=fresh([row({evidence:'=HYPERLINK("https://invalid.example","text")'})]);
 assert.equal(manifest(s).contributions[0].evidence,'=HYPERLINK("https://invalid.example","text")');
 assert.equal(replay(JSON.stringify(manifest(s))).contributions[0].evidence,s.contributions[0].evidence);
});
test('requires explicit cycle ID and nonblank human reason',()=>{
 const s=addContributions(empty(),[row()]);
 assert.throws(()=>approve(s),/cycle ID/);
 const named=updatePolicy(s,DEFAULT_POLICY,'unique-cycle');
 assert.throws(()=>approve(named,'R001','  '),/Reviewer reason/);
});
test('high score recommends exceptional tier, standard score recommends base',()=>{
 const s=fresh([row(),row({sourceId:'chat:2',quality:2,impact:2})]);
 assert.equal(recommendation(s,'R001').amount,1500);assert.equal(recommendation(s,'R002').amount,750);
});
test('single explicit approval reserves cents and locks row and policy',()=>{
 const s=approve(fresh());assert.equal(totals(s).remaining,3500);assert.equal(totals(s).spent,1500);
 assert.throws(()=>approve(s),/already been reviewed/);assert.throws(()=>updatePolicy(s,DEFAULT_POLICY,'other'),/locked/);
 assert.equal(manifest(s).settlement,'not executed');
});
test('duplicates are case-insensitive; canonical owner remains even if rejected',()=>{
 const s=reject(fresh([row(),row({sourceId:'CHAT:1',contributor:'@other'})]));
 assert.throws(()=>approve(s,'R002'),/Duplicate/);
 assert.doesNotThrow(()=>reject(s,'R002'));
});
test('declared overlap and below threshold cannot be approved',()=>{
 assert.throws(()=>approve(fresh([row({overlap:true})])),/already compensated/);
 assert.throws(()=>approve(fresh([row({quality:0,specificity:1,impact:0})])),/below/);
});
test('member cap case-insensitive and campaign budget cannot overspend',()=>{
 const s=approve(fresh([row(),row({sourceId:'chat:2',contributor:'@NOVA'})]));
 assert.throws(()=>approve(s,'R002'),/Contributor cap/);
 const t=approve(fresh([row(),row({sourceId:'chat:2',contributor:'@other'})],{...DEFAULT_POLICY,budget:2000}));
 assert.throws(()=>approve(t,'R002'),/budget/);
});
test('invalid policies rejected and exactly equal boundary allowed',()=>{
 assert.throws(()=>validatePolicy({...DEFAULT_POLICY,budget:-1}));
 assert.throws(()=>validatePolicy({...DEFAULT_POLICY,base:1501,exceptional:1500}));
 assert.throws(()=>validatePolicy({...DEFAULT_POLICY,minimum:Infinity}));
 const s=approve(fresh([row()],{...DEFAULT_POLICY,budget:1500,cap:1500}));
 assert.equal(totals(s).remaining,0);
});
test('close requires every row decided and then disables evidence, review and policy',()=>{
 const s=fresh();assert.throws(()=>closeCycle(s),/every contribution/);
 const c=closed();assert.equal(c.closed,true);assert.throws(()=>addContributions(c,[row()]),/closed/);
 assert.throws(()=>reject(c),/closed/);assert.throws(()=>updatePolicy(c,DEFAULT_POLICY,'new'),/locked/);
 assert.throws(()=>closeCycle(c),/already closed/);
});
test('review manifest round-trip with closed cycle, exact reason and origin',()=>{
 const s=closed();const m=manifest(s);const restored=replay(JSON.stringify(m));
 assert.deepEqual(restored,s);assert.equal(m.cycleId,'pilot-2027-01');assert.equal(m.proposedRewards[0].amount,1500);
});
test('tampering amount, sequence, totals, reward rows or row ID triggers replay failure',()=>{
 const s=closed();
 for(const change of [m=>m.decisions[0].amount++,m=>m.decisions[0].sequence=2,m=>m.totals.spent++,m=>m.proposedRewards[0].contributor='@wrong',m=>m.contributions[0].rowId='R999',m=>m.origin='unknown']){
   const m=JSON.parse(JSON.stringify(manifest(s)));change(m);assert.throws(()=>replay(JSON.stringify(m)));
 }
});
test('report import accepts explicitly empty JSON and CSV, rejects malformed numbers',()=>{
 assert.deepEqual(parsePayouts('[]'),[]);assert.deepEqual(parsePayouts(payoutHeader),[]);
 assert.throws(()=>parsePayouts(JSON.stringify([payout({amountCents:3.14})])),/Amount/);
 assert.throws(()=>parsePayouts(JSON.stringify([payout({status:'confirmed'})])),/Status/);
 assert.throws(()=>parsePayouts(JSON.stringify([payout({cycleId:''})])),/Cycle ID/);
});
test('payout comparison requires closed review',()=>{
 assert.throws(()=>reconcile(approve(fresh()),[payout()]),/Close/);
});
test('exact matching report row only gets match, never confirmed settlement',()=>{
 const result=reconcile(closed(),[payout({sourceId:'CHAT:1',contributor:'@NOVA'})]);
 assert.equal(result.matched,1);assert.equal(result.exceptions,0);assert.equal(result.matchedCents,1500);
 assert.equal(result.settlement,'not independently verified');
});
test('same total with a different beneficiary or cycle cannot be matched',()=>{
 for(const override of [{contributor:'@wrong'},{cycleId:'pilot-2026-12'}]){
   const result=reconcile(closed(),[payout(override)]);
   assert.equal(result.expectedCents,result.reportedUsdPaidCents);assert.equal(result.matchedCents,0);assert.equal(result.exceptions,1);
 }
});
test('missing, pending, failed, wrong amount, currency, unexpected and duplicate source',()=>{
 const s=closed();
 assert.match(reconcile(s,[]).rows[0].reasons.join(' '),/Missing/);
 for(const override of [{status:'pending'},{status:'failed'},{amountCents:1499},{currency:'EUR'}]) assert.equal(reconcile(s,[payout(override)]).exceptions,1);
 const unexpected=reconcile(s,[payout({sourceId:'chat:wrong'})]);
 assert.equal(unexpected.exceptions,2);
 assert.match(reconcile(s,[payout(),payout({reference:'report:2'})]).rows[0].reasons.join(' '),/Duplicate source/);
});
test('duplicate report reference across two proposed source IDs cannot match either',()=>{
 const s=closed([row(),row({sourceId:'chat:2',contributor:'@other'})]);
 const r=reconcile(s,[payout(),payout({sourceId:'chat:2',contributor:'@other'})]);
 assert.equal(r.expectedCents,3000);assert.equal(r.reportedUsdPaidCents,3000);assert.equal(r.matched,0);assert.equal(r.exceptions,2);
 assert(r.rows.every(x=>x.reasons.some(z=>z.includes('Duplicate report reference'))));
});
test('all-rejected closed review with explicitly empty report is valid',()=>{
 const r=reconcile(closeCycle(reject(fresh())),[]);
 assert.equal(r.matched,0);assert.equal(r.exceptions,0);assert.equal(r.expectedCents,0);
});
test('closed sample walkthrough can be reconstructed and replayed',()=>{
 let s=addContributions(empty(DEFAULT_POLICY,'synthetic'),SAMPLE);
 for(const [id,action] of [['R001','approve'],['R002','approve'],['R003','reject'],['R004','reject'],['R005','reject'],['R006','approve'],['R007','reject'],['R008','reject'],['R009','reject']])s=decide(s,id,action,'Fictional review decision.');
 s=closeCycle(s);assert.equal(totals(s).spent,3750);assert.deepEqual(replay(JSON.stringify(manifest(s))),s);
});
