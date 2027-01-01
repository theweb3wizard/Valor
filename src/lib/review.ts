// Review preparation only. No network, wallets, keys, execution, or implicit approval.
export const VERSION = 1 as const;
export const MAX_ROWS = 200;
export const MAX_IMPORT_CHARS = 200_000;
export const CATEGORIES = ['Support', 'Bug report', 'Documentation', 'Research', 'Other'] as const;
export type Category = typeof CATEGORIES[number];
export type Contribution = {
  rowId: string; sourceId: string; contributor: string; category: Category;
  evidence: string; overlap: boolean; quality: number; specificity: number; impact: number;
};
export type Draft = Omit<Contribution, 'rowId' | 'overlap'> & { overlap?: boolean };
export type Policy = { budget: number; cap: number; minimum: number; base: number; exceptional: number };
export type Decision = { rowId: string; action: 'approve' | 'reject'; reason: string; amount: number; sequence: number };
export type State = { version: 1; origin: 'synthetic' | 'custom'; cycleId: string; closed: boolean; policy: Policy; contributions: Contribution[]; decisions: Decision[] };
export const DEFAULT_POLICY: Policy = { budget: 5000, cap: 2000, minimum: 7, base: 750, exceptional: 1500 };
export const score = (c: Draft) => c.quality + c.specificity + c.impact;
export const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
export const canonicalContributor = (v: string) => v.toLowerCase();
function fail(message: string): never { throw new Error(message); }
function int(value: unknown, label: string, min: number, max: number): number {
  if (typeof value === 'string') { if (!/^\d+$/.test(value.trim())) fail(label + ' must be a whole number.'); value = Number(value.trim()); }
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min || value > max) fail(label + ' must be between ' + min + ' and ' + max + '.');
  return value;
}
function str(value: unknown, label: string, max: number): string {
  if (typeof value !== 'string') fail(label + ' must be text.');
  const v = value.trim();
  if (!v || v.length > max || /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(v)) fail(label + ' must contain 1–' + max + ' printable characters.');
  return v;
}
function identifier(value: unknown, label: string, max: number) {
  const v = str(value, label, max); if (!/^[a-zA-Z0-9@._:/-]+$/.test(v)) fail(label + ' must use letters, numbers, @, ., _, :, / or -.');
  return v;
}
function record(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) fail('Expected a data record.');
  return v as Record<string, unknown>;
}
function parseOverlap(value: unknown) {
  if (value === undefined || value === false || value === 'false' || value === '0' || value === '') return false;
  if (value === true || value === 'true' || value === '1') return true;
  return fail('Overlap must be true or false.');
}
export function validateDraft(input: unknown): Draft {
  const v = record(input);
  const category = str(v.category, 'Category', 20);
  if (!CATEGORIES.includes(category as Category)) fail('Category must be one of: ' + CATEGORIES.join(', ') + '.');
  return {
    sourceId: identifier(v.sourceId, 'Source ID', 120),
    contributor: identifier(v.contributor, 'Contributor alias', 60),
    category: category as Category,
    evidence: str(v.evidence, 'Evidence', 1000),
    overlap: parseOverlap(v.overlap),
    quality: int(v.quality, 'Quality', 0, 3),
    specificity: int(v.specificity, 'Specificity', 0, 3),
    impact: int(v.impact, 'Impact', 0, 4),
  };
}
export function validatePolicy(input: unknown): Policy {
  const p = record(input);
  const result = {
    budget: int(p.budget, 'Budget in cents', 1, 10000000),
    cap: int(p.cap, 'Contributor cap in cents', 1, 10000000),
    minimum: int(p.minimum, 'Minimum score', 0, 10),
    base: int(p.base, 'Standard reward in cents', 1, 10000000),
    exceptional: int(p.exceptional, 'Exceptional reward in cents', 1, 10000000),
  };
  if (result.exceptional < result.base) fail('Exceptional reward cannot be lower than standard reward.');
  return result;
}
export function empty(policy = DEFAULT_POLICY, origin:'synthetic'|'custom'='custom', cycleId=origin==='synthetic'?'sample-2027-01':''): State {
  return { version: VERSION, origin, cycleId:cycleId?identifier(cycleId,'Cycle ID',80):'', closed: false, policy: validatePolicy(policy), contributions: [], decisions: [] };
}
export function updatePolicy(state: State, policy: Policy, cycleId=state.cycleId): State {
  if (state.closed || state.decisions.length) fail('Policy is locked after the first decision. Start a new review to change it.');
  return { ...state, cycleId:identifier(cycleId,'Cycle ID',80), policy: validatePolicy(policy) };
}
export function addContributions(state: State, drafts: unknown[]): State {
  if (state.closed) fail('This review cycle is closed. Start a new review to add evidence.');
  if (state.origin==='synthetic' && state.contributions.length) fail('Do not append custom evidence to a fictional review. Start a blank review.');
  if (!Array.isArray(drafts) || !drafts.length) fail('Import must contain at least one contribution.');
  if (state.contributions.length + drafts.length > MAX_ROWS) fail('Review is limited to ' + MAX_ROWS + ' rows.');
  const contributions = drafts.map((d, index) => { const validated = validateDraft(d); return { ...validated, overlap: validated.overlap ?? false, rowId: 'R' + String(state.contributions.length + index + 1).padStart(3, '0') }; });
  return { ...state, contributions: [...state.contributions, ...contributions] };
}
export function totals(state: State) {
  const approved = state.decisions.filter(d => d.action === 'approve');
  const spent = approved.reduce((sum,d) => sum + d.amount, 0);
  return { approved: approved.length, rejected: state.decisions.length - approved.length, pending: state.contributions.length - state.decisions.length, spent, remaining: state.policy.budget - spent };
}
export function recommendation(state: State, rowId: string) {
  const c = state.contributions.find(r => r.rowId === rowId);
  if (!c) fail('Unknown contribution row.');
  const rating = score(c);
  const amount = rating >= 9 ? state.policy.exceptional : state.policy.base;
  const decided = state.decisions.find(d => d.rowId === rowId);
  const earlier = state.contributions.find(r => r.sourceId.toLowerCase() === c.sourceId.toLowerCase());
  const contributorSpent = state.decisions.filter(d => d.action === 'approve' &&
    state.contributions.some(r => r.rowId === d.rowId && canonicalContributor(r.contributor) === canonicalContributor(c.contributor)))
    .reduce((sum,d) => sum + d.amount, 0);
  const reasons: string[] = [];
  if (earlier?.rowId !== c.rowId) reasons.push('Duplicate source ID; the first occurrence owns this evidence.');
  if (c.overlap) reasons.push('Marked as potentially already compensated or overlapping work; resolve outside this review.');
  if (rating < state.policy.minimum) reasons.push('Score is below the policy threshold.');
  if (contributorSpent + amount > state.policy.cap) reasons.push('Contributor cap would be exceeded.');
  if (totals(state).remaining < amount) reasons.push('Campaign budget would be exceeded.');
  if (decided) reasons.push('Already reviewed; each row has one immutable decision.');
  return { rating, amount, reasons, eligible: !reasons.length, decided, contributorSpent };
}
export function decide(state: State, rowId: string, action: 'approve' | 'reject', reason: string): State {
  if (state.closed) fail('This review cycle is closed.');
  if (!state.cycleId) fail('Set a unique cycle ID in the campaign rulebook before making decisions.');
  const why = str(reason, 'Reviewer reason', 280);
  if (action !== 'approve' && action !== 'reject') fail('Unknown decision.');
  const rec = recommendation(state, rowId);
  if (rec.decided) fail('This row has already been reviewed.');
  if (action === 'approve' && !rec.eligible) fail(rec.reasons.join(' '));
  const decision = { rowId, action, reason: why, amount: action === 'approve' ? rec.amount : 0, sequence: state.decisions.length + 1 };
  return { ...state, decisions: [...state.decisions, decision] };
}
// CSV supports quoted commas, escaped double-quotes, and multiline evidence.
// A strict header, bounded row count and integer rubric keep review reproducible.
const HEADERS = ['sourceId','contributor','category','evidence','quality','specificity','impact'];
function parseCSV(input: string, expectedHeaders: string[], optionalColumn?: string): unknown[] {
  const lines: string[][] = []; let row: string[] = [], cell = '', quoted = false, closed = false;
  const pushCell = () => { row.push(cell); cell = ''; closed = false; };
  const pushRow = () => { pushCell(); if (row.some(v => v.trim())) lines.push(row); row = []; if (lines.length > MAX_ROWS + 1) fail('CSV exceeds row limit.'); };
  for(let i=0;i<input.length;i++){
    const c=input[i];
    if (quoted) {
      if (c === '"') { if(input[i+1] === '"'){cell+='"';i++;}else{quoted=false;closed=true;} }
      else cell+=c;
    } else if (c === ',' ){ pushCell(); }
    else if(c === '\r' || c === '\n'){ if (c==='\r' && input[i+1] === '\n') i++; pushRow(); }
    else if(c === '"'){if(cell || closed) fail('Malformed CSV quote.');quoted=true;}
    else {if(closed) fail('Unexpected characters after a closing CSV quote.');cell+=c;}
  }
  if(quoted) fail('Unclosed CSV quote.');
  if(cell || row.length || closed) pushRow();
  const header=lines.shift()?.map(h=>h.trim());
  const full = optionalColumn ? [...expectedHeaders, optionalColumn] : expectedHeaders;
  if(!header || ![expectedHeaders.length,full.length].includes(header.length) || header.some((h,i)=>h!==full[i])) fail('CSV header must be: '+expectedHeaders.join(',')+(optionalColumn?' (optional '+optionalColumn+' at end)':''));
  return lines.map((r,i)=>{if(r.length!==header.length) fail('CSV row '+(i+2)+' has wrong column count.');return Object.fromEntries(header.map((h,j)=>[h,r[j]]));});
}
export function parseImport(input: string): Draft[] {
  const raw = input.replace(/^\uFEFF/, '').trim();
  if (!raw || raw.length > MAX_IMPORT_CHARS) fail('Import must be 1–200,000 characters.');
  let rows: unknown;
  if (raw.startsWith('[') || raw.startsWith('{')) {
    const parsed: unknown = JSON.parse(raw);
    if(Array.isArray(parsed)) rows=parsed;
    else {const obj=record(parsed);if(obj.schema==='valor-review-manifest'||'decisions' in obj||'proposedRewards' in obj)fail('Use Replay manifest for an exported review, not batch import.');rows=obj.contributions;}
  } else rows = parseCSV(raw, HEADERS, 'overlap');
  if (!Array.isArray(rows) || !rows.length || rows.length > MAX_ROWS) fail('Expected 1–200 contribution records.');
  return rows.map((d,i) => { try { return validateDraft(d); } catch(error) { fail('Row '+(i+1)+': '+(error instanceof Error ? error.message : 'Invalid record.')); } });
}
export function closeCycle(state: State): State {
  if (state.closed) fail('Review is already closed.');
  if (!state.contributions.length || totals(state).pending) fail('Decide every contribution before closing the review cycle.');
  return { ...state, closed: true };
}
export function manifest(state: State) {
  const total = totals(state);
  return {
    schema: 'valor-review-manifest', version: VERSION, mode: 'review-only', origin:state.origin, cycleId:state.cycleId, closed: state.closed,
    currency: 'USD', units: 'integer cents', settlement: 'not executed', policy: state.policy,
    contributions: state.contributions, decisions: state.decisions, totals: total,
    proposedRewards: state.decisions.filter(d=>d.action==='approve').map(d=>{
      const c=state.contributions.find(r=>r.rowId===d.rowId)!;
      return { sourceId:c.sourceId, contributor:c.contributor, amount:d.amount, decisionSequence:d.sequence };
    }),
  };
}
// A manifest is a reproducible decision record, not a cryptographically signed receipt.
// Recompute every decision and compare the claimed derived values, never import trust.
export function replay(raw: string): State {
  if (!raw || raw.length > 500_000) fail('Review manifest must be 1–500,000 characters.');
  const m=record(JSON.parse(raw));
  if((m.origin!=='synthetic'&&m.origin!=='custom') || typeof m.closed !== 'boolean' || m.schema!=='valor-review-manifest' || m.version!==VERSION || m.mode!=='review-only' || m.currency!=='USD' || m.units!=='integer cents' || m.settlement!=='not executed') fail('Not a Valor v1 review-only manifest.');
  if(!Array.isArray(m.contributions) || !Array.isArray(m.decisions) || m.contributions.length > MAX_ROWS || m.decisions.length > MAX_ROWS) fail('Malformed contributions or decisions.');
  if(typeof m.cycleId!=='string')fail('Missing cycle ID.');
  let restored=empty(validatePolicy(m.policy),m.origin,m.cycleId);
  if(m.contributions.length) restored=addContributions(restored,m.contributions);
  for(let i=0;i<m.contributions.length;i++){if(record(m.contributions[i]).rowId!==restored.contributions[i].rowId) fail('Contribution row IDs are not canonical.');}
  for(const event of m.decisions){
    const d=record(event);
    if(d.action!=='approve' && d.action!=='reject') fail('Unknown decision action.');
    if(typeof d.reason!=='string' || typeof d.rowId!=='string') fail('Malformed decision fields.');
    restored=decide(restored,d.rowId,d.action,d.reason);
    const computed=restored.decisions.at(-1)!;
    if(d.sequence!==computed.sequence || d.amount!==computed.amount) fail('Decision amount or sequence mismatch.');
  }
  if(m.closed) restored=closeCycle(restored);
  const expected=manifest(restored);
  if(JSON.stringify(m.totals)!==JSON.stringify(expected.totals) || JSON.stringify(m.proposedRewards)!==JSON.stringify(expected.proposedRewards)) fail('Manifest summary does not match replay.');
  return restored;
}

export type PayoutRecord = { cycleId:string; sourceId:string; contributor:string; currency:string; amountCents:number; status:'reported_paid'|'pending'|'failed'; reference:string };
export const PAYOUT_HEADERS=['cycleId','sourceId','contributor','currency','amountCents','status','reference'];
export function parsePayouts(input:string): PayoutRecord[] {
  const raw=input.replace(/^\uFEFF/,'').trim();
  if(!raw || raw.length>MAX_IMPORT_CHARS) fail('Payout import must be 1–200,000 characters.');
  let data:unknown;
  if(raw.startsWith('[')||raw.startsWith('{')){const value:unknown=JSON.parse(raw);data=Array.isArray(value)?value:record(value).payouts;}
  else data=parseCSV(raw,PAYOUT_HEADERS);
  if(!Array.isArray(data)||data.length>MAX_ROWS) fail('Expected 0–200 payout report rows. Use [] or CSV header only for an explicitly empty report.');
  return data.map((item,index)=>{
    try{
      const v=record(item);const status=str(v.status,'Status',20);
      if(status!=='reported_paid'&&status!=='pending'&&status!=='failed') fail('Status must be reported_paid, pending or failed.');
      const currency=str(v.currency,'Currency',12).toUpperCase();if(!/^[A-Z]{3,12}$/.test(currency))fail('Currency must be an alphabetic code.');
      return {cycleId:identifier(v.cycleId,'Cycle ID',80),sourceId:identifier(v.sourceId,'Source ID',120),contributor:identifier(v.contributor,'Contributor alias',60),currency,amountCents:int(v.amountCents,'Amount in cents',0,10000000),status,reference:identifier(v.reference,'Report reference',120)};
    }catch(error){return fail('Payout row '+(index+1)+': '+(error instanceof Error?error.message:'Invalid record.'));}
  });
}
export type ReconciliationRow = {sourceId:string; expectedContributor:string|null; expectedCents:number|null; reported:PayoutRecord[]; status:'match'|'exception'; reasons:string[]};
export function reconcile(state:State, payouts:PayoutRecord[]){
  if(!state.closed)fail('Close the review cycle before comparing payout reports.');
  const verified=parsePayouts(JSON.stringify(payouts));
  const expected=manifest(state).proposedRewards;
  const issues:ReconciliationRow[]=[];
  const duplicateReferences=new Set(verified.filter((p,i)=>verified.findIndex(q=>q.reference.toLowerCase()===p.reference.toLowerCase())!==i).map(p=>p.reference.toLowerCase()));
  for(const e of expected){
    const rows=verified.filter(p=>p.sourceId.toLowerCase()===e.sourceId.toLowerCase());
    const reasons:string[]=[];
    if(rows.length===0)reasons.push('Missing payout report row.');
    if(rows.length>1)reasons.push('Duplicate source ID in payout report.');
    for(const p of rows){
      if(p.cycleId!==state.cycleId) reasons.push('Payout report belongs to a different cycle.');
      if(duplicateReferences.has(p.reference.toLowerCase()))reasons.push('Duplicate report reference.');
      if(canonicalContributor(p.contributor)!==canonicalContributor(e.contributor))reasons.push('Contributor alias mismatch.');
      if(p.currency!=='USD')reasons.push('Currency differs from the USD review manifest.');
      if(p.amountCents!==e.amount)reasons.push('Reported amount differs from proposal.');
      if(p.status!=='reported_paid')reasons.push('Report status is '+p.status+'.');
    }
    issues.push({sourceId:e.sourceId,expectedContributor:e.contributor,expectedCents:e.amount,reported:rows,status:reasons.length?'exception':'match',reasons:[...new Set(reasons)]});
  }
  const unexpected=new Map<string,PayoutRecord[]>();
  for(const p of verified)if(!expected.some(e=>e.sourceId.toLowerCase()===p.sourceId.toLowerCase())){const key=p.sourceId.toLowerCase();unexpected.set(key,[...(unexpected.get(key)??[]),p]);}
  for(const rows of unexpected.values()){
    issues.push({sourceId:rows[0].sourceId,expectedContributor:null,expectedCents:null,reported:rows,status:'exception',reasons:['No approved proposal for this source ID.',...(rows.some(p=>p.cycleId!==state.cycleId)?['Payout report belongs to a different cycle.']:[]),...(rows.length>1?['Duplicate source ID in payout report.']:[]),...(rows.some(p=>duplicateReferences.has(p.reference.toLowerCase()))?['Duplicate report reference.']:[])]});
  }
  const matched=issues.filter(i=>i.status==='match');
  return {schema:'valor-reconciliation',version:VERSION,mode:'report-only',origin:state.origin,cycleId:state.cycleId,settlement:'not independently verified',expectedCents:expected.reduce((sum,e)=>sum+e.amount,0),
    reportedUsdPaidCents:verified.filter(p=>p.currency==='USD'&&p.status==='reported_paid').reduce((sum,p)=>sum+p.amountCents,0),matchedCents:matched.reduce((sum,i)=>sum+(i.expectedCents??0),0),matched:matched.length,exceptions:issues.length-matched.length,rows:issues};
}
