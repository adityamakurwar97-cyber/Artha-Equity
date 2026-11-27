import {$, company, dataset, e, icon, money, n, read, state, toast, write} from './state.js';
import {makePacket} from './engine.js';
import {dialog, download} from './dialogs.js';

const load = key => {
  const rows = read(key, []);
  return Array.isArray(rows) ? rows : [];
};
const issuers = () => [...new Map([...dataset.peers, ...dataset.companies].map(c => [c.id, c])).values()];
const options = () => issuers().map(c => `<option value="${e(c.id)}" ${c.id===company.id?'selected':''}>${e(c.name)}</option>`).join('');
const label = id => issuers().find(c=>c.id===id)?.name ?? id;
const action = (label, name, id='') => `<button class="btn btn-outline btn-small" data-collection="${name}" data-id="${e(id)}">${label}</button>`;
const empty = (title, text) => `<div class="ae-empty"><strong>${title}</strong><p>${text}</p></div>`;
const heading = (title, subtitle) => `<div class="ae-heading"><h1>${title}</h1><p>${subtitle}</p></div>`;
function table(headers, rows){
  return `<div class="table-wrap"><table class="data-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
export function watched(){return load('watchlist');}
export function watchButton(){
  const active=watched().includes(company.id);
  return `<button class="btn btn-outline btn-small" aria-pressed="${active}" data-collection="toggle-watch" data-id="${e(company.id)}">${icon('star')}${active?'On watchlist':'Add to watchlist'}</button>`;
}
function watchlist(){
  const rows=watched().map(id=>{
    const issuer=issuers().find(c=>c.id===id);
    const isCovered=dataset.companies.some(c=>c.id===id);
    return `<tr><td>${e(label(id))}</td><td>${e(issuer?.scrip??'—')}</td><td>${isCovered?'Full workspace':'Peer financials'}</td><td>${action(isCovered?'Open overview':'Compare peers',isCovered?'open-issuer':'open-peers',id)} ${action('Remove','toggle-watch',id)}</td></tr>`;
  });
  return heading('Watchlist','Track companies in the reviewed research universe.')+`
    <form class="ae-form" id="watch-form"><label>Company<select name="issuer">${options()}</select></label><button class="btn">Add to watchlist</button></form>
    <section class="paper">${rows.length?table(['Company','BSE code','Coverage','Actions'],rows):empty('Your watchlist is empty','Choose a company above to start tracking it.')}</section>`;
}
function portfolio(){
  const holdings=load('holdings');
  const rows=holdings.map(h=>`<tr><td>${e(label(h.issuer))}</td><td>${n(h.shares)}</td><td>${money(h.cost,2)}</td><td>${e(h.date)}</td><td>${action('Remove','remove-holding',h.id)}</td></tr>`);
  return heading('Portfolio','Record purchase lots in this browser. Purchase costs are entered in INR per share.')+`
    <form class="ae-form" id="holding-form"><label>Company<select name="issuer">${options()}</select></label>
    <label>Shares<input name="shares" required type="number" min="1" max="999999999" step="1"></label>
    <label>Purchase price (₹)<input name="cost" required type="number" min="0.01" max="999999999" step="0.01"></label>
    <label>Purchase date<input name="date" required type="date"></label><button class="btn">Record purchase</button></form>
    <section class="paper"><h2 class="ae-panel-title">Holdings</h2>${rows.length?table(['Company','Shares','Purchase price','Date',''],rows):empty('No holdings recorded','Record your first purchase above.')}</section>`;
}
function reports(){
  const rows=load('reports');
  return heading('Saved reports','Each snapshot preserves the valuation, forecast and sources as they stood when you saved it.')+
    `<div class="collection-toolbar"><button class="btn" data-collection="save-report" ${!state.r.valid||state.busy||state.error?'disabled':''}>Save current report</button><span>${e(company.ticker)} · ${e(state.scenario)} case</span></div><section class="paper">${rows.length?table(['Company','Scenario','Saved','Value / share','Actions'],rows.map(r=>`<tr><td>${e(r.packet.company.name)}</td><td>${e(r.scenario)}</td><td>${e(new Date(r.time).toLocaleDateString('en-GB'))}</td><td>${money(r.packet.valuation.valuePerShare,2)}</td><td>${action('Read','read-report',r.id)} ${action('Download','download-report',r.id)} ${action('Remove','remove-report',r.id)}</td></tr>`)):empty('No saved reports','Save the active company and scenario to create your first research snapshot.')}</section>`;
}
export const collections = {watchlist, portfolio, reports};

export function bindCollections(render, go, selectCompany){
  const toggle = id=>{
    const ids=watched();
    write('watchlist',ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]);
    render();
  };
  $('#watch-form')?.addEventListener('submit',ev=>{
    ev.preventDefault();
    const id=ev.currentTarget.elements.issuer.value;
    if(watched().includes(id))return toast('Already on your watchlist.');
    toggle(id);
  });
  $('#holding-form')?.addEventListener('submit',ev=>{
    ev.preventDefault();
    const form=ev.currentTarget, data=new FormData(form);
    if(!form.reportValidity())return;
    const holding={id:crypto.randomUUID(),issuer:data.get('issuer'),shares:Number(data.get('shares')),cost:Number(data.get('cost')),date:data.get('date')};
    write('holdings',[holding,...load('holdings')]);render();
  });
  const actions={
    'toggle-watch':toggle,
    'open-issuer':id=>{selectCompany(id);go('company');},
    'open-peers':()=>go('comparables'),
    'remove-holding':id=>{write('holdings',load('holdings').filter(h=>h.id!==id));render();},
    'save-report':()=>{
      if(state.busy||state.error||!state.r.valid)return;
      const packet=makePacket(company,state.a,state.r);
      const record={id:crypto.randomUUID(),time:new Date().toISOString(),scenario:state.scenario,packet};
      write('reports',[record,...load('reports')]);render();
    },
    'remove-report':id=>{write('reports',load('reports').filter(r=>r.id!==id));render();},
    'download-report':id=>{const r=load('reports').find(r=>r.id===id);if(r)download(r.packet.company.ticker+'-'+r.scenario+'.json',JSON.stringify(r,null,2));},
    'read-report':id=>{
      const r=load('reports').find(r=>r.id===id);if(!r)return;
      const p=r.packet;
      dialog('Saved valuation report',`<h3>${e(p.company.name)}</h3><p>${e(r.scenario)} case · ${e(p.assumptions.valuationDate)}</p>
        <p>Estimated value per share <strong>${money(p.valuation.valuePerShare,2)}</strong></p>
        ${table(['Fiscal year','Revenue · Cr','FCFF · Cr'],p.forecast.map(f=>`<tr><td>FY${e(f.year)}</td><td>${n(f.revenue)}</td><td>${n(f.fcff)}</td></tr>`))}
        <h3>Review items</h3><ul>${p.warnings.map(w=>`<li>${e(w)}</li>`).join('')}</ul><h3>Sources</h3><ul>${p.sources.map(s=>`<li>${e(s.title)} · ${e(s.pages)}</li>`).join('')}</ul>`);
    }
  };
  document.querySelectorAll('[data-collection]').forEach(el=>el.onclick=()=>actions[el.dataset.collection]?.(el.dataset.id));
}
