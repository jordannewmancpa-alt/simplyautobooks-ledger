const reportCatalog=[
 ['profit','Profit & loss','Financial statements','Income, expenses and net income'],
 ['balance','Balance sheet','Financial statements','Account movements; opening balances not available'],
 ['cashflow','Statement of cash flows','Financial statements','Cash flows from approved bank activity'],
 ['trial','Trial balance','Accounting','Inferred debit and credit movements'],
 ['ledger','General ledger','Accounting','Account activity by transaction'],
 ['transactions','Transaction detail','Accounting','Approved and pending transactions'],
 ['contact','Contact statement','Contacts','Activity for an individual contact'],
 ['contacts','Contact summary','Contacts','Inflows, outflows and net by contact'],
 ['revenue','Revenue summary','Management','Revenue by account or period'],
 ['expense','Expense summary','Management','Expenses by account or period'],
 ['cash','Cash movement summary','Management','Receipts, payments and net cash'],
 ['ar','Accounts receivable aging','Receivables & payables','Requires invoice and payment matching'],
 ['ap','Accounts payable aging','Receivables & payables','Requires bills and payment matching'],
 ['assets','Fixed asset & depreciation schedule','Supporting schedules','Requires fixed asset register'],
 ['loans','Loan amortization schedule','Supporting schedules','Requires loan schedule records'],
 ['journal','Journal entry register','Accounting','Requires actual posted journal entries']
];
const reportKeys=reportCatalog.map(x=>'report_'+x[0]);
const ready=new Set(reportCatalog.slice(0,11).map(x=>x[0]));
const iso=d=>d.toISOString().slice(0,10);
function normalizeDate(v){if(typeof v!=='string')return '';if(/^\d{4}-\d{2}-\d{2}$/.test(v)){let d=new Date(v+'T00:00:00Z');return !isNaN(d)&&iso(d)===v?v:''}let m=v.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);if(!m)return '';return normalizeDate(m[3]+'-'+m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0'))}
function shift(d,months){const x=new Date(d+'T00:00:00Z'),day=x.getUTCDate();x.setUTCDate(1);x.setUTCMonth(x.getUTCMonth()+months);let end=new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,0)).getUTCDate();x.setUTCDate(Math.min(day,end));return iso(x)}
const cents=v=>Math.round(v*100);
function buildReport(state,q){
 const type=q.type,from=normalizeDate(q.from),to=normalizeDate(q.to);
 if(q.basis==='accrual')return {unavailable:true,note:'Accrual-basis financial reports require a complete accrual ledger, invoices, bills and posted adjustments. Cash reports remain available; no cash values are relabeled as accrual.'};
 if(!ready.has(type))return {unavailable:true,note:'This report requires an accounting subledger that has not been implemented yet.'};
 if(!from||!to||from>to||Number(to.slice(0,4))-Number(from.slice(0,4))>10)return {error:'Enter a valid date range of at most 10 years.'};
 const compare=q.compare==='mom'?-1:q.compare==='yoy'?-12:0, periods=[[from,to],...(compare?[[shift(from,compare),shift(to,compare)]]:[])];
 const accounts=new Map(state.accounts.map(a=>[a[1],baseAccountType(a[2])])),all=state.transactions.map(t=>({date:normalizeDate(t[0]),description:t[1],amount:cents(t[2]),account:t[3],contact:t[4],status:t[5],kind:accounts.get(t[3])||'Unknown'}));
 const contactOptions=[...new Set(all.map(t=>t.contact))].sort(),accountOptions=[...accounts.keys()].sort();
 const detail=['ledger','transactions','contact'].includes(type),status=q.status==='all'&&['transactions','contact','contacts','cash'].includes(type)?'all':'Approved';
 const filtered=(a,b)=>all.filter(t=>t.date&&t.date>=a&&t.date<=b&&(status==='all'||t.status===status)&&(!q.contact||t.contact===q.contact)&&(!q.account||t.account===q.account));
 let notes=['Based on imported transactions; not a complete double-entry ledger.'];
 if(type==='balance')notes=['Movement-only balance sheet preview: no opening balances, noncash journal entries or complete asset/liability balances. Not a balance sheet as of the selected date.'];
 if(type==='cashflow')notes=['Direct-method cash activity preview. Income/expense movements are treated as operating activity; other movements are unclassified until the cash-flow mapping and full ledger are implemented.'];
 if(type==='trial'||type==='ledger')notes=['Inferred bank movements only; no opening balances or actual posted journal entries.'];
 if(type==='profit'||type==='revenue'||type==='expense')notes=['Cash-activity income and expense classifications only; accruals, opening balances and noncash adjustments are not included.'];
 if(type==='contact'||type==='contacts')notes=['Contact cash activity only, not an invoice, receivable or payable balance.'];
 const invalid=all.filter(t=>!t.date).length;if(invalid)notes.push(invalid+' transaction(s) excluded due to unsupported or invalid dates.');
 if(detail){const rows=periods.flatMap(([a,b],i)=>filtered(a,b).sort((x,y)=>x.date.localeCompare(y.date)).map(t=>[i===0?'Current':'Comparison',t.date,t.description,t.account,t.contact,t.status,t.amount/100]));return {headers:['Period','Date','Description','Account','Contact','Status','Amount'],rows:rows.slice(0,10000),notes:[...notes,...(rows.length>10000?['Showing first 10,000 rows. Narrow the date range.']:[])],accounts:accountOptions,contacts:contactOptions,periods,detail:true}}
 const calculate=(a,b)=>{
  const list=filtered(a,b),map=new Map(),add=(label,amount)=>map.set(label,(map.get(label)||0)+amount);
  const monthLabel=t=>compare?'Month '+(12*(Number(t.date.slice(0,4))-Number(a.slice(0,4)))+Number(t.date.slice(5,7))-Number(a.slice(5,7))+1):t.date.slice(0,7); const group=t=>q.group==='month'?monthLabel(t):q.group==='contact'?t.contact:t.account;
  let inc=0,exp=0,net=0,operating=0,unclassified=0;
  for(const t of list){
   net+=t.amount;
   if(t.kind==='Income')inc+=t.amount;if(t.kind==='Expense')exp-=t.amount;
   if(['Income','Expense'].includes(t.kind))operating+=t.amount;else unclassified+=t.amount;
   if(type==='profit'&&['Income','Expense'].includes(t.kind))add(t.kind+' · '+group(t),t.kind==='Expense'?-t.amount:t.amount);
   if(type==='revenue'&&t.kind==='Income')add(group(t),t.amount);
   if(type==='expense'&&t.kind==='Expense')add(group(t),-t.amount);
   if(type==='contacts'){add(t.contact+' · Receipts',Math.max(t.amount,0));add(t.contact+' · Payments',Math.max(-t.amount,0));add(t.contact+' · Net',t.amount)}
   if(type==='cash'){add(q.group==='month'?monthLabel(t)+' · '+(t.amount>=0?'Receipts':'Payments'):t.amount>=0?'Receipts':'Payments',Math.abs(t.amount))}
   if(type==='balance'&&['Asset','Liability','Equity'].includes(t.kind))add(t.kind+' · '+t.account,-t.amount);
   if(type==='trial'){add(t.account+' · Debit',Math.max(-t.amount,0));add(t.account+' · Credit',Math.max(t.amount,0));add('Cash offset · Debit',Math.max(t.amount,0));add('Cash offset · Credit',Math.max(-t.amount,0))}
  }
  if(type==='profit'){add('Total income',inc);add('Total expenses',exp);add('Net income (illustrative)',inc-exp)}
  if(type==='revenue')add('Total revenue',inc);
  if(type==='expense')add('Total expenses',exp);
  if(type==='cash')add('Net cash movement',net);
  if(type==='cashflow'){add('Operating cash movements',operating);add('Other / unclassified cash movements',unclassified);add('Net cash movement',net)}
  if(type==='balance'){add('Cash offset movement',net);add('Current period earnings movement',inc-exp)}
  return map;
 };
 const maps=periods.map(([a,b])=>calculate(a,b)),keys=[...new Set(maps.flatMap(m=>[...m.keys()]))];
 const rows=keys.map(k=>{let a=(maps[0].get(k)||0)/100;if(!compare)return [k,a];let b=(maps[1].get(k)||0)/100;return [k,a,b,Math.round((a-b)*100)/100,b===0?null:(a-b)/Math.abs(b)*100]});
 return {headers:compare?['Line item','Current','Comparison','Change','Change %']:['Line item','Amount'],rows,notes,accounts:accountOptions,contacts:contactOptions,periods,detail:false};
}
