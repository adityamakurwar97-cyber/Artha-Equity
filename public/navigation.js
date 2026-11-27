export const workspaceLinks = [
  ['company', 'Overview', 'grid'], ['valuation', 'Valuation lab', 'sliders'],
  ['analysis', 'Business analysis', 'check'], ['research', 'AI research', 'spark'],
  ['watchlist', 'Watchlist', 'star']
];
export const libraryLinks = [
  ['reports', 'Saved reports', 'file'], ['portfolio', 'Portfolio', 'bag'],
  ['terminal', 'Terminal', 'code']
];
export const companyTabs = [
  ['company', 'Overview'], ['analysis', 'Analysis'], ['financials', 'Financials'],
  ['valuation', 'Valuation'], ['comparables', 'Peers'], ['research', 'Documents']
];
export const publicLinks = [
  ['home', 'Product'], ['platform', 'For analysts'], ['pricing', 'Pricing'], ['contact', 'Company']
];
const routes = new Set([...workspaceLinks, ...libraryLinks, ...companyTabs, ...publicLinks].map(([id]) => id));
export function route(hash) {
  const id = hash.replace(/^#/, '');
  return routes.has(id) ? id : 'home';
}
