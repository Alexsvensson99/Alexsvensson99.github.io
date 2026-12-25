// The verified price record is separate from editorial copy so an unverified
// price or storefront change silently drops the optional Offer instead of
// generating a stale numerical claim.
export function verifiedOffer(app, locale){
  const verified=app.verifiedStorePrice;
  if(app.availability==='coming-soon'||!verified||verified.currency!=='SEK'||!/^\d{4}-\d{2}-\d{2}$/.test(verified.verifiedAt)||!Number.isFinite(verified.amount)||verified.amount<0)return {};
  const labels=verified.displayPrices;
  if(!labels||labels.sv!==app.price||verified.storeUrl!==app.storeUrl||!/^https:\/\/apps\.apple\.com\/se\//.test(verified.storeUrl))return {};
  // Keep the numeric amount consistent with the displayed Swedish price.
  const paid=app.price.match(/^(\d+)(?:,(\d{2}))? kr$/);
  const visibleAmount=paid?Number(paid[1]+'.'+(paid[2]||'00')):/^Gratis(?: ·|$)/.test(app.price)?0:NaN;
  if(verified.amount!==visibleAmount)return {};
  if(locale&&(locale.storeUrl!==verified.storeUrl||!Object.hasOwn(labels,locale.locale)||locale.price!==labels[locale.locale]))return {};
  return {offers:{'@type':'Offer',price:verified.amount,priceCurrency:verified.currency,url:verified.storeUrl}};
}
