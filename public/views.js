import {workspaceLinks, libraryLinks, companyTabs, publicLinks} from './navigation.js';
import {collections, watched, watchButton} from './collections.js';
import {brand, productPage, bindProduct} from './product.js';
/** Native ES module; no build-time dependency or financial calculation authority. */
import {safeUrl,$,e,n,money,percent,dated,paths,icon,company,peers,cases,state,toastTimer,button,linkButton,runtime,dataset,clone,read,write,event,toast,setCompany,compiled} from './state.js';
import {api} from './api.js';
import {historyChart,waterfallChart} from './charts.js';
import {download,csv} from './dialogs.js';
import {bind} from './app.js';
import {terminalView,bindTerminal} from './terminal.js';

/** scenarioControl UI helper. */
export function scenarioControl(){return `<div class="segmented" role="group" aria-label="Valuation scenario">${['base','bull','bear'].map(s=>`<button class="segment ${state.scenario===s?'active':''}" data-case="${s}">${s[0].toUpperCase()+s.slice(1)} case</button>`).join('')}</div>`;}

/** meta UI helper. */
export function meta(){return `<div class="meta-line"><span>${e(company.ticker)} · BSE ${e(company.scrip)}</span><span class="divider"></span><span>FY${company.historical[0].year}–FY${company.historical.at(-1).year} consolidated</span><span class="divider"></span><button data-action="method">Retrospective study ${icon('info')}</button>${state.busy?'<span class="loading-text"><span class="loading-dot"></span>Updating</span>':''}</div>`;}

/** sectionHead UI helper. */
export function sectionHead(title,description,control=''){return `<div class="section-heading"><div><h2>${title}</h2><p>${description}</p></div>${control}</div>`;}

/** financialRows UI helper. */
export function financialRows(type){const h=company.historical,analytics=state.r.analytics?.annuals??cases.base.analytics.annuals;const groups={income:[['Revenue',x=>x.revenue],['Operating profit, pre-exception',x=>x.ebit],['Profit attributable to owners',x=>x.netIncome],['Diluted EPS · INR',(_,i)=>analytics[i]?.diluted_eps]],balance:[['Total assets',x=>x.assets],['Total equity',x=>x.equity],['Total liabilities',x=>x.liabilities],['Cash and cash equivalents',x=>x.cash],['Trade receivables',x=>x.receivables],['Trade payables',x=>x.payables]],cash:[['Cash flow from operations',x=>x.cfo],['Cash flow from investing',x=>x.cfi],['Cash flow from financing',x=>x.cff],['Capital expenditure',x=>x.capex],['Closing cash',x=>x.closingCash]]};return `<div class="table-wrap"><table class="data-table"><thead><tr><th>INR crore unless stated</th>${h.map(x=>`<th>FY${x.year}</th>`).join('')}</tr></thead><tbody>${groups[type].map(([label,fn])=>`<tr><td>${label}</td>${h.map((x,i)=>`<td>${n(fn(x,i),label.includes('EPS')?2:0)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}

function metric(label,value,note){
  return `<div class="metric"><p class="metric-label">${label}</p><div class="metric-value">${value}</div><p class="metric-note">${note}</p></div>`;
}
export function companyView(){
  const row=company.historical.at(-1), ratios=(state.r.analytics??cases.base.analytics).annuals.at(-1);
  const chartControls=[['revenue','Revenue'],['ebit','Profit'],['cfo','Cash flow']].map(([key,label])=>`<button data-chart="${key}" class="segment ${state.chart===key?'active':''}">${label}</button>`).join('');
  const scenarios=['bear','base','bull'];
  const max=Math.max(...scenarios.map(key=>cases[key].perShare),1);
  return `<div class="metrics">
    ${metric('Scenario value / share',money(state.r.perShare,2),e(state.scenario)+' case · provisional')}
    ${metric('Reported revenue',money(row.revenue),'FY'+row.year+' · INR crore')}
    ${metric('Operating margin',percent(ratios.operating_margin),'Before exceptional items')}
    ${metric('Operating cash flow',money(row.cfo),'FY'+row.year+' · INR crore')}</div>
    <div class="overview-grid"><section class="paper performance"><div class="ae-panel-head"><h2>Financial performance</h2><div class="segmented">${chartControls}</div></div>
    <div class="chart-current">${money(row[state.chart])}<span>FY${row.year} · INR crore</span></div>${historyChart()}
    <div class="chart-caption"><span>Consolidated annual statements</span><button class="text-link" data-action="evidence">View sources</button></div></section>
    <section class="paper scenario-card"><h2>Valuation range</h2><p>Estimated value per share</p>
      ${scenarios.map(key=>`<div class="scenario-line"><span>${key} case</span><strong>${money(cases[key].perShare,2)}</strong><div><i class="${key}" style="width:${Math.max(0,cases[key].perShare)/max*100}%"></i></div></div>`).join('')}
      <a class="btn" href="#valuation">Open valuation lab ${icon('arrow')}</a></section></div>
    <section class="paper"><div class="ae-panel-head"><h2>Income statement</h2><a href="#financials">All financials</a></div>${financialRows('income')}</section>`;
}
function financialsView(){
  const controls=[['income','Income statement'],['balance','Balance sheet'],['cash','Cash flow']];
  return `<section class="paper"><div class="ae-panel-head"><h2>Financial statements</h2><div class="segmented">${controls.map(([id,label])=>`<button class="segment ${state.statement===id?'active':''}" data-statement="${id}">${label}</button>`).join('')}</div></div>${financialRows(state.statement)}<p class="ae-footnote">Selected consolidated lines from the annual filings. ${linkButton('Open sources','evidence')}</p></section>`;
}
function analysisView(){
  const data=(state.r.analytics??cases.base.analytics).annuals;
  const rows=[['Operating margin','operating_margin',percent],['Net margin','net_margin',percent],['Return on equity','roe',percent],['Return on assets','roa',percent],['Current ratio','current_ratio'],['Debt / equity','debt_to_equity'],['Asset turnover','asset_turnover'],['EPS growth','eps_growth',percent]];
  return `<section class="paper"><div class="ae-panel-head"><h2>Business analysis</h2>${button('Methodology','method','btn-outline btn-small')}</div>
  <table class="data-table"><thead><tr><th>Fundamental metric</th>${data.map(x=>`<th>FY${x.fiscal_year}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,key,fmt])=>`<tr><td>${label}</td>${data.map(x=>`<td>${x[key]==null?'—':fmt?fmt(x[key]):n(x[key],2)+'×'}</td>`).join('')}</tr>`).join('')}</tbody></table>
  <p class="ae-footnote">ROE and ROA use average balance-sheet values. A dash indicates missing inputs.</p></section>
  <section class="paper"><div class="ae-panel-head"><h2>Accounting checks</h2>${button('View evidence','checks','btn-outline btn-small')}</div>
  <table class="data-table"><thead><tr><th>Reconciliation</th><th>Fiscal year</th><th>Result</th></tr></thead><tbody>${state.r.reconciliations.filter(c=>c.year===data.at(-1).fiscal_year).map(c=>`<tr><td>${e(c.label)}</td><td>${e(c.year)}</td><td>${e(c.status)}</td></tr>`).join('')}</tbody></table></section>`;
}

/** forecastTable UI helper. */
export function forecastTable(full=state.fullForecast,print=false){const f=state.r.forecast??[];const rows=full?[['Revenue','revenue'],['Operating profit','ebit'],['NOPAT','nopat'],['+ Depreciation','da'],['− Capital expenditure','capex'],['− Increase in working capital','deltaNwc'],['Free cash flow','fcff'],['Present value','pv']]:[['Revenue','revenue'],['Operating profit','ebit'],['Free cash flow','fcff'],['Present value','pv']];return `<div class="table-wrap"><table class="data-table"><thead><tr><th>INR crore</th>${f.map(r=>`<th>FY${r.year}E</th>`).join('')}</tr></thead><tbody>${rows.map(([label,key])=>`<tr class="${key==='fcff'?'emphasis':''}"><td>${label}</td>${f.map(r=>`<td>${n(r[key])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}

/** heatmap UI helper. */
export function heatmap(){const s=state.r.sensitivity;if(!s)return '';const values=s.values.flat().filter(v=>v!==null),lo=Math.min(...values),hi=Math.max(...values);return `<div class="heatmap"><table class="heatmap-table" aria-label="Per-share valuation sensitivity"><thead><tr><th>WACC ↓<br>Growth →</th>${s.growth.map(g=>`<th>${percent(g)}</th>`).join('')}</tr></thead><tbody>${s.wacc.map((w,i)=>`<tr><th>${percent(w)}</th>${s.values[i].map((v,j)=>`<td class="${i===2&&j===2?'base':''}" style="background:${v===null?'#f5f5f7':`rgba(152,183,220,${.1+(v-lo)/(hi-lo||1)*.38})`}">${money(v)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="footnote">The outlined cell is your active scenario. Each cell rebuilds terminal-year reinvestment. Invalid combinations remain unavailable.</p></div>`;}

/** extraMultiples UI helper. */
export function extraMultiples(){const rows=state.r.peerComparison??cases.base.peerComparison,implied=state.r.peerImpliedValues??cases.base.peerImpliedValues??{};return `<details class="disclosure"><summary>Explore other multiples and implied values.</summary><div class="details-body"><table class="data-table"><thead><tr><th>Company</th><th>P / book</th><th>P / sales</th><th>EV / EBITDA</th></tr></thead><tbody>${rows.map(p=>`<tr><td>${e(p.id===company.id?company.name:p.name)}</td><td>${p.pb===null?'—':n(p.pb,1)+'×'}</td><td>${p.ps===null?'—':n(p.ps,1)+'×'}</td><td>${p.evEbitda===null?'—':n(p.evEbitda,1)+'×'}</td></tr>`).join('')}</tbody></table><p class="footnote">Additional multiples need reviewed book equity or EBITDA. A median is calculated only from positive, supported comparable multiples.</p><table class="data-table"><thead><tr><th>Method</th><th>Peers available</th><th>Median</th><th>Implied value / share</th></tr></thead><tbody>${[['pe','P/E'],['pb','P/book'],['ps','P/sales'],['ev_ebitda','EV/EBITDA'],['ev_ebit','EV/EBIT'],['ev_revenue','EV/revenue']].map(([k,label])=>{const x=implied[k]??{};return `<tr><td>${label}</td><td>${x.peer_count??0}</td><td>${x.median_multiple==null?'—':n(x.median_multiple,1)+'×'}</td><td>${money(x.implied_value_per_share,2)}</td></tr>`;}).join('')}</tbody></table></div></details>`;}

/** peersPanel UI helper. */
export function peersPanel(){const rows=state.r.peerComparison??cases.base.peerComparison;return `${sectionHead('A useful point of comparison.','Reviewed financials; check the fiscal year for each issuer.',button('Add market evidence','market','btn-outline btn-small','upload'))}<div class="paper peer-table"><table class="data-table"><thead><tr><th>Company</th><th>Revenue · Cr</th><th>EBIT margin</th><th>Net margin</th><th>P/E</th><th>EV / EBIT</th><th>EV / revenue</th></tr></thead><tbody>${rows.map(p=>`<tr><td>${e(p.id===company.id?company.name:p.name)}</td><td>${n(p.revenue)}</td><td>${percent(p.ebitMargin)}</td><td>${percent(p.netMargin)}</td><td>${p.pe===null?'—':n(p.pe,1)+'×'}</td><td>${p.evEbit===null?'—':n(p.evEbit,1)+'×'}</td><td>${p.evRevenue===null?'—':n(p.evRevenue,1)+'×'}</td></tr>`).join('')}</tbody></table><p class="peer-foot">Reported EBIT and owner profit are used consistently. Missing compatible prices or bridge inputs leave multiples unavailable. Pre-exception profit appears separately in the Company view.</p></div><div class="peer-bars"><div>${rows.map(p=>`<div class="bar-row ${p.id===company.id?'subject':''}"><span>${e(p.id===company.id?company.name:p.name)}</span><div class="bar-track"><span style="width:${Math.min(100,p.ebitMargin/.3*100)}%"></span></div><strong>${percent(p.ebitMargin)}</strong></div>`).join('')}</div><div class="peer-explainer"><h3>Context makes a multiple useful.</h3><p>Growth, business mix and capital intensity can explain different valuations. A matching currency and reporting period are the starting point.</p>${linkButton('Explore sources and definitions','evidence')}</div></div>${extraMultiples()}`;}

/** valuationView UI helper. */
export function valuationView(){const r=state.r;return `<div class="ae-panel-head plain"><h2>Valuation lab</h2>${button('Saved scenarios','saved','btn-outline','save')}</div><div class="valuation-tools">${scenarioControl()}<div class="row">${button('Monte Carlo','monte-carlo','btn-outline btn-small')}${button('Reverse DCF','reverse-dcf','btn-outline btn-small')}<span class="range-label">${state.scenario==='custom'?'Custom assumptions':'Educational assumptions'}</span>${button('Save scenario','save','btn-outline btn-small','save')}</div></div><div class="model-result"><div class="result-stat main"><label>Scenario value per share</label><strong>${money(r.perShare,2)}</strong><p><span class="status-dot"></span>Provisional · net outstanding shares</p></div><div class="result-stat"><label>Equity value · INR crore</label><strong>${money(r.equityValue)}</strong><p>After cash, debt, leases and NCI</p></div><div class="result-stat"><label>Terminal contribution</label><strong>${percent(r.terminalContribution)}</strong><p>Share of operating enterprise value</p></div></div><div class="assumptions-strip"><div class="inputs-summary"><span>WACC<strong>${percent(state.a.wacc)}</strong></span><span>Operating margin<strong>${percent(state.a.margin)}</strong></span><span>Terminal growth<strong>${percent(state.a.terminalGrowth)}</strong></span></div>${linkButton('Edit assumptions','assumptions','sliders')}</div><div class="subnav" role="group" aria-label="Valuation section"><button data-subview="model" class="${state.subview==='model'?'active':''}">Cash-flow model</button><button data-subview="peers" class="${state.subview==='peers'?'active':''}">Peer comparison</button></div>${state.subview==='peers'?peersPanel():`<div class="paper forecast-panel"><div class="panel-head"><div><h3>Five years, laid out.</h3><p>From revenue to discounted free cash flow.</p></div>${button('Export CSV','csv','btn-outline btn-small','download')}</div>${forecastTable()}<div class="table-toggle">${linkButton(state.fullForecast?'Show the essentials':'See the full cash-flow detail','forecast-detail',state.fullForecast?'up':'down')}</div></div><details class="disclosure"><summary>Explore valuation sensitivity.</summary><div class="details-body">${heatmap()}</div></details><details class="disclosure"><summary>Follow the enterprise-to-equity bridge.</summary><div class="details-body paper">${waterfallChart(r.bridge??[])}<table class="data-table"><tbody>${[['Operating enterprise value',r.enterpriseValue],['+ Assumed excess cash',state.a.excessCash],['− Debt',state.a.debt],['− Lease liabilities',state.a.leases],['− Non-controlling interests',state.a.nci],['Equity value',r.equityValue]].map(([label,value],i)=>`<tr class="${i===5?'emphasis':''}"><td>${label}</td><td>${money(value)} crore</td></tr>`).join('')}</tbody></table></div></details>`}<button class="review-link" data-action="review"><span><strong>Keep the limitations in view.</strong>${r.warnings?.length??0} review items travel with this valuation.</span>${icon('arrow')}</button>`;}

/** citation UI helper. */
export function citation(s,index){return `<a class="answer-source" href="${e(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer">${index+1}. ${e(s.id.includes('fy26')?'FY26 source':s.id.includes('fy25')?'FY25 source':s.title.split(' — ')[0])}${icon('external')}</a>`;}

/** researchView UI helper. */
export function researchView(){return `<div class="ae-panel-head plain"><h2>Research desk</h2>${state.messages.length?button('New conversation','new-chat','btn-outline'):''}</div><div class="research-layout"><div><div class="conversation" id="conversation" aria-live="polite">${state.messages.length?state.messages.map(m=>m.role==='user'?`<div class="message-question">${e(m.text)}</div>`:`<article class="message-answer"><span class="answer-label">${m.answer.mode==='llm'?'AI explanation · citations checked':'Evidence-based explanation'}</span><h3>${e(m.answer.title)}</h3><p>${e(m.answer.body)}</p><div class="answer-sources">${m.answer.citations.map(citation).join('')}</div>${m.answer.retrieval?.length?`<details class="retrieval-details"><summary>${m.answer.retrieval.length} matching source facts</summary>${m.answer.retrieval.map(d=>`<div class="retrieval-item"><strong>FY${d.year} · ${e(d.field.replaceAll('_',' '))}</strong>${e(d.text.slice(0,230))}<br><a href="${e(safeUrl(d.sourceUrl))}" target="_blank" rel="noopener noreferrer">PDF ${e(d.pdfPage)}</a></div>`).join('')}</details>`:''}</article>`).join(''):`<div class="research-welcome"><p class="welcome-line">Start with what matters to you.</p><p>Ask about the company’s performance, the assumptions behind its valuation, or the evidence supporting a result.</p><div class="suggestions">${['What does the revenue history show?','How does WACC change the valuation?','What are the model limitations?'].map(q=>`<button class="suggestion" data-question="${e(q)}">${e(q)}</button>`).join('')}</div></div>`}${state.asking?'<p class="loading-text"><span class="loading-dot"></span>Reading the evidence.</p>':''}</div><form class="question-form" id="question-form"><label for="question" class="sr-only">Ask a research question</label><textarea id="question" rows="1" maxlength="2000" placeholder="Ask about revenue, valuation or sources…" ${state.asking?'disabled':''}></textarea><button class="send-button" type="submit" aria-label="Send question" ${state.asking||state.busy?'disabled':''}>${icon('send')}</button></form><p class="research-caption">${state.assistantMode==='optional_llm'?'The configured AI explains verified results.':'Evidence mode uses the loaded snapshot; no LLM is connected.'} Financial assumptions stay explicit.</p></div><aside><div class="context-block"><h3>Your research context</h3><div class="context-row"><span>Company</span><strong>${e(company.ticker)}</strong></div><div class="context-row"><span>Periods</span><strong>FY${company.historical[0].year}–FY${company.historical.at(-1).year}</strong></div><div class="context-row"><span>Scenario</span><strong>${e(state.scenario)}</strong></div><div class="context-row"><span>Value / share</span><strong>${money(state.r.perShare,2)}</strong></div><div class="context-row"><span>Evidence</span><strong>${company.sources.length} documents</strong></div></div><div class="context-block"><h3>Source documents</h3>${company.sources.map(s=>`<a class="ae-doc" href="${e(safeUrl(s.url))}" target="_blank" rel="noopener">${icon('file')}<span>${e(s.title)}</span></a>`).join('')}${linkButton('Inspect evidence','evidence','file')}</div></aside></div>`;}

/** printReport UI helper. */
export function printReport(){const r=state.r;if(!r.valid)return '';return `<article class="print-report"><p class="print-meta">ARTHA / EQUITY RESEARCH</p><h1>${e(company.name)}</h1><p class="print-meta">${e(state.a.studyMode)} FY${company.historical.at(-1).year} study · Consolidated · INR crore<br>Effective ${state.a.valuationDate} · Information cutoff ${state.a.informationCutoff} · ${e(state.scenario)} scenario</p><div class="print-values"><div>Scenario value / share<strong>${money(r.perShare,2)}</strong></div><div>Enterprise value · Cr<strong>${money(r.enterpriseValue)}</strong></div><div>Equity value · Cr<strong>${money(r.equityValue)}</strong></div></div><h2>Assumptions</h2><p>WACC ${percent(state.a.wacc)} · terminal growth ${percent(state.a.terminalGrowth)} · annual operating margins ${(state.a.margins??Array(5).fill(state.a.margin)).map(m=>percent(m)).join(', ')} · operating tax ${percent(state.a.tax)}. Revenue growth: ${state.a.growth.map(g=>percent(g)).join(', ')}. Share denominator: ${n(r.shares,7)} crore net shares.</p><h2>Forecast</h2>${forecastTable(true,true)}<h2>Review items</h2><ul>${r.warnings.map(w=>`<li>${e(w)}</li>`).join('')}</ul><h2>Sources</h2>${company.sources.map(s=>`<p>${e(s.title)} · ${e(s.pages)} · Published ${s.publicationDate}<br><a href="${e(safeUrl(s.url))}">${e(s.url)}</a></p>`).join('')}<p class="print-meta">Model ${r.modelVersion} · Deterministic Python calculations. Educational research; no investment recommendation.</p></article>`;}

function sidebarLinks(links){
  return links.map(([id,label,glyph])=>`<a class="nav-link ${state.view===id?'active':''}" href="#${id}" title="${label}" ${state.view===id?'aria-current="page"':''}>${icon(glyph)}<span>${label}</span>${id==='watchlist'?`<small>${watched().length}</small>`:''}</a>`).join('');
}
function companyHeader(){
  return `<div class="issuer-heading"><div class="issuer-mark">${e(company.ticker.slice(0,2))}</div><div><h1>${e(company.name)}</h1><span>${e(company.ticker)} · BSE ${e(company.scrip)} · ${e(company.sector)}</span></div>${watchButton()}</div>
    <nav class="ae-tabs" aria-label="Company sections">${companyTabs.map(([id,label])=>`<a href="#${id}" ${id===state.view?'aria-current="page"':''}>${label}</a>`).join('')}</nav>`;
}
export function render(){
  if(state.view==='terminal'){
    const focused=document.activeElement?.id;
    document.documentElement.dataset.surface='terminal';
    $('#app').innerHTML=terminalView();bindTerminal(focused);return;
  }
  delete document.documentElement.dataset.surface;
  if(publicLinks.some(([id])=>id===state.view)){
    $('#app').innerHTML=productPage(state.view);bindProduct();return;
  }
  const isCompany=companyTabs.some(([id])=>id===state.view);
  const renderBody={company:companyView,financials:financialsView,analysis:analysisView,comparables:peersPanel,valuation:valuationView,research:researchView,...collections}[state.view];
  const paused=isCompany&&!state.r?.valid;
  $('#app').innerHTML=`<div class="app-shell ae-shell ${read('sidebarCollapsed',false)?'compact':''}">
    <aside class="ae-sidebar"><a class="ae-brand" href="#home">${brand}</a>
      <nav aria-label="Main navigation"><p>Workspace</p>${sidebarLinks(workspaceLinks)}<p>Library</p>${sidebarLinks(libraryLinks)}</nav>
      <button class="collapse-sidebar" data-action="collapse" aria-label="Toggle sidebar">${icon('sliders')}<span>Collapse sidebar</span></button>
    </aside><div class="ae-work"><header class="ae-top"><button class="ae-search" data-action="search">${icon('search')} Search workspace <kbd>/</kbd></button>
    <label for="company-select" class="sr-only">Research company</label><select id="company-select">${dataset.companies.map(c=>`<option value="${e(c.id)}" ${c.id===company.id?'selected':''}>${e(c.ticker)}</option>`).join('')}</select>
    <span class="ae-asof">Snapshot · ${dated(dataset.asOf)}</span>${button('Theme','theme','btn-outline btn-small')}${button('Export report','export','btn-small','download')}</header>
    <main id="main" class="ae-content" tabindex="-1" aria-busy="${state.busy}">
    ${isCompany?companyHeader():''}${state.error?`<div class="notice error">Calculation service: ${e(state.error)} ${button('Try again','retry','btn-outline')}</div>`:''}
    ${paused?`<div class="notice error">Valuation paused. ${e((state.r?.errors??[]).join(' '))} ${button('Review assumptions','assumptions','btn-outline')}</div>`:renderBody()}
    <footer class="ae-work-footer"><span>FY${company.historical[0].year}–FY${company.historical.at(-1).year} · ${runtime.api?'Python workspace':'Compiled preview'} · INR crore unless stated</span>
    <div><button data-action="evidence">Evidence</button><button data-action="method">Methodology</button><a href="/downloads/artha-equity-project.zip" download>Source project</a></div></footer>
    </main></div></div>${printReport()}`;
  bind();
}
