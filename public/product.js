import {company, cases, dataset, e, money, percent, icon} from './state.js';
import {publicLinks} from './navigation.js';

export const brand = '<span class="ae-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 17 6-6 4 3 7-9m-6 0h6v6"/></svg></span><span>Artha Equity</span>';
const project = 'https://github.com/krishnashahane/artha-equity';
const cards = [
  ['Valuation lab', 'Trace five years of forecast cash flows from operating profit to equity value.', 'valuation', 'sliders'],
  ['Peer benchmarking', 'Compare the issuer with industry peers and inspect the inputs behind each multiple.', 'comparables', 'grid'],
  ['Source-led research', 'Ask a question about the accounts, then open the filings behind the answer.', 'research', 'file']
];
const link = (path, label, secondary=false) => `<a class="ae-cta ${secondary?'secondary':''}" href="${path}">${label.replace(' ↗','')} ${label.endsWith('↗')?icon('external'):''}</a>`;
function features(){
  return `<div class="feature-grid">${cards.map(([title,description,id,glyph]) => `<a href="#${id}">${icon(glyph)}<h3>${title}</h3><p>${description}</p><span>Explore ${icon('arrow')}</span></a>`).join('')}</div>`;
}
export function bindProduct(){
  document.querySelectorAll('[data-sample-case]').forEach(button=>button.onclick=()=>{
    const key=button.dataset.sampleCase;
    document.querySelectorAll('[data-sample-case]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelector('#sample-value').textContent=money(cases[key].perShare,2);
    document.querySelector('#sample-wacc').textContent=percent(cases[key].assumptions.wacc);
  });
}
function home(){
  const h = company.historical;
  return `<header class="marketing-hero"><h1>Equity research, from filings to fair value.</h1>
    <p>Study Indian companies, model their cash flows and trace each valuation back to the evidence.</p>
    <div>${link('#company','Open workspace ↗')} ${link('#platform','Explore the platform',true)}</div></header>
    <div class="stat-row">${[[cases.base.forecast.length+'-year','DCF forecast horizon'],[h.length,'Reported fiscal years'],[3,'Valuation scenarios'],['INR','Reporting currency']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
    <section class="product-section"><h2>Inside the analyst workspace</h2>${features()}</section>
    <section class="sample-study"><div><h2>A closer look at ${e(company.name)}.</h2><p>FY${h[0].year}–FY${h.at(-1).year} · Consolidated financials</p>${link('#company','Open company overview')}</div><div class="sample-case"><div class="sample-controls" aria-label="Example valuation scenario">${['bear','base','bull'].map(key=>`<button data-sample-case="${key}" aria-pressed="${key==='base'}">${key}</button>`).join('')}</div><span>Estimated value per share</span><b id="sample-value" aria-live="polite">${money(cases.base.perShare,2)}</b><small>WACC <span id="sample-wacc">${percent(cases.base.assumptions.wacc)}</span> · Provisional FCFF model</small></div></section>`;
}
function platform(){
  return `<header class="marketing-hero"><h1>One workspace for the full investment case.</h1><p>Move from the annual accounts to a scenario, a peer comparison and a report that preserves the assumptions.</p>${link('#company','Enter workspace ↗')}</header><section class="product-section">${features()}</section>`;
}
function pricing(){
  return `<header class="marketing-hero"><h1>Open access to Artha Equity.</h1><p>The research application is available to run locally. Explore the reviewed snapshot or run the full Python model.</p></header>
    <div class="edition-grid"><article><h2>Research preview</h2><strong>Free</strong><p>Company financials, compiled base, bull and bear scenarios, and source-linked evidence.</p>${link('#company','Explore workspace')}</article><article><h2>Self-hosted workspace</h2><strong>Free</strong><p>Custom assumptions, valuation studies and research exports with your own Python service. Your hosting provider may charge for infrastructure.</p>${link('/downloads/artha-equity-project.zip','Download source')}</article></div>`;
}
function contact(){
  return `<header class="marketing-hero"><h1>About Artha Equity.</h1><p>An educational equity research project built around Indian public filings, reproducible valuations and explicit assumptions.</p>${link(project,'Project repository ↗')} ${link(project+'/issues','Report an issue ↗',true)}</header><section class="sample-study"><div><h2>Research coverage</h2><p>${dataset.companies.map(c=>e(c.name)).join(', ')} · BSE</p></div>${link('#research','Explore source documents')}</section>`;
}
export function productPage(view){
  return `<div class="marketing"><nav class="product-nav" aria-label="Product navigation"><a href="#home" class="ae-brand">${brand}</a><div>${publicLinks.map(([id,label])=>`<a href="#${id}" ${id===view?'aria-current="page"':''}>${label}</a>`).join('')}</div>${link('#company','Open workspace ↗')}</nav><main id="main" tabindex="-1">${({home,platform,pricing,contact})[view]()}</main><footer><a class="ae-brand" href="#home">${brand}</a><span>Educational equity research</span><a href="#contact">About the project</a></footer></div>`;
}
