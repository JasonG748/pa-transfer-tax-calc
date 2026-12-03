/* Closing Cost Worksheet — calculation engine (Pennsylvania, purchase).
   No DOM access in this file, so the math can be tested on its own. */
(function (root) {
  'use strict';

  const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
  const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);

  /* ── PA title insurance: TIRBOP Sale (Basic) rate ──
     $569 through $30,000, then per-thousand by tier; the amount is rounded
     up to the next $1,000 bracket, as the rate chart is published. */
  const TITLE_TIERS = [
    [45000, 7.41], [100000, 6.27], [500000, 5.70], [1000000, 4.56],
    [2000000, 3.42], [7000000, 2.28], [30000000, 1.71], [Infinity, 1.43],
  ];
  function titleBasic(amount) {
    if (!(amount > 0)) return 0;
    const a = Math.ceil(amount / 1000) * 1000;
    let prem = 569, prev = 30000;
    for (const [cap, perK] of TITLE_TIERS) {
      if (a <= prev) break;
      prem += (Math.min(a, cap) - prev) / 1000 * perK;
      prev = cap;
    }
    return r2(prem);
  }

  /* ── Conventional monthly MI: standard published rate card
     (borrower-paid monthly, fixed rate, term over 20 years). Annual % of loan. */
  const FICO_BANDS = ['760', '740', '720', '700', '680', '660', '640', '620'];
  const FICO_LABELS = { '760': '760+', '740': '740–759', '720': '720–739', '700': '700–719', '680': '680–699', '660': '660–679', '640': '640–659', '620': '620–639' };
  const PMI_CARD = {
    97: [0.58, 0.70, 0.87, 0.99, 1.21, 1.54, 1.65, 1.86],
    95: [0.38, 0.53, 0.66, 0.78, 0.96, 1.28, 1.33, 1.42],
    90: [0.28, 0.38, 0.46, 0.55, 0.65, 0.90, 0.91, 0.94],
    85: [0.19, 0.20, 0.23, 0.25, 0.28, 0.38, 0.40, 0.44],
  };
  function pmiRate(ltv, fico) {
    const l = r2(ltv);
    if (l <= 80) return 0;
    const band = l <= 85 ? 85 : l <= 90 ? 90 : l <= 95 ? 95 : l <= 97 ? 97 : null;
    const i = FICO_BANDS.indexOf(String(fico));
    if (!band || i < 0) return null;
    return PMI_CARD[band][i];
  }

  /* ── Government loan charges ── */
  const FHA_UFMIP = 1.75, USDA_UPFRONT = 1.0, USDA_ANNUAL = 0.35, FHA_BASE_BREAK = 726200;
  function fhaAnnualRate(ltv, termYears, base) {
    const l = r2(ltv), big = base > FHA_BASE_BREAK;
    if (termYears > 15) return big ? (l > 95 ? 0.75 : 0.70) : (l > 95 ? 0.55 : 0.50);
    if (big) return l > 90 ? 0.65 : l > 78 ? 0.40 : 0.15;
    return l > 90 ? 0.40 : 0.15;
  }
  function vaFundingRate(downPct, use) {
    if (use === 'exempt') return 0;
    if (downPct >= 10) return 1.25;
    if (downPct >= 5) return 1.5;
    return use === 'subsequent' ? 3.3 : 2.15;
  }

  /* ── Pennsylvania realty transfer tax: 1% state + local.
     Municipalities whose local rate differs from the standard 1%. */
  const STATE_TT = 1, STD_LOCAL_TT = 1;
  const MUNIS = [
    {m:"Bellevue Boro",c:"Allegheny",r:1.5},{m:"Bethel Park Municipality",c:"Allegheny",r:1.5},
    {m:"Greentree Boro",c:"Allegheny",r:1.5},{m:"Hampton Twp",c:"Allegheny",r:1.5},
    {m:"McCandless Twp",c:"Allegheny",r:1.5},{m:"McKeesport City",c:"Allegheny",r:2},
    {m:"Monroeville Municipality",c:"Allegheny",r:1.5},{m:"Mt Lebanon Municipality",c:"Allegheny",r:1.5},
    {m:"Mt Oliver Boro",c:"Allegheny",r:2},{m:"O'Hara Twp",c:"Allegheny",r:1.5},
    {m:"Penn Hills Municipality",c:"Allegheny",r:2},{m:"Pine Twp",c:"Allegheny",r:1.5},
    {m:"Pittsburgh City (Pittsburgh School District)",c:"Allegheny",r:4},
    {m:"Pittsburgh City (Baldwin-Whitehall School District)",c:"Allegheny",r:3.5},
    {m:"Upper St Clair Twp",c:"Allegheny",r:1.5},{m:"West Deer Twp",c:"Allegheny",r:1.5},
    {m:"Whitehall Boro",c:"Allegheny",r:1.5},
    {m:"Georgetown Boro",c:"Beaver",r:0.5},{m:"Hookstown Boro",c:"Beaver",r:0.5},
    {m:"Reading City",c:"Berks",r:4.0},
    {m:"Ferguson Twp",c:"Centre",r:1.75},{m:"State College Boro",c:"Centre",r:2},
    {m:"Taylor Twp",c:"Centre",r:0.5},
    {m:"Coatesville City",c:"Chester",r:2.5},{m:"Malvern Boro",c:"Chester",r:1.5},
    {m:"Tredyffrin Twp",c:"Chester",r:1.5},
    {m:"Colebrook Twp",c:"Clinton",r:0.5},{m:"East Keating Twp",c:"Clinton",r:0.5},
    {m:"Chester City",c:"Delaware",r:1.5},{m:"Radnor Twp",c:"Delaware",r:1.5},
    {m:"Upper Darby Twp",c:"Delaware",r:1.5},{m:"Upper Providence Twp",c:"Delaware",r:2},
    {m:"Edinboro Borough",c:"Erie",r:1.5},
    {m:"Scranton City",c:"Lackawanna",r:2.7},
    {m:"Allentown City",c:"Lehigh",r:1.5},
    {m:"Kingston Boro",c:"Luzerne",r:1.5},{m:"Wilkes-Barre City",c:"Luzerne",r:2.5},
    {m:"Pittston City",c:"Luzerne",r:2.5},
    {m:"Farrell City",c:"Mercer",r:2},{m:"Hermitage City",c:"Mercer",r:2},
    {m:"Sharon City",c:"Mercer",r:2},{m:"Greenville Boro",c:"Mercer",r:2},
    {m:"Philadelphia",c:"Philadelphia",r:3.578},
    {m:"Wellersburg Boro",c:"Somerset",r:0.5},
    {m:"Peters Township",c:"Washington",r:1.5},
    {m:"Greensburg City",c:"Westmoreland",r:1.5},{m:"Latrobe City",c:"Westmoreland",r:1.5},
    {m:"Murrysville Municipality",c:"Westmoreland",r:1.5},
  ];
  const muniRate = name => { const m = MUNIS.find(x => x.m === name); return m ? m.r : STD_LOCAL_TT; };
  const muniCounty = name => { const m = MUNIS.find(x => x.m === name); return m ? m.c : ''; };
  const COUNTIES = ['Adams','Allegheny','Armstrong','Beaver','Bedford','Berks','Blair','Bradford','Bucks','Butler','Cambria','Cameron','Carbon','Centre','Chester','Clarion','Clearfield','Clinton','Columbia','Crawford','Cumberland','Dauphin','Delaware','Elk','Erie','Fayette','Forest','Franklin','Fulton','Greene','Huntingdon','Indiana','Jefferson','Juniata','Lackawanna','Lancaster','Lawrence','Lebanon','Lehigh','Luzerne','Lycoming','McKean','Mercer','Mifflin','Monroe','Montgomery','Montour','Northampton','Northumberland','Perry','Philadelphia','Pike','Potter','Schuylkill','Snyder','Somerset','Sullivan','Susquehanna','Tioga','Union','Venango','Warren','Washington','Wayne','Westmoreland','Wyoming','York'];

  /* County recorder fee schedules for a deed and a mortgage. Where a county bills
     by length, `pages` is what the base fee covers and `perPage` is each page over. */
  const REC_SCHEDULES = {
    Philadelphia: { deed: 278.75, mtg: 248.75, eff: '',
      src: 'https://www.phila.gov/departments/department-of-records/document-recording-and-service-fees/' },
    Montgomery: { deed: 87.75, mtg: 87.75, pages: 4, perPage: 4, eff: 'June 25, 2026',
      src: 'https://www.montgomerycountypa.gov/departments/recorder-deeds/recording-fee-schedule' },
    Bucks: { deed: 82.75, mtg: 82.75, pages: 4, perPage: 4, eff: 'January 1, 2026',
      src: 'https://www.buckscounty.gov/DocumentCenter/View/9921/Recorder-of-Deeds-Fee-Schedule-2026' },
    Chester: { deed: 94.75, mtg: 94.75, pages: 4, perPage: 4, eff: 'December 1, 2025',
      src: 'https://www.chesco.org/428/Fee-Schedule' },
    Delaware: { deed: 117.25, mtg: 115.25, pages: 4, perPage: 4, eff: 'December 1, 2025',
      src: 'https://www.delcopa.gov/recorder-deeds' },
    Allegheny: { deed: 200, mtg: 200, eff: 'January 1, 2026',
      src: 'https://www.alleghenycounty.us/Services/Property-Assessments-and-Real-Estate/Recording-Documents/Fee-Schedule' },
  };
  /* The date every schedule above was last read from its official source. */
  const REC_CHECKED = 'December 2, 2026';
  const DEED_PAGES = 4, MTG_PAGES = 18;
  const ENHANCED_PCT = 10;          // PA rate manual 5.9: Homeowner's policy = Sale rate + 10%

  /* Recording fees for a county: a row in the fee template wins, then the built-in
     county schedule, then the template's "all other counties" row. */
  function recFor(tpl, county, deedPages, mtgPages) {
    const t = (tpl && tpl.recording) || {}, own = county && t[county], sch = county && REC_SCHEDULES[county];
    if (own) return { deed: num(own.deed), mtg: num(own.mtg), source: 'template' };
    if (sch) {
      const extra = p => sch.perPage ? Math.max(0, Math.round(num(p)) - sch.pages) * sch.perPage : 0;
      return { deed: r2(sch.deed + extra(deedPages)), mtg: r2(sch.mtg + extra(mtgPages)), source: 'schedule', asOf: sch.eff, checked: REC_CHECKED, byPage: !!sch.perPage };
    }
    const r = t['*'] || {};
    return { deed: num(r.deed), mtg: num(r.mtg), source: 'other' };
  }

  /* ── Loan math ── */
  function payment(loan, ratePct, n) {
    if (!(loan > 0) || !(n > 0)) return 0;
    const i = ratePct / 1200;
    return i === 0 ? loan / n : loan * i / (1 - Math.pow(1 + i, -n));
  }
  /* Scheduled balance at the start of each month (index 0 = month 1). */
  function balances(loan, ratePct, n) {
    const i = ratePct / 1200, p = payment(loan, ratePct, n), out = [];
    let b = loan;
    for (let k = 0; k < n; k++) { out.push(b); b = Math.max(0, b * (1 + i) - p); }
    return out;
  }
  /* APR: the rate that discounts the payment stream back to the amount financed. */
  function solveApr(amountFinanced, stream) {
    if (!(amountFinanced > 0) || !stream.length) return null;
    const pv = i => { let s = 0, d = 1; for (const p of stream) { d *= 1 + i; s += p / d; } return s; };
    let lo = 0, hi = 0.05;
    if (pv(lo) < amountFinanced) return null;
    for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; if (pv(mid) > amountFinanced) lo = mid; else hi = mid; }
    return (lo + hi) / 2 * 1200;
  }

  const LOAN_TYPES = { conv: 'Conventional', fha: 'FHA', va: 'VA', usda: 'USDA' };
  const SECTIONS = { lender: 'Lender Fees', title: 'Title & Settlement', gov: 'Government Recording & Transfer', other: 'Other Charges' };

  /* ── The estimate → every figure on the worksheet ── */
  function calc(e, tpl) {
    const W = [];                                   // plain-language warnings
    const price = num(e.price);
    const down = e.downMode === 'amt' ? Math.min(num(e.downAmt), price) : r2(price * num(e.downPct) / 100);
    const downPct = price > 0 ? down / price * 100 : 0;
    const base = Math.max(0, price - down);
    const ltv = price > 0 ? base / price * 100 : 0;
    const type = LOAN_TYPES[e.loanType] ? e.loanType : 'conv';
    const termY = num(e.term) || 30, n = Math.round(termY * 12), rate = num(e.rate);

    /* Upfront MIP / funding fee / guarantee fee */
    let upRate = 0, upLabel = '';
    if (type === 'fha') { upRate = FHA_UFMIP; upLabel = 'FHA Upfront MIP'; }
    if (type === 'va') { upRate = vaFundingRate(downPct, e.vaUse); upLabel = 'VA Funding Fee'; }
    if (type === 'usda') { upRate = USDA_UPFRONT; upLabel = 'USDA Guarantee Fee'; }
    const upAuto = upRate;
    if (type !== 'conv' && e.upfrontManual != null && e.upfrontManual !== '') upRate = num(e.upfrontManual);
    const financed = type !== 'conv' && e.financeUpfront !== false;
    let upfront = 0;
    if (type !== 'conv' && upRate > 0) {
      upfront = type === 'usda' && financed ? r2(base / (1 - upRate / 100) - base) : r2(base * upRate / 100);
    }
    const loan = r2(base + (financed ? upfront : 0));
    const pi = r2(payment(loan, rate, n));
    const bal = balances(loan, rate, n);

    /* Monthly mortgage insurance and its month-by-month stream (for APR) */
    let miRate = 0, miAuto = 0, miNote = '', miStream = new Array(n).fill(0);
    const manualMi = e.miManual != null && e.miManual !== '';
    const yearly = (annualPct, share, months) => {       // re-figured each year on the average balance
      for (let y = 0; y * 12 < Math.min(n, months); y++) {
        const yr = bal.slice(y * 12, y * 12 + 12);
        const avg = yr.reduce((s, b) => s + b, 0) / yr.length * share;
        const m = r2(avg * annualPct / 1200);
        for (let k = y * 12; k < Math.min(n, months, y * 12 + 12); k++) miStream[k] = m;
      }
    };
    if (type === 'conv') {
      const card = pmiRate(ltv, e.fico);
      miAuto = card || 0;
      if (card === null && !manualMi) W.push('No rate-card MI for this LTV — enter the MI rate from your MI quote.');
      miRate = manualMi ? num(e.miManual) : miAuto;
      if (r2(ltv) > 80 && miRate > 0) {
        const m = r2(base * miRate / 1200), stop = 0.78 * price;
        for (let k = 0; k < n; k++) miStream[k] = bal[k] > stop ? m : 0;
        miNote = (manualMi ? 'entered rate ' : 'rate card ') + miRate.toFixed(2) + '%';
      } else miRate = 0;
    } else if (type === 'fha') {
      miAuto = fhaAnnualRate(ltv, termY, base);
      miRate = manualMi ? num(e.miManual) : miAuto;
      yearly(miRate, loan > 0 ? base / loan : 1, r2(ltv) > 90 ? n : 132);
      miNote = 'annual MIP ' + miRate.toFixed(2) + '%';
    } else if (type === 'usda') {
      miAuto = USDA_ANNUAL;
      miRate = manualMi ? num(e.miManual) : miAuto;
      yearly(miRate, 1, n);
      miNote = 'annual fee ' + miRate.toFixed(2) + '%';
    }
    const mi = miStream[0] || 0;

    /* Title insurance — premium follows the larger of price and loan; shown the
       way a Loan Estimate splits it (lender's at full rate, owner's the remainder). */
    const owners = e.ownersTitle !== false;
    const enh = owners && e.enhanced ? 1 + ENHANCED_PCT / 100 : 1;
    const tLender = titleBasic(loan);
    const tTotal = owners ? Math.max(r2(titleBasic(price) * enh), tLender) : tLender;
    const tOwner = r2(tTotal - tLender);

    /* Transfer tax */
    const local = e.localRate != null && e.localRate !== '' ? num(e.localRate) : muniRate(e.muni);
    const ttRate = STATE_TT + local, ttTotal = r2(price * ttRate / 100);
    const share = e.ttPayer === 'buyer' ? 1 : e.ttPayer === 'seller' ? 0 : 0.5;
    const ttBuyer = r2(ttTotal * share);

    /* Closing costs by section */
    const S = { lender: [], title: [], gov: [], other: [] };
    let aprFees = 0;
    for (const f of e.fees || []) {
      const amt = r2(num(f.amt));
      if (!S[f.section] || !(amt > 0)) continue;
      S[f.section].push({ name: f.name || 'Fee', amt });
      if (f.apr) aprFees += amt;
    }
    const pts = num(e.points);
    const pointsCost = pts > 0 ? r2(loan * pts / 100) : 0;
    if (pointsCost) S.lender.push({ name: 'Discount Points (' + pts + '%)', amt: pointsCost, auto: true });
    if (upfront > 0 && !financed) S.lender.push({ name: upLabel + ' (' + upRate + '%)', amt: upfront, auto: true });
    if (tLender > 0) S.title.push({ name: "Lender's Title Insurance", amt: tLender, auto: true });
    if (tOwner > 0) S.title.push({ name: "Owner's Title Insurance" + (enh > 1 ? ' (Enhanced)' : ''), amt: tOwner, auto: true });
    const td = (tpl && tpl.defaults) || {};
    const deedPages = e.deedPages != null && e.deedPages !== '' ? num(e.deedPages) : num(td.deedPages) || DEED_PAGES;
    const mtgPages = e.mtgPages != null && e.mtgPages !== '' ? num(e.mtgPages) : num(td.mtgPages) || MTG_PAGES;
    const recAuto = recFor(tpl, e.county, deedPages, mtgPages);
    const recDeed = r2(e.recDeed != null && e.recDeed !== '' ? num(e.recDeed) : recAuto.deed);
    const recMtg = r2(e.recMtg != null && e.recMtg !== '' ? num(e.recMtg) : recAuto.mtg);
    if (recDeed > 0 || recMtg > 0) S.gov.push({ name: 'County Recording Fee', amt: r2(recDeed + recMtg), auto: true,
      sub: [recMtg > 0 ? 'mortgage ' + money(recMtg) : '', recDeed > 0 ? 'deed ' + money(recDeed) : ''].filter(Boolean).join(' / ') });
    if (tpl && tpl.recording && price > 0 && !(recDeed > 0) && !(recMtg > 0))
      W.push('No recording fees are set for ' + (e.county ? e.county + ' County' : 'this county') + ' — add them to your fee template, or enter them under Title & Transfer Tax.');
    if (ttBuyer > 0) S.gov.push({ name: 'Transfer Tax (' + +(ttRate * share).toFixed(3) + '%)', amt: ttBuyer, auto: true,
      sub: 'state ' + STATE_TT + '% / local ' + +local.toFixed(3) + '%' + (share === 1 ? ' · buyer pays all' : ' · split 50/50') });
    const secTotals = {};
    let closing = 0;
    for (const k in S) { secTotals[k] = r2(S[k].reduce((s, x) => s + x.amt, 0)); closing += secTotals[k]; }
    closing = r2(closing);

    /* Prepaids and escrow reserves */
    const taxes = num(e.taxes), hoi = num(e.hoi), flood = num(e.flood);
    const days = Math.max(0, Math.round(num(e.daysInterest)));
    const perDiem = loan * rate / 100 / 365;
    const prepaidInt = r2(perDiem * days);
    const prepaid = [], reserves = [];
    if (e.hoiFirstYear !== false && hoi > 0) prepaid.push({ name: "Homeowner's Insurance — 1 yr", amt: r2(hoi) });
    if (e.hoiFirstYear !== false && flood > 0) prepaid.push({ name: 'Flood Insurance — 1 yr', amt: r2(flood) });
    if (prepaidInt > 0) prepaid.push({ name: 'Prepaid Interest — ' + days + (days === 1 ? ' day' : ' days'), amt: prepaidInt });
    const moTax = Math.max(0, num(e.moTax)), moIns = Math.max(0, num(e.moIns));
    if (!e.waiveEscrow) {
      if (hoi > 0 && moIns > 0) reserves.push({ name: "Homeowner's Insurance — " + moIns + ' mo', amt: r2(hoi / 12 * moIns) });
      if (flood > 0 && moIns > 0) reserves.push({ name: 'Flood Insurance — ' + moIns + ' mo', amt: r2(flood / 12 * moIns) });
      if (taxes > 0 && moTax > 0) reserves.push({ name: 'Real Estate Taxes — ' + moTax + ' mo', amt: r2(taxes / 12 * moTax) });
    }
    const prepaidTotal = r2(prepaid.reduce((s, x) => s + x.amt, 0));
    const reserveTotal = r2(reserves.reduce((s, x) => s + x.amt, 0));
    const prepaidsTotal = r2(prepaidTotal + reserveTotal);

    /* Credits */
    const lenderCredit = r2(num(e.lenderCredit) + (pts < 0 ? loan * -pts / 100 : 0));
    const sellerAsked = r2(num(e.sellerCredit));
    const sellerCredit = Math.min(sellerAsked, r2(closing + prepaidsTotal));
    if (sellerAsked > sellerCredit) W.push('Seller credit is capped at the buyer’s actual closing costs and prepaids (' + money(sellerCredit) + ').');
    const ipc = type === 'conv' ? (r2(ltv) > 90 ? 3 : r2(ltv) > 75 ? 6 : 9) : type === 'va' ? null : 6;
    if (ipc && sellerAsked > r2(price * ipc / 100) + 0.005) W.push('Seller credit is above the usual ' + ipc + '% limit for this loan (' + money(price * ipc / 100) + ').');
    const earnest = r2(num(e.earnest));
    const credits = [];
    if (sellerCredit > 0) credits.push({ name: 'Seller Credit', amt: sellerCredit });
    if (lenderCredit > 0) credits.push({ name: 'Lender Credit', amt: lenderCredit });
    const grant = r2(num(e.grant));
    if (grant > 0) credits.push({ name: String(e.grantName || '').trim().slice(0, 60) || 'Grant', amt: grant });
    if (earnest > 0) credits.push({ name: 'Earnest Money Deposit', amt: earnest });
    const creditsTotal = r2(credits.reduce((s, x) => s + x.amt, 0));
    const netClosing = Math.max(0, r2(closing - sellerCredit - lenderCredit - grant));   // closing costs the buyer actually bears
    const funds = r2(down + closing + prepaidsTotal - creditsTotal);

    /* Monthly payment */
    const taxMo = r2(taxes / 12), hoiMo = r2(hoi / 12), floodMo = r2(flood / 12), hoa = r2(num(e.hoa));
    const monthly = r2(pi + mi + taxMo + hoiMo + floodMo + hoa);

    /* APR */
    const financeCharge = Math.max(0, r2(aprFees + pointsCost + prepaidInt + upfront - lenderCredit));
    const apr = loan > 0 && rate > 0 ? solveApr(loan - financeCharge, miStream.map(m => pi + m)) : null;

    if (type === 'fha' && r2(downPct) < 3.5) W.push('FHA needs at least 3.5% down.');
    if (type === 'conv' && r2(ltv) > 97) W.push('Conventional financing tops out at 97% loan-to-value.');

    return {
      type, typeLabel: LOAN_TYPES[type], termY, n, rate, price, down, downPct, base, ltv,
      upfront, upRate, upAuto, upLabel, financed, loan, pi, mi, miRate, miAuto, miNote,
      title: { lender: tLender, owner: tOwner, total: tTotal },
      transfer: { local, rate: ttRate, total: ttTotal, buyer: ttBuyer },
      recording: { deed: recDeed, mtg: recMtg, autoDeed: recAuto.deed, autoMtg: recAuto.mtg, source: recAuto.source, asOf: recAuto.asOf, checked: recAuto.checked, byPage: !!recAuto.byPage, deedPages, mtgPages },
      sections: S, secTotals, closing, prepaid, reserves, prepaidTotal, reserveTotal, prepaidsTotal,
      credits, creditsTotal, netClosing, miStream, funds, taxMo, hoiMo, floodMo, hoa, monthly, apr, financeCharge, warnings: W,
    };
  }

  /* ── Looking ahead: what a loan has cost after a number of months ──
     Interest and mortgage insurance paid, principal paid down and the balance left,
     all from the scheduled payments. "Cost" is money that does not come back:
     interest + mortgage insurance + closing costs after credits + any financed upfront fee. */
  function lookAhead(r, months) {
    const m = Math.min(Math.round(months), r.n), i = r.rate / 1200;
    let bal = r.loan, interest = 0, mi = 0;
    for (let k = 0; k < m; k++) {
      const int = bal * i;
      interest += int; mi += r.miStream[k] || 0;
      bal = Math.max(0, bal + int - r.pi);
    }
    const financedFee = r.financed ? r.upfront : 0;
    return { months: m, interest: r2(interest), mi: r2(mi), principal: r2(r.loan - bal), balance: r2(bal), upfront: r.netClosing, financedFee,
      cost: r2(interest + mi + r.netClosing + financedFee) };
  }
  /* When monthly mortgage insurance stops, and what it totals. */
  function miEnd(r) {
    if (!(r.mi > 0)) return { has: false };
    let last = -1, total = 0;
    for (let k = 0; k < r.n; k++) if (r.miStream[k] > 0) { last = k; total += r.miStream[k]; }
    return { has: true, months: last + 1, life: last + 1 >= r.n, total: r2(total) };
  }
  /* Payment change for one eighth of a point in rate. */
  const rateStep = r => r2(payment(r.loan, r.rate + 0.125, r.n) - payment(r.loan, r.rate, r.n));
  /* The month the option with more cash up front has made that back through its lower
     payment (principal, interest and mortgage insurance only). null = never within the term. */
  function breakEven(hi, lo) {
    let gap = hi.funds - lo.funds;
    if (!(gap > 0)) return null;
    const n = Math.min(hi.n, lo.n);
    for (let k = 0; k < n; k++) {
      gap -= (lo.pi + (lo.miStream[k] || 0)) - (hi.pi + (hi.miStream[k] || 0));
      if (gap <= 0) return k + 1;
    }
    return null;
  }

  function money(x) { return (x < 0 ? '-$' : '$') + Math.abs(num(x)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  /* ── Starter fee template ── */
  const A = (conv, fha, va, usda) => ({ conv, fha: fha == null ? conv : fha, va: va == null ? conv : va, usda: usda == null ? conv : usda });
  function starterTemplate() {
    return {
      id: 'starter', name: 'Philadelphia starter',
      fees: [
        { id: 'f1', section: 'lender', name: 'Appraisal', amt: A(525, 575, 625, 525), apr: false },
        { id: 'f2', section: 'lender', name: 'Credit Report', amt: A(334), apr: false },
        { id: 'f3', section: 'lender', name: 'Processing Fee', amt: A(1490, 1490, 0, 1490), apr: true },
        { id: 'f4', section: 'lender', name: 'Tax Service Fee', amt: A(68), apr: true },
        { id: 'f5', section: 'lender', name: 'Underwriting Fee', amt: A(150, 150, 0, 150), apr: true },
        { id: 'f6', section: 'title', name: 'Closing Fee', amt: A(95), apr: false },
        { id: 'f7', section: 'title', name: 'Closing Protection Letter', amt: A(125), apr: false },
        { id: 'f8', section: 'title', name: 'Notary Fee', amt: A(50), apr: false },
        { id: 'f9', section: 'title', name: 'Title Endorsements 100, 300, 900', amt: A(300), apr: false },
        { id: 'f10', section: 'title', name: 'Wire Fee', amt: A(25), apr: false },
      ],
      recording: { '*': { deed: 0, mtg: 0 } },
      defaults: {
        county: 'Philadelphia', muni: 'Philadelphia', ttPayer: 'split', daysInterest: 15, moTax: 13, moIns: 3, deedPages: DEED_PAGES, mtgPages: MTG_PAGES,
        down: { conv: 20, fha: 3.5, va: 0, usda: 0 },
        ownersTitle: true, enhanced: false, hoiFirstYear: true,
      },
    };
  }

  /* A fresh estimate built from a template. */
  function feesFor(tpl, type) {
    return tpl.fees.map(f => ({ tid: f.id, section: f.section, name: f.name, amt: num(f.amt && f.amt[type]), apr: !!f.apr }));
  }
  function newEstimate(tpl, type) {
    const d = tpl.defaults, t = type || 'conv';
    return {
      label: '', tplId: tpl.id, loanType: t, fico: '760', price: 0, downMode: 'pct', downPct: num(d.down[t]), downAmt: 0,
      rate: 0, term: 30, points: 0, miManual: '', upfrontManual: '', financeUpfront: true, vaUse: 'first',
      county: d.county || muniCounty(d.muni), muni: d.muni || '', localRate: '', ttPayer: d.ttPayer || 'split', recDeed: '', recMtg: '',
      deedPages: num(d.deedPages) || DEED_PAGES, mtgPages: num(d.mtgPages) || MTG_PAGES,
      taxes: 0, hoi: 0, hoa: 0, flood: 0,
      daysInterest: num(d.daysInterest), moTax: num(d.moTax), moIns: num(d.moIns), closeDate: '',
      hoiFirstYear: d.hoiFirstYear !== false, waiveEscrow: false,
      sellerCredit: 0, lenderCredit: 0, earnest: 0, grant: 0, grantName: '',
      ownersTitle: d.ownersTitle !== false, enhanced: !!d.enhanced,
      fees: feesFor(tpl, t),
    };
  }

  const api = { calc, lookAhead, miEnd, rateStep, breakEven, titleBasic, pmiRate, fhaAnnualRate, vaFundingRate, payment, solveApr, money, muniRate,
    starterTemplate, newEstimate, feesFor, recFor, muniCounty, COUNTIES, REC_SCHEDULES, REC_CHECKED, ENHANCED_PCT, DEED_PAGES, MTG_PAGES, MUNIS, FICO_BANDS, FICO_LABELS, LOAN_TYPES, SECTIONS, STATE_TT, STD_LOCAL_TT, r2, num };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CCW = api;
})(typeof window !== 'undefined' ? window : globalThis);
