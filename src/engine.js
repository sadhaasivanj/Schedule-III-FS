/* Schedule III (Division I) engine: no screen code here, so it can be tested on its own.
   Every ledger balance is held as debit = plus, credit = minus, in full rupees. */
const FS = (() => {
const HEADS = [
 // id, Class 1 name, Type 1, Type 2, usual Class 2 lines
 ['SC','Share capital','BS','Liability',['Equity share capital','Preference share capital']],
 ['RS','Reserves and surplus','BS','Liability',['Surplus in Statement of Profit and Loss','Securities premium','General reserve','Capital reserve','Capital redemption reserve','Debenture redemption reserve','Revaluation reserve','Other reserves']],
 ['SW','Money received against share warrants','BS','Liability',['Share warrants']],
 ['SA','Share application money pending allotment','BS','Liability',['Share application money']],
 ['LTB','Long-term borrowings','BS','Liability',['Term loans from banks - secured','Term loans from others - secured','Term loans - unsecured','Loans from directors and related parties - unsecured','Vehicle loans - secured','Debentures','Deposits']],
 ['DTL','Deferred tax liabilities (net)','BS','Liability',['Deferred tax']],
 ['OLTL','Other long-term liabilities','BS','Liability',['Security deposits received','Long-term trade payables','Other long-term liabilities']],
 ['LTP','Long-term provisions','BS','Liability',['Provision for gratuity','Provision for leave encashment','Other long-term provisions']],
 ['STB','Short-term borrowings','BS','Liability',['Cash credit - secured','Bank overdraft','Working capital loans','Loans from directors and related parties','Other short-term loans','Current maturities of long-term borrowings']],
 ['TP','Trade payables','BS','Liability',['Dues to micro enterprises and small enterprises','Dues to creditors other than micro and small enterprises']],
 ['OCL','Other current liabilities','BS','Liability',['Statutory dues payable','Employee benefits payable','Advances from customers','Creditors for expenses','Creditors for capital goods','Interest accrued','Income received in advance','Unpaid dividends','Other payables']],
 ['STP','Short-term provisions','BS','Liability',['Provision for income tax','Provision for employee benefits','Provision for expenses','Other provisions']],
 ['PPE','Property, plant and equipment','BS','Asset',['Land','Buildings','Leasehold improvements','Plant and machinery','Furniture and fixtures','Vehicles','Office equipment','Computers','Electrical installations','Moulds and dies','Other assets']],
 ['ACC','Accumulated depreciation','BS','Asset',['Common (all assets)','Buildings','Leasehold improvements','Plant and machinery','Furniture and fixtures','Vehicles','Office equipment','Computers','Electrical installations','Moulds and dies','Other assets']],
 ['INT','Intangible assets','BS','Asset',['Computer software','Goodwill','Trademarks and brands','Licences and franchise','Other intangible assets']],
 ['ACI','Accumulated amortisation','BS','Asset',['Common (all assets)','Computer software','Goodwill','Trademarks and brands','Licences and franchise','Other intangible assets']],
 ['CWIP','Capital work-in-progress','BS','Asset',['Capital work-in-progress']],
 ['IAUD','Intangible assets under development','BS','Asset',['Intangible assets under development']],
 ['NCI','Non-current investments','BS','Asset',['Investment in equity instruments','Investment in subsidiaries and associates','Investment in mutual funds','Investment property','Other non-current investments']],
 ['DTA','Deferred tax assets (net)','BS','Asset',['Deferred tax']],
 ['LTLA','Long-term loans and advances','BS','Asset',['Capital advances','Loans to related parties','Other long-term loans and advances']],
 ['ONCA','Other non-current assets','BS','Asset',['Security deposits','Long-term trade receivables','Bank deposits with maturity over 12 months','Other non-current assets']],
 ['CI','Current investments','BS','Asset',['Investment in mutual funds','Investment in equity instruments','Other current investments']],
 ['INV','Inventories','BS','Asset',[]],
 ['TR','Trade receivables','BS','Asset',['Unsecured, considered good','Secured, considered good','Doubtful','Less: Provision for doubtful debts']],
 ['CASH','Cash and cash equivalents','BS','Asset',['Balances with banks','Cash on hand','Cheques and drafts on hand','Bank deposits with maturity up to 3 months','Bank deposits with maturity over 3 months']],
 ['STLA','Short-term loans and advances','BS','Asset',['Advances to suppliers','Balances with government authorities','Advance income tax and TDS receivable','Advances to employees','Loans to related parties','Prepaid expenses','Other advances']],
 ['OCA','Other current assets','BS','Asset',['Interest accrued','Unbilled revenue','Export incentives receivable','Other current assets']],
 ['REV','Revenue from operations','PL','Income',[]],
 ['OI','Other income','PL','Income',['Interest income','Dividend income','Profit on sale of assets','Foreign exchange gain (net)','Rent received','Discount received','Miscellaneous income']],
 ['COM','Cost of materials consumed','PL','Expenses',[]],
 ['PST','Purchases of stock-in-trade','PL','Expenses',['Purchases of traded goods']],
 ['CIS','Changes in inventories','PL','Expenses',['Changes in inventories (booked in ledgers)']],
 ['EMP','Employee benefits expense','PL','Expenses',['Salaries and wages','Directors remuneration','Contribution to provident and other funds','Bonus and incentives','Gratuity','Staff welfare expenses']],
 ['FIN','Finance costs','PL','Expenses',['Interest on borrowings','Bank charges and processing fees','Other finance costs']],
 ['DEP','Depreciation and amortisation expense','PL','Expenses',['Depreciation','Amortisation']],
 ['OEX','Other expenses','PL','Expenses',['Power and fuel','Rent','Repairs and maintenance - buildings','Repairs and maintenance - machinery','Repairs and maintenance - others','Insurance','Rates and taxes','Freight and forwarding','Travelling and conveyance','Communication expenses','Printing and stationery','Legal and professional charges','Payment to auditors','Advertisement and sales promotion','Commission and brokerage','Software and IT expenses','Bad debts and provision','Loss on sale of assets','Foreign exchange loss (net)','CSR expenditure','Miscellaneous expenses']],
 ['EXC','Exceptional items','PL','Expenses',['Exceptional items']],
 ['XOR','Extraordinary items','PL','Expenses',['Extraordinary items']],
 ['CTAX','Current tax','PL','Expenses',['Current tax']],
 ['PTAX','Tax relating to earlier years','PL','Expenses',['Tax relating to earlier years']],
 ['DTAX','Deferred tax','PL','Expenses',['Deferred tax']],
].map(([id,name,t1,t2,lines]) => ({id,name,t1,t2,lines,sign:(t2==='Asset'||t2==='Expenses')?1:-1}));
const H = Object.fromEntries(HEADS.map(h => [h.id,h]));
const RM = ['Raw materials','Packing materials','Stores and spares','Consumables'], isRM = l => RM.includes(l);

const INDUSTRY = {
 'Manufacturing':{rev:['Sale of products','Sale of scrap','Export sales','Job work income','Other operating revenue'],com:['Purchase of raw materials','Purchase of packing materials','Import purchases','Customs duty','Freight inwards','Consumables and stores','Job work and labour charges'],inv:['Raw materials','Packing materials','Stores and spares','Work-in-progress','Finished goods'],oex:['Factory expenses','Freight outwards'],pol:'Revenue from sale of goods is recognised when significant risks and rewards of ownership have passed to the buyer, usually on dispatch or delivery, and it is reasonable to expect collection. Sales are shown net of returns, trade discounts and goods and services tax.'},
 'Trading':{rev:['Sale of traded goods','Export sales','Commission income','Other operating revenue'],com:['Freight inwards','Packing materials'],inv:['Stock-in-trade'],oex:['Freight outwards','Warehouse expenses'],pol:'Revenue from sale of traded goods is recognised when significant risks and rewards of ownership have passed to the buyer. Sales are shown net of returns, trade discounts and goods and services tax.'},
 'Services and IT':{rev:['Sale of services','Export of services','Maintenance and support income','Other operating revenue'],com:[],inv:[],oex:['Sub-contracting charges','Software subscriptions','Cloud and hosting charges'],pol:'Revenue from services is recognised as the services are rendered, in line with the terms of the contract, when no significant uncertainty exists about the amount or its collection. Revenue is shown net of goods and services tax.'},
 'Construction and real estate':{rev:['Contract revenue','Sale of flats and plots','Development income','Other operating revenue'],com:['Construction materials','Land and development cost','Sub-contractor charges','Site labour charges','Site expenses'],inv:['Raw materials','Work-in-progress','Finished goods'],oex:['Site rent and hire charges','Brokerage'],pol:'Contract revenue is recognised by reference to the stage of completion at the reporting date when the outcome can be estimated reliably. Expected losses on contracts are recognised immediately. Revenue from sale of units is recognised when significant risks and rewards have passed to the buyer.'},
 'Hospital and healthcare':{rev:['Income from medical services','Sale of medicines','Diagnostic income','Other operating revenue'],com:['Medicines and consumables','Laboratory materials'],inv:['Consumables','Stock-in-trade'],oex:['Consultant doctors fees','Biomedical waste charges','Laundry and housekeeping'],pol:'Revenue from medical services is recognised when the services are rendered. Revenue from sale of medicines is recognised on delivery to the patient. Revenue is shown net of discounts.'},
 'Education':{rev:['Tuition fees','Admission and other fees','Hostel and transport fees','Other operating revenue'],com:['Books and uniforms'],inv:['Stock-in-trade'],oex:['Laboratory and library expenses','Examination expenses','Student transport expenses'],pol:'Fees are recognised on an accrual basis over the period of instruction. Fees received for later periods are shown as income received in advance.'},
 'Hotel and restaurant':{rev:['Room revenue','Food and beverage sales','Banquet income','Other operating revenue'],com:['Food and beverages purchased','Kitchen consumables'],inv:['Raw materials','Consumables'],oex:['Housekeeping and laundry','Aggregator commission','Kitchen fuel'],pol:'Room revenue is recognised over the period of stay. Food and beverage revenue is recognised at the time of sale. Revenue is shown net of discounts and goods and services tax.'},
 'Transport and logistics':{rev:['Freight income','Warehousing income','Vehicle hire income','Other operating revenue'],com:[],inv:['Stores and spares'],oex:['Diesel and fuel','Vehicle hire charges','Toll and permit charges','Driver allowances','Tyres and vehicle repairs'],pol:'Freight income is recognised when the goods are delivered at the destination. Warehousing income is recognised over the period of storage.'},
 'Agriculture and food processing':{rev:['Sale of produce','Sale of processed products','Other operating revenue'],com:['Purchase of produce','Seeds and fertilisers','Processing charges','Packing materials'],inv:['Raw materials','Packing materials','Work-in-progress','Finished goods'],oex:['Cold storage charges','Freight outwards'],pol:'Revenue from sale of produce and processed products is recognised when significant risks and rewards of ownership have passed to the buyer.'},
 'Other':{rev:['Sale of products','Sale of services','Other operating revenue'],com:['Purchase of materials','Freight inwards'],inv:['Raw materials','Work-in-progress','Finished goods','Stock-in-trade'],oex:[],pol:'Revenue is recognised to the extent that it is probable that economic benefits will flow to the Company and the amount can be measured reliably.'},
};
const linesFor = (id, ind) => { const k = INDUSTRY[ind] || INDUSTRY.Other;
 return id==='REV'?k.rev:id==='COM'?k.com:id==='INV'?['Opening stock (common)',...new Set([...k.inv,...RM,'Work-in-progress','Finished goods','Stock-in-trade'])]:id==='OEX'?[...k.oex,...H.OEX.lines]:H[id].lines; };

/* ---------- mapping ---------- */
const norm = s => String(s??'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();
const byName = Object.fromEntries(HEADS.map(h => [norm(h.name),h.id]));
const NCA=['PPE','ACC','INT','ACI','CWIP','IAUD'], CA=['INV','TR','CASH','STLA','OCA','CI','ONCA'], CL=['STB','TP','OCL','STP'], NCL=['LTB','DTL','OLTL','LTP'];
// Class 1 wording people use in Excel, and the group names Tally exports -> heads to look in (first = default)
const ALIAS = [
 [/^(equity )?(share )?capital( account)?$/,['SC']],[/^reserves?( and surplus)?$/,['RS']],
 [/^(secured|unsecured) loans?$/,['LTB']],[/^loans( liability)?$/,['LTB','STB']],[/^long term borrowings?$/,['LTB']],[/^short term borrowings?$|^bank od( a c)?$|^bank occ( a c)?$/,['STB']],
 [/^non current liabilit/,NCL],[/^sundry creditors$|^trade payables?$|^accounts payable$/,['TP']],[/^duties and taxes$/,['OCL','STLA']],[/^provisions?$/,['STP','LTP']],
 [/^(other )?current liabilit/,['OCL',...CL]],[/^fixed assets?$|^property plant|^tangible/,['PPE',...NCA]],[/^intangible assets?$/,['INT','ACI']],
 [/^investments?$/,['NCI','CI']],[/^(sundry debtors|trade receivables?|accounts receivable)$/,['TR']],[/^(stock in hand|inventor(y|ies)|closing stock|opening stock)$/,['INV']],
 [/^(cash in hand|bank accounts?|cash and bank( balances?)?)$/,['CASH']],[/^deposits asset$/,['ONCA','CASH']],[/^loans and advances asset$/,['STLA','LTLA']],
 [/^other non current assets?$|^non current assets?$/,['ONCA','NCI','LTLA','PPE','INT','CWIP']],[/^(other )?current assets?$/,['OCA',...CA]],[/^misc expenses asset$/,['ONCA']],
 [/^sales( accounts?)?$|^revenue( from operations?)?$/,['REV']],[/^(other|indirect) incomes?( indirect)?$/,['OI']],[/^direct incomes?$|^income direct$/,['REV']],[/^income$/,['OI','REV']],
 [/^purchases?( accounts?)?$/,['COM','PST']],[/^cost of (materials?|goods)/,['COM']],[/^direct expenses?$|^expenses direct$/,['COM','EMP','OEX']],
 [/^employees? benefits? expenses?$|^salar/,['EMP']],[/^financ(e|ial) costs?$|^finance expenses?$/,['FIN']],[/^depreciation( and amorti[sz]ation)?( expenses?)?$/,['DEP']],
 [/^tax expenses?$/,['CTAX','DTAX','PTAX']],[/^other expenses?$/,['OEX']],[/^(indirect |administrative |selling )?expenses?( indirect)?$/,['OEX','EMP','FIN','DEP','CTAX','DTAX']],
];
const R = (re,h,l) => ({re,h,l});
const RULES = [
 R(/share application/,'SA'),R(/share warrant/,'SW'),R(/preference share/,'SC','Preference share capital'),R(/(equity )?share capital|paid up capital/,'SC','Equity share capital'),
 R(/securities premium|share premium/,'RS','Securities premium'),R(/general reserve/,'RS','General reserve'),R(/capital reserve/,'RS','Capital reserve'),R(/revaluation reserve/,'RS','Revaluation reserve'),R(/reserves? and surplus|retained earning|profit and loss a c|^profit and loss|surplus/,'RS','Surplus in Statement of Profit and Loss'),
 R(/(accum\w*|reserve|provision).*(depreciation)|depreciation (reserve|fund)/,'ACC','Common (all assets)'),R(/accum\w* amorti/,'ACI','Common (all assets)'),
 R(/deferred tax/,'DTAX','Deferred tax'),R(/deferred tax/,'DTL','Deferred tax'),R(/deferred tax/,'DTA','Deferred tax'),
 R(/provision for (income )?tax|income tax payable/,'STP','Provision for income tax'),R(/provision.*(gratuity)/,'LTP','Provision for gratuity'),R(/provision.*leave/,'LTP','Provision for leave encashment'),R(/provision.*(doubtful|bad debt)/,'TR','Less: Provision for doubtful debts'),
 R(/tds receiv|tcs receiv|advance (income )?tax|income tax refund|mat credit/,'STLA','Advance income tax and TDS receivable'),
 R(/earlier year.*tax|tax.*earlier year|prior.*tax/,'PTAX','Tax relating to earlier years'),R(/^current tax|^income tax( expense| paid)?$/,'CTAX','Current tax'),
 R(/cash credit|\bocc\b/,'STB','Cash credit - secured'),R(/overdraft|\bbank od\b|\bod a c\b/,'STB','Bank overdraft'),R(/working capital (loan|demand)|\bwcdl\b/,'STB','Working capital loans'),
 R(/(vehicle|car|truck) loan/,'LTB','Vehicle loans - secured'),R(/term loan|sidbi|secured loan/,'LTB','Term loans from banks - secured'),R(/unsecured loan|bajaj finance|\bloan\b.*(liab|from)|\bloan$/,'LTB','Term loans - unsecured'),R(/loans? from (director|share|partner)|director.*loan/,'LTB','Loans from directors and related parties - unsecured'),R(/debenture/,'LTB','Debentures'),
 R(/msme|micro (and small )?enterprise/,'TP','Dues to micro enterprises and small enterprises'),R(/creditors? for expense|sundry creditors? exp|expenses payable|outstanding expense/,'OCL','Creditors for expenses'),R(/creditors? for capital/,'OCL','Creditors for capital goods'),R(/trade payable|sundry creditor|^creditors|dues to creditors/,'TP','Dues to creditors other than micro and small enterprises'),
 R(/advances? from customer|customer advance/,'OCL','Advances from customers'),R(/(salar|wage|bonus|staff).*payable/,'OCL','Employee benefits payable'),R(/(statutory|gst|tds|tcs|esi|epf|pf|professional tax|cgst|sgst|igst|duties).*(payable|dues|output)|output (cgst|sgst|igst)|epfo|esic|^statutory dues/,'OCL','Statutory dues payable'),R(/interest accrued|interest payable/,'OCL','Interest accrued'),R(/suspense|rent payable|payable$/,'OCL','Other payables'),
 R(/provision/,'STP','Other provisions'),
 R(/capital work in progress|\bcwip\b/,'CWIP','Capital work-in-progress'),R(/under development/,'IAUD'),R(/software/,'INT','Computer software'),R(/goodwill/,'INT','Goodwill'),R(/trademark|patent|brand/,'INT','Trademarks and brands'),
 R(/\bland\b/,'PPE','Land'),R(/leasehold improve|interior/,'PPE','Leasehold improvements'),R(/\bbuilding|factory shed/,'PPE','Buildings'),R(/moulding.*machine/,'PPE','Plant and machinery'),R(/mould|\bdies?\b/,'PPE','Moulds and dies'),R(/furniture|fixture/,'PPE','Furniture and fixtures'),R(/laptop|computer|printer|server\b/,'PPE','Computers'),
 R(/vehicle|motor car|\bcar\b|truck|bike|scooter|cycle/,'PPE','Vehicles'),R(/air ?condition|mobile|phone|television|telivision|office eq|water heater|camera|projector|ipad|refrigerat/,'PPE','Office equipment'),R(/elect\w*cal/,'PPE','Electrical installations'),R(/plant|machine|equipment|robot|feeder|convey|hopper|stabil[iz]|stracker|stacker|generator|compressor|tools|angles/,'PPE','Plant and machinery'),
 R(/deposits? asset|(security|rent|rental|electricity|eb|telephone|lease|tender) deposit/,'ONCA','Security deposits'),R(/fixed deposit|\bfdr?\b|term deposit|deposits? with bank/,'CASH','Bank deposits with maturity over 3 months'),
 R(/mutual fund/,'NCI','Investment in mutual funds'),R(/investment|shares of/,'NCI','Other non-current investments'),
 R(/opening stock|closing stock/,'INV','Opening stock (common)'),R(/raw material/,'INV','Raw materials'),R(/finished good/,'INV','Finished goods'),R(/work in progress|\bwip\b/,'INV','Work-in-progress'),R(/packing material/,'INV','Packing materials'),R(/stock in trade|^stock|inventor/,'INV','Stock-in-trade'),R(/stores|spares/,'INV','Stores and spares'),
 R(/trade receiv|sundry debtor|^debtors|accounts receivable/,'TR','Unsecured, considered good'),
 R(/cash in hand|cash on hand|petty cash|balances with cash|^cash/,'CASH','Cash on hand'),R(/bank account|current account|balances with bank|\bbank\b/,'CASH','Balances with banks'),
 R(/interest receiv|interest accrued/,'OCA','Interest accrued'),R(/unbilled/,'OCA','Unbilled revenue'),R(/(staff|salary|employee).*(advance|loan)|advance.*(staff|salary|employee)/,'STLA','Advances to employees'),R(/advances? to supplier|supplier advance/,'STLA','Advances to suppliers'),R(/prepaid/,'STLA','Prepaid expenses'),R(/government authorit|input (cgst|sgst|igst)|gst|igst input|electronic (cash|credit) ledger/,'STLA','Balances with government authorities'),R(/capital advance/,'LTLA','Capital advances'),R(/deposit/,'ONCA','Security deposits'),R(/advance/,'STLA','Other advances'),
 // profit and loss
 R(/^interest (income|received|on (fd|deposit|it refund|income tax refund))|bank interest received/,'OI','Interest income'),R(/dividend/,'OI','Dividend income'),R(/(profit|gain) on sale/,'OI','Profit on sale of assets'),R(/(forex|foreign exchange|exchange).*(gain|fluct|diff)/,'OI','Foreign exchange gain (net)'),R(/discount received/,'OI','Discount received'),R(/rent (received|income)/,'OI','Rent received'),
 R(/scrap sale|sale of scrap/,'REV'),R(/\bsales?\b|sale of|revenue|service income|consult.* income|contract receipt|fees received|turnover/,'REV'),R(/income|received|written back/,'OI','Miscellaneous income'),
 R(/changes? in inventor|stock variation/,'CIS'),R(/traded goods|purchase of stock in trade/,'PST','Purchases of traded goods'),R(/purchase|freight inward|custom|cfs charge|carriage inward|job ?work|raw material|packing material|labour charge|sub ?contract/,'COM'),
 R(/director.*(remun|salary)/,'EMP','Directors remuneration'),R(/provident|epf|esi contribution|employer/,'EMP','Contribution to provident and other funds'),R(/staff welfare/,'EMP','Staff welfare expenses'),R(/bonus|incentive/,'EMP','Bonus and incentives'),R(/gratuity/,'EMP','Gratuity'),R(/salar|wages|stipend|employee benefit/,'EMP','Salaries and wages'),
 R(/bank charge|processing (fee|charge)|\bbank\b.*charges|iob charge/,'FIN','Bank charges and processing fees'),R(/interest|finance cost/,'FIN','Interest on borrowings'),R(/depreciation/,'DEP','Depreciation'),R(/amorti/,'DEP','Amortisation'),
 R(/audit fee|auditor/,'OEX','Payment to auditors'),R(/power|electricity|\beb\b|fuel|diesel/,'OEX','Power and fuel'),R(/repair.*build/,'OEX','Repairs and maintenance - buildings'),R(/repair.*(machin|plant)/,'OEX','Repairs and maintenance - machinery'),R(/repair|maintenance/,'OEX','Repairs and maintenance - others'),R(/insurance/,'OEX','Insurance'),R(/\brent\b/,'OEX','Rent'),R(/travel|conveyance|petrol|boarding|lodging/,'OEX','Travelling and conveyance'),R(/telephone|internet|mobile|postage|courier/,'OEX','Communication expenses'),R(/printing|stationery/,'OEX','Printing and stationery'),R(/legal|professional|consult/,'OEX','Legal and professional charges'),R(/advert|promotion|marketing|exhibition/,'OEX','Advertisement and sales promotion'),R(/commission|brokerage/,'OEX','Commission and brokerage'),R(/freight|transport|forwarding|logistic/,'OEX','Freight and forwarding'),R(/software|domain|hosting|subscription/,'OEX','Software and IT expenses'),R(/rates and taxes|licen[cs]e|filing fee|roc |penalty|late fee/,'OEX','Rates and taxes'),R(/bad debt/,'OEX','Bad debts and provision'),R(/loss on sale/,'OEX','Loss on sale of assets'),R(/csr/,'OEX','CSR expenditure'),R(/expens|charges|misc|round/,'OEX','Miscellaneous expenses'),
];
// heads whose Class 2 decides where the figure lands, so free wording is replaced by the standard line
const STRICT = new Set(['SC','RS','DTL','DTA','TP','PPE','ACC','INT','ACI','INV','TR','CASH','CWIP','IAUD','DTAX','CTAX','PTAX','SW','SA']);
const typeOK = (h,t1,t2) => { const a=norm(t1),b=norm(t2);
 if (/^(pl|p and l|profit)/.test(a)&&h.t1!=='PL'||/^(bs|balance)/.test(a)&&h.t1!=='BS') return false;
 if (!b) return true; const k=b[0]==='a'?'Asset':b[0]==='l'||/^equity/.test(b)?'Liability':b[0]==='i'?'Income':b[0]==='e'?'Expenses':null; return !k||h.t2===k; };
const tidyLine = (id,l,ind) => { const n=norm(l); return linesFor(id,ind).find(x=>norm(x)===n) || String(l??'').trim(); };

function guess(r, ind) { // r: {n,t1,t2,c1,c2,g}  ->  {h,l,how}
 const c1=norm(r.c1), c2=norm(r.c2), n=norm(r.n), g=norm(r.g); let set=null, from='';
 if (byName[c1] && typeOK(H[byName[c1]],r.t1,r.t2)) { set=[byName[c1]]; from='file'; }
 for (const src of [c1,g]) if (!set && src) { const a=ALIAS.find(x=>x[0].test(src)); if (a) { set=a[1]; from=src===c1?'file':'group'; } }
 const ok = id => typeOK(H[id],r.t1,r.t2) && (!set||set.includes(id));
 const find = t => t && RULES.find(x=>x.re.test(t)&&ok(x.h));
 const isDr = (r.b||r.o||0)>0;
 let hit = null;
 if (set && set.length===1) { const id=set[0], ex=linesFor(id,ind).find(x=>norm(x)===c2);
   if (ex) return {h:id,l:ex,how:from};
   hit = (id==='RS'?(find(n)||find(c2)):(find(c2)||find(n)));
   const std = hit?.l || linesFor(id,ind)[id==='TP'?1:0] || H[id].name;
   if (STRICT.has(id)) return {h:id,l:id==='PPE'&&!hit?'Other assets':std,how:from};
   return {h:id,l:c2?tidyLine(id,r.c2,ind):(hit?.l||r.n.trim()),how:from};
 }
 hit = find(c2)||find(n);
 if (hit) { let id=hit.h, l=hit.l;
   if (!set && !norm(r.t2) && hit.h==='DTAX') { id=isDr?'DTA':'DTL'; }
   if (!l) l=/^(REV|COM)$/.test(id)?(r.c2||r.n):linesFor(id,ind)[0]||H[id].name;
   if (from==='file'&&c2&&!STRICT.has(id)) l=tidyLine(id,r.c2,ind);
   return {h:id,l:String(l).trim(),how:from==='file'?'file':'suggested'}; }
 if (set) { const id=set.find(ok)||set[0]; return {h:id,l:STRICT.has(id)?(linesFor(id,ind)[id==='TP'?1:0]||H[id].name):id==='OEX'||id==='OCA'||id==='OCL'||id==='REV'||id==='COM'||id==='OI'?String(r.c2||r.n).trim():(c2?tidyLine(id,r.c2,ind):linesFor(id,ind)[0]),how:from==='file'?'file':'suggested'}; }
 return {h:'',l:'',how:''};
}

/* ---------- reading numbers and sheets ---------- */
function num(v) { if (typeof v==='number') return isFinite(v)?v:0; let s=String(v??'').trim(); if (!s||s==='-') return 0;
 const cr=/\bcr\.?$/i.test(s), neg=/^\(.*\)$/.test(s)||/^-/.test(s)||/-$/.test(s); s=s.replace(/[^0-9.]/g,''); const x=parseFloat(s)||0; return cr||neg?-x:x; }
const COLS = [ // field, label, header pattern
 ['name','Ledger name',/^(account|accounts|ledger|ledger name|account name|particulars|name|name of (the )?ledger|description|gl name)$/],
 ['t1','Type 1',/^type 1$|^bs pl$/],['t2','Type 2',/^type 2$/],['c1','Class 1',/^class 1$|^schedule( iii)? head$/],['c2','Class 2',/^class 2$|^note line$/],['g','Group',/^(group|under|parent|parent group|group name)$/],
 ['oD','Opening Dr',/^opening.*(debit|dr)$/],['oC','Opening Cr',/^opening.*(credit|cr)$/],['o','Opening balance',/^(opening|opening balance|op balance)$/],
 ['bD','Closing Dr',/^closing.*(debit|dr)$/],['bC','Closing Cr',/^closing.*(credit|cr)$/],['b','Closing balance',/^(closing|closing balance|balance|cl balance|amount|net balance|current year)$/],
 ['pD','Previous year Dr',/^(previous|prev|last) year.*(debit|dr)$/],['pC','Previous year Cr',/^(previous|prev|last) year.*(credit|cr)$/],['p','Previous year balance',/^(previous|prev|last) year/],
 ['d','Debit (movement)',/^(debit|dr|debit amount|transactions? debit)$/],['c','Credit (movement)',/^(credit|cr|credit amount|transactions? credit)$/],
];
function detect(aoa) { let best={score:0,row:0,map:{}};
 for (let i=0;i<Math.min(aoa.length,40);i++) { const map={}; (aoa[i]||[]).forEach((x,j)=>{ const t=norm(x); if (!t||t.length>45) return; const f=COLS.find(c=>!(c[0] in map)&&c[2].test(t)); if (f) map[f[0]]=j; });
   const s=Object.keys(map).length+('name' in map?2:0); if (s>best.score) best={score:s,row:i,map}; }
 best.rows=aoa.length-best.row-1; return best; }
function readRows(aoa,row,m) { const out=[]; const has=k=>m[k]!==undefined&&m[k]!=='';
 for (let i=row+1;i<aoa.length;i++) { const a=aoa[i]||[], n=String(a[m.name]??'').replace(/_x000D_/g,'').trim(); if (!n||/^(grand |sub ?)?total\b|^difference in opening/i.test(n)) continue;
  const g=k=>has(k)?num(a[m[k]]):0, two=(x,y,z)=>has(y)||has(z)?Math.abs(g(y))-Math.abs(g(z)):g(x);
  const o=two('o','oD','oC'), d=g('d'), c=Math.abs(g('c')); const hasB=has('b')||has('bD')||has('bC'); const b=hasB?two('b','bD','bC'):o+d-c; const p=two('p','pD','pC');
  const cls={t1:has('t1')?a[m.t1]:'',t2:has('t2')?a[m.t2]:'',c1:has('c1')?a[m.c1]:'',c2:has('c2')?a[m.c2]:'',g:has('g')?a[m.g]:''};
  if (!o&&!d&&!c&&!b&&!p&&!cls.c1&&!cls.g) { if (!a.some((x,j)=>j!==m.name&&typeof x==='number')) continue; }
  out.push({n,o,d,c,b,p,...cls}); }
 return {rows:out,hasOpen:has('o')||has('oD')||has('oC'),hasMov:has('d')&&has('c'),hasPy:has('p')||has('pD')||has('pC')}; }

/* ---------- declarations ---------- */
const DECL = [
 ['benami','Benami property','No proceedings have been initiated or are pending against the Company for holding any benami property under the Prohibition of Benami Property Transactions Act, 1988.'],
 ['funds','Use of borrowed funds and share premium','The Company has not advanced, loaned or invested funds in any person or entity, and has not received funds from any person or entity, with the understanding that the recipient will lend, invest or give guarantee on behalf of another beneficiary.'],
 ['bankstmt','Borrowings secured on current assets','Quarterly returns or statements of current assets filed by the Company with banks or financial institutions agree with the books of account.'],
 ['wilful','Wilful defaulter','The Company has not been declared a wilful defaulter by any bank, financial institution or other lender.'],
 ['struck','Struck-off companies','The Company has no transactions or balances with companies struck off under the Companies Act.'],
 ['charges','Registration of charges','There are no charges or satisfactions pending registration with the Registrar of Companies beyond the statutory period.'],
 ['layers','Number of layers of companies','The Company has complied with the limit on the number of layers prescribed under section 2(87) of the Companies Act, 2013.'],
 ['income','Undisclosed income','No transaction unrecorded in the books has been surrendered or disclosed as income in tax assessments during the year.'],
 ['crypto','Crypto or virtual currency','The Company has not traded or invested in crypto currency or virtual currency during the year.'],
 ['deeds','Title deeds of immovable property','Title deeds of all immovable properties shown in the financial statements are held in the name of the Company.'],
 ['reval','Revaluation','The Company has not revalued its property, plant and equipment or intangible assets during the year.'],
 ['cont','No contingent liabilities','There are no contingent liabilities or capital commitments at the year end.'],
 ['rp','No related party transactions','The Company had no transactions with related parties during the year.'],
 ['csr','Corporate social responsibility','The provisions of section 135 of the Companies Act, 2013 do not apply to the Company for the year.'],
];
const policies = c => { const k=INDUSTRY[c.industry]||INDUSTRY.Other; return [
 ['Basis of preparation','The financial statements are prepared under the historical cost convention on an accrual basis, in accordance with generally accepted accounting principles in India and the Accounting Standards specified under section 133 of the Companies Act, 2013.'],
 ['Use of estimates','Preparing these statements requires management to make estimates and assumptions that affect reported amounts. Actual results could differ, and differences are recognised in the period in which they are known.'],
 ['Current and non-current classification','Assets and liabilities are classified as current or non-current on the basis of the Company’s normal operating cycle, taken as twelve months, and the criteria in Schedule III to the Companies Act, 2013.'],
 ['Property, plant and equipment, and depreciation','Assets are stated at cost less accumulated depreciation and impairment. Depreciation is provided over the useful lives given in Schedule II to the Companies Act, 2013, pro rata from the date the asset is ready for use.'],
 ...(k.inv.length?[['Inventories','Inventories are valued at the lower of cost and net realisable value. Cost includes purchase cost, conversion cost and other costs of bringing the inventories to their present location and condition.']]:[]),
 ['Revenue recognition',k.pol+' Interest income is recognised on a time proportion basis.'],
 ['Foreign currency transactions','Transactions are recorded at the rate on the transaction date. Monetary items outstanding at year end are restated at the closing rate, and exchange differences are recognised in the Statement of Profit and Loss.'],
 ['Employee benefits','Contributions to defined contribution schemes are charged to the Statement of Profit and Loss as they fall due. Other employee benefits are recognised on an accrual basis.'],
 ['Borrowing costs','Borrowing costs directly attributable to acquiring or constructing a qualifying asset are capitalised. Other borrowing costs are expensed in the period in which they are incurred.'],
 ['Taxes on income','Current tax is measured at the amount expected to be paid to the tax authorities. Deferred tax is recognised on timing differences using enacted tax rates. Deferred tax assets are recognised only when their realisation is reasonably certain.'],
 ['Provisions and contingent liabilities','A provision is recognised when there is a present obligation from a past event, an outflow of resources is probable and a reliable estimate can be made. Contingent liabilities are disclosed and not recognised.'],
 ['Earnings per share','Basic earnings per share is the net profit attributable to equity shareholders divided by the weighted average number of equity shares outstanding during the year.'],
 ['Cash and cash equivalents','Cash and cash equivalents comprise cash on hand, balances with banks and deposits with an original maturity of three months or less.'],
]; };
const AGEP={rows:['MSME','Others','Disputed dues - MSME','Disputed dues - Others'],cols:['Not due','Less than 1 year','1-2 years','2-3 years','More than 3 years']};
const AGER={rows:['Undisputed - considered good','Undisputed - considered doubtful','Disputed - considered good','Disputed - considered doubtful'],cols:['Not due','Less than 6 months','6 months - 1 year','1-2 years','2-3 years','More than 3 years']};

const blank = () => ({v:1,id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
 co:{name:'',cin:'',addr:'',fy:'2026-03-31',industry:'Manufacturing',nature:'',unit:1000,cfs:true,regroup:true,ppeNet:false,sign:[{n:'',r:'Director',d:''},{n:'',r:'Director',d:''}],aud:{firm:'',frn:'',partner:'',mno:'',udin:''},place:''},
 rows:[],hasOpen:false,hasMov:false,pyMode:'none',adj:[],stock:{mode:'opening',lines:[]},cm:{},ppe:{},sc:{auth:'',fv:10,opn:'',iss:'',w:'',wpy:'',dil:'',hold:[]},
 age:{tp:{cy:[],py:[]},tr:{cy:[],py:[]}},rp:[],cont:[],decl:{},pol:{},why:{},cfspy:{}});

/* ---------- compute ---------- */
const sum = (a,f=x=>x) => a.reduce((s,x)=>s+(f(x)||0),0);
function compute(P) {
 const co=P.co, big=1, res={}; // big: differences under one rupee are rounding
 const adj={}; P.adj.forEach(a=>{const v=num(a.amt); if(!v)return; (adj[a.dr]??=[0,0])[0]+=v; (adj[a.cr]??=[0,0])[1]+=v;});
 const rows=P.rows.map(r=>{const a=adj[r.id]||[0,0]; return {...r,aD:a[0],aC:a[1],f:r.b+a[0]-a[1]};});
 const hasPy=P.pyMode!=='none', tbPy=P.pyMode==='tb';
 const present=(h,l,v)=>{ if(co.regroup){ if(h==='TP'&&v>0)return['STLA','Advances to suppliers']; if(h==='TR'&&v<0&&!/Provision/.test(l))return['OCL','Advances from customers']; if(h==='CASH'&&v<0&&/Balances with banks/.test(l))return['STB','Bank overdraft']; } return[h,l]; };
 rows.forEach(r=>{ if(!H[r.h])return; r.py=tbPy?r.p:(H[r.h].t1==='BS'?r.o:r.p); if(!hasPy)r.py=0; [r.h1,r.l1]=present(r.h,r.l,r.f); [r.h2,r.l2]=present(r.h,r.l,r.py); });
 // buckets: B[y][head][line] in natural sign; T = part that comes straight from the TB, X = added by the app
 const mk=()=>Object.fromEntries(HEADS.map(h=>[h.id,{}])), T={cy:mk(),py:mk()}, X={cy:mk(),py:mk()};
 const put=(M,y,h,l,v)=>{M[y][h][l]=(M[y][h][l]||0)+v;};
 rows.forEach(r=>{ if(!H[r.h])return; put(T,'cy',r.h1,r.l1,r.f*H[r.h1].sign); put(T,'py',r.h2,r.l2,r.py*H[r.h2].sign); });
 // inventories
 const st=P.stock, sm=st.mode; let S={lines:[],tbOpen:sum(rows.filter(r=>r.h==='INV'),r=>r.f)};
 if (sm==='opening') { const want=[...new Set([...st.lines.map(x=>x.l),...rows.filter(r=>r.h==='INV').map(r=>r.l)])].filter(Boolean);
   S.lines=want.map(l=>{const x=st.lines.find(z=>z.l===l)||{}; const tb=sum(rows.filter(r=>r.h==='INV'&&r.l===l),r=>r.f); return {l,py0:num(x.py0),op:x.op===''||x.op==null?tb:num(x.op),cl:num(x.cl),auto:x.op===''||x.op==null};});
   // a common opening ledger is replaced once it has been split by category
   const typed=sum(S.lines.filter(x=>!x.auto),x=>x.op); S.lines=S.lines.filter(x=>x.l!=='Opening stock (common)'||(x.auto&&Math.abs(typed)<big));
   T.cy.INV={}; T.py.INV={};
   S.lines.forEach(x=>{ put(X,'cy','INV',x.l,x.cl); if(hasPy)put(X,'py','INV',x.l,x.op); }); }
 S.op=sum(S.lines,x=>x.op); S.cl=sum(S.lines,x=>x.cl);
 const rmL=S.lines.filter(x=>isRM(x.l)), fgL=S.lines.filter(x=>!isRM(x.l));
 const plPy=hasPy&&rows.some(r=>H[r.h]?.t1==='PL'&&r.py);
 if (sm==='opening') { put(X,'cy','COM','__',sum(rmL,x=>x.op-x.cl)); put(X,'cy','CIS','__',sum(fgL,x=>x.op-x.cl)); if(plPy){put(X,'py','COM','__',sum(rmL,x=>x.py0-x.op)); put(X,'py','CIS','__',sum(fgL,x=>x.py0-x.op));} }
 // current maturities
 const cmL='Current maturities of long-term borrowings';
 Object.entries(P.cm).forEach(([l,x])=>['cy','py'].forEach(y=>{const v=num(x[y]); if(v&&(y==='cy'||hasPy)){put(X,y,'LTB',l,-v);put(X,y,'STB',cmL,v);}}));
 const tot=(y,h)=>sum(Object.values(T[y][h]))+sum(Object.values(X[y][h]));
 // deferred tax shown net
 ['cy','py'].forEach(y=>{const n=tot(y,'DTL')-tot(y,'DTA'); if(n>=0&&tot(y,'DTA')){put(X,y,'DTL','Deferred tax',-tot(y,'DTA'));put(X,y,'DTA','Deferred tax',-tot(y,'DTA'));} else if(n<0&&tot(y,'DTL')){const v=tot(y,'DTL');put(X,y,'DTA','Deferred tax',-v);put(X,y,'DTL','Deferred tax',-v);}});
 const pl=y=>{const t=h=>tot(y,h); const inc=t('REV')+t('OI'), exp=t('COM')+t('PST')+t('CIS')+t('EMP')+t('FIN')+t('DEP')+t('OEX'); const pbe=inc-exp, pbx=pbe-t('EXC'), pbt=pbx-t('XOR'), tax=t('CTAX')+t('PTAX')+t('DTAX'); return{inc,exp,pbe,pbx,pbt,tax,pat:pbt-tax};};
 const L={cy:pl('cy'),py:pl('py')}, SUR='Surplus in Statement of Profit and Loss';
 put(X,'cy','RS',SUR,L.cy.pat); if(tbPy)put(X,'py','RS',SUR,L.py.pat);
 const v=(h,y='cy')=>tot(y,h), at=(h,l,y='cy')=>(T[y][h][l]||0)+(X[y][h][l]||0);
 const ppe=y=>v('PPE',y)+v('ACC',y), intg=y=>v('INT',y)+v('ACI',y);
 const bs=y=>{const s=a=>sum(a,h=>v(h,y)); const eq=s(['SC','RS','SW']),sa=v('SA',y),ncl=s(NCL),cl=s(CL),nca=ppe(y)+intg(y)+s(['CWIP','IAUD','NCI','DTA','LTLA','ONCA']),ca=s(['CI','INV','TR','CASH','STLA','OCA']);return{eq,sa,ncl,cl,el:eq+sa+ncl+cl,nca,ca,as:nca+ca};};
 const B={cy:bs('cy'),py:bs('py')};
 const lines=(h)=>{const all=new Set([...linesFor(h,co.industry),...['cy','py'].flatMap(y=>[...Object.keys(T[y][h]),...Object.keys(X[y][h])])]); return [...all].filter(l=>l!=='__'&&(Math.abs(at(h,l))>=.005||Math.abs(at(h,l,'py'))>=.005));};

 // fixed asset schedule
 const sched=(gh,ah,pre)=>{ const cls=[...new Set(rows.filter(r=>r.h===gh||r.h===ah&&r.l!=='Common (all assets)').map(r=>r.l))].sort((a,b)=>{const o=H[gh].lines,i=o.indexOf(a),j=o.indexOf(b);return(i<0?99:i)-(j<0?99:j);});
  const mv=r=>{ if(P.hasMov) return{o:r.f-(r.d+r.aD)+(r.c+r.aC),d:r.d+r.aD,c:r.c+r.aC}; const o=hasPy?(tbPy?r.p:r.o):r.o,x=r.f-o; return{o,d:Math.max(x,0),c:Math.max(-x,0)}; };
  const com=rows.filter(r=>r.h===ah&&r.l==='Common (all assets)').map(mv); const C={ao:-sum(com,x=>x.o),dep:sum(com,x=>x.c),disp:sum(com,x=>x.d)}; let used={ao:0,dep:0,disp:0};
  const out=cls.map(l=>{const g=rows.filter(r=>r.h===gh&&r.l===l).map(mv), a=rows.filter(r=>r.h===ah&&r.l===l).map(mv), m=P.ppe[pre+l]||{}; const M={ao:num(m.ao),dep:num(m.dep),disp:num(m.disp)};
    let z; if(co.ppeNet){const del=M.disp; z={l,go:sum(g,x=>x.o)+M.ao,add:sum(g,x=>x.d),del,ao:M.ao,dep:sum(g,x=>x.c)-del,disp:0};}
    else {for(const k in used)used[k]+=M[k]; z={l,go:sum(g,x=>x.o),add:sum(g,x=>x.d),del:sum(g,x=>x.c),ao:-sum(a,x=>x.o)+M.ao,dep:sum(a,x=>x.c)+M.dep,disp:sum(a,x=>x.d)+M.disp};}
    z.gc=z.go+z.add-z.del; z.ac=z.ao+z.dep-z.disp; z.net=z.gc-z.ac; z.np=z.go-z.ao; return z;});
  const left=co.ppeNet?{ao:0,dep:0,disp:0}:{ao:C.ao-used.ao,dep:C.dep-used.dep,disp:C.disp-used.disp};
  if(Math.abs(left.ao)>=big||Math.abs(left.dep)>=big||Math.abs(left.disp)>=big){const z={l:'Depreciation not yet split by asset',go:0,add:0,del:0,...left,un:1};z.gc=0;z.ac=z.ao+z.dep-z.disp;z.net=-z.ac;z.np=-z.ao;out.push(z);}
  const t={l:'Total'};['go','add','del','gc','ao','dep','disp','ac','net','np'].forEach(k=>t[k]=sum(out,x=>x[k])); return{out,t,common:C,cls}; };
 const FA={ppe:sched('PPE','ACC',''),int:sched('INT','ACI','i:')};

 // cash flow (indirect), built only from balance sheet movements
 const TAX=/income.?tax|advance tax|provision for tax|tds receiv|tcs receiv|mat credit/i, d=h=>v(h)-v(h,'py');
 const part=(h,re,y)=>sum([...new Set([...Object.keys(T[y][h]),...Object.keys(X[y][h])])].filter(l=>re.test(l)),l=>at(h,l,y)), dp=(h,re)=>part(h,re,'cy')-part(h,re,'py');
 let cf=null; if(hasPy){ const c=[]; const A=(id,t,x,k)=>c.push({id,t,v:x,k}); const pt=L.cy, ii=part('OI',/interest|dividend/i,'cy'), gn=part('OI',/(profit|gain) on sale/i,'cy')-part('OEX',/loss on sale/i,'cy');
  A('hA','Cash flow from operating activities',null,'h'); A('pbt','Profit before tax',pt.pbt); A('dep','Depreciation and amortisation',v('DEP')); A('fin','Finance costs',v('FIN')); A('ii','Interest and dividend income',-ii); A('gn','(Profit) / loss on sale of assets',-gn);
  const op=pt.pbt+v('DEP')+v('FIN')-ii-gn; A('op','Operating profit before working capital changes',op,'t');
  const as=(h)=>-(d(h)-dp(h,TAX)), li=h=>d(h)-dp(h,TAX);
  const wc=[['wi','(Increase) / decrease in inventories',-d('INV')],['wr','(Increase) / decrease in trade receivables',-d('TR')],['wl','(Increase) / decrease in loans and advances',as('STLA')+as('LTLA')],['wo','(Increase) / decrease in other assets',as('OCA')+as('ONCA')],['wp','Increase / (decrease) in trade payables',d('TP')],['wc','Increase / (decrease) in other liabilities',li('OCL')+d('OLTL')],['wv','Increase / (decrease) in provisions',li('STP')+li('LTP')]];
  wc.forEach(w=>A(...w)); const ops=op+sum(wc,w=>w[2]); A('ops','Cash generated from operations',ops,'t');
  const tax=-(v('CTAX')+v('PTAX'))-sum(['STLA','LTLA','OCA','ONCA'],h=>dp(h,TAX))+sum(['OCL','STP','LTP'],h=>dp(h,TAX)); A('tax','Income tax paid (net of refunds)',tax);
  const dt=d('DTL')-d('DTA')-v('DTAX'); if(Math.abs(dt)>=big)A('dt','Deferred tax adjusted directly in reserves',dt); const a=ops+tax+(Math.abs(dt)>=big?dt:0); A('A','Net cash from operating activities (A)',a,'t');
  const add=FA.ppe.t.add+FA.int.t.add, nbv=add-v('DEP')-(ppe('cy')+intg('cy')-ppe('py')-intg('py')), over=/over 3 months/i;
  A('hB','Cash flow from investing activities',null,'h'); A('ca','Purchase of property, plant and equipment and intangible assets',-add); A('cp','Sale of property, plant and equipment and intangible assets',nbv+gn); A('cw','(Increase) / decrease in capital work-in-progress',-d('CWIP')-d('IAUD')); A('cn','(Purchase) / sale of investments',-d('NCI')-d('CI')); A('cd','(Increase) / decrease in bank deposits over 3 months',-dp('CASH',over)); A('ci','Interest and dividend received',ii);
  const b=-add+nbv+gn-d('CWIP')-d('IAUD')-d('NCI')-d('CI')-dp('CASH',over)+ii; A('B','Net cash used in investing activities (B)',b,'t');
  const pr=dp('RS',/Securities premium/), or=d('RS')-pr-L.cy.pat, sh=d('SC')+d('SW')+d('SA')+pr, ml=at('STB',cmL)-at('STB',cmL,'py');
  A('hC','Cash flow from financing activities',null,'h'); A('fs','Proceeds from issue of share capital, including premium',sh); A('fl','Proceeds / (repayment) of long-term borrowings (net)',d('LTB')+ml); A('fb','Proceeds / (repayment) of short-term borrowings (net)',d('STB')-ml); A('fi','Finance costs paid',-v('FIN')); if(Math.abs(or)>=big)A('fo','Dividend paid and other movements in reserves',or);
  const f=sh+d('LTB')+d('STB')-v('FIN')+(Math.abs(or)>=big?or:0); A('C','Net cash from financing activities (C)',f,'t');
  const cc=y=>v('CASH',y)-part('CASH',over,y); A('N','Net increase / (decrease) in cash (A + B + C)',a+b+f,'t'); A('co','Cash and cash equivalents at the beginning of the year',cc('py')); A('cc','Cash and cash equivalents at the end of the year',cc('py')+a+b+f,'t');
  cf={rows:c.filter(x=>x.k||Math.abs(x.v)>=.005||P.cfspy[x.id]),diff:cc('py')+a+b+f-cc('cy'),A:a,B:b,C:f,actual:cc('cy')}; }

 // shares and EPS
 const sc=P.sc, fv=num(sc.fv)||10, opn=num(sc.opn), iss=num(sc.iss), shares=opn+iss, w=num(sc.w)||shares, wp=num(sc.wpy)||opn;
 const E={shares,opn,iss,fv,w,wp,b:w?L.cy.pat/w:null,bp:wp&&plPy?L.py.pat/wp:null,d:w?L.cy.pat/(w+num(sc.dil)):null,dp:wp&&plPy?L.py.pat/wp:null};

 // ratios
 const debt=y=>v('LTB',y)+v('STB',y), av=(f)=>hasPy?(f('cy')+f('py'))/2:f('cy'), dv=(a,b)=>Math.abs(b)>=.01?a/b:null;
 const cogs=y=>v('COM',y)+v('PST',y)+v('CIS',y), eq=y=>B[y].eq, ebit=y=>L[y].pbt+v('FIN',y);
 const pur=y=>v('PST',y)+sum(Object.values(T[y].COM)); // purchases before stock adjustment
 const RT=[['cr','Current ratio (times)','Current assets','Current liabilities',y=>dv(B[y].ca,B[y].cl)],['de','Debt-equity ratio (times)','Total debt','Shareholders’ funds',y=>dv(debt(y),eq(y))],['ds','Debt service coverage ratio (times)','Profit after tax + depreciation + finance costs','Finance costs + current maturities of long-term debt',y=>debt(y)?dv(L[y].pat+v('DEP',y)+v('FIN',y),v('FIN',y)+at('STB',cmL,y)):null],['re','Return on equity (%)','Profit after tax','Average shareholders’ funds',y=>dv(100*L[y].pat,y==='cy'?av(eq):eq(y))],['it','Inventory turnover (times)','Cost of goods sold','Average inventory',y=>dv(cogs(y),y==='cy'?av(z=>v('INV',z)):v('INV',y))],['rt','Trade receivables turnover (times)','Revenue from operations','Average trade receivables',y=>dv(v('REV',y),y==='cy'?av(z=>v('TR',z)):v('TR',y))],['pt','Trade payables turnover (times)','Purchases','Average trade payables',y=>dv(pur(y),y==='cy'?av(z=>v('TP',z)):v('TP',y))],['nc','Net capital turnover (times)','Revenue from operations','Working capital',y=>dv(v('REV',y),B[y].ca-B[y].cl)],['np','Net profit ratio (%)','Profit after tax','Revenue from operations',y=>dv(100*L[y].pat,v('REV',y))],['rc','Return on capital employed (%)','Profit before tax and finance costs','Shareholders’ funds + total debt + deferred tax liability',y=>dv(100*ebit(y),eq(y)+debt(y)+v('DTL',y))]]
  .map(([id,n,a,b,f])=>{const c=f('cy'),p=plPy||['cr','de'].includes(id)?(hasPy?f('py'):null):null; return{id,n,a,b,c,p,ch:c!=null&&p?100*(c-p)/Math.abs(p):null};});

 /* checks */
 const K=[], ck=(s,t,go,why='')=>K.push({s,t,go,why}), rs=x=>'₹'+Math.round(Math.abs(x)).toLocaleString('en-IN');
 const un=rows.filter(r=>!H[r.h]&&(Math.abs(r.f)>=.005||Math.abs(r.o)>=.005||Math.abs(r.p)>=.005)), sg=rows.filter(r=>r.how==='suggested');
 const tbd=sum(rows,r=>r.b); if(!rows.length)ck('bad','No trial balance uploaded yet','tb');
 else{ ck(Math.abs(tbd)<5?'ok':'bad',Math.abs(tbd)<5?'Trial balance debit and credit agree'+(Math.abs(tbd)>=.01?' (rounding '+Math.abs(tbd).toFixed(2)+')':''):'Trial balance does not tally: difference '+rs(tbd),'tb');
  if(P.pyMode!=='none'){const o=tbPy?sum(rows,r=>r.p):sum(rows.filter(r=>H[r.h]?.t1==='BS'),r=>r.o); ck(Math.abs(o)<5?'ok':'bad',Math.abs(o)<5?'Previous year balances agree':'Previous year balances do not tally: difference '+rs(o),'tb');}
  ck(un.length?'bad':'ok',un.length?un.length+' ledger'+(un.length>1?'s':'')+' not mapped':'Every ledger with a balance is mapped','map'); if(sg.length)ck('warn',sg.length+' suggested mapping'+(sg.length>1?'s':'')+' to confirm','map');
  const bd=B.cy.as-B.cy.el, bp=B.py.as-B.py.el; ck(Math.abs(bd)<5?'ok':'bad',Math.abs(bd)<5?'Balance sheet tallies':'Balance sheet does not tally: difference '+rs(bd),'out'); if(hasPy)ck(Math.abs(bp)<5?'ok':'bad',Math.abs(bp)<5?'Previous year balance sheet tallies':'Previous year balance sheet does not tally: difference '+rs(bp),'out');
  if(cf)ck(Math.abs(cf.diff)<10?'ok':'bad',Math.abs(cf.diff)<10?'Cash flow agrees with the cash and bank balance':'Cash flow differs from the cash and bank balance by '+rs(cf.diff),'out'); else ck('warn','No previous year balances, so the cash flow and comparatives cannot be prepared','tb','Upload the previous year trial balance, or a TB with opening balances.');
  if(sm==='opening'){ const df=S.op-S.tbOpen; if(S.tbOpen||S.lines.length){ ck(Math.abs(df)<big?'ok':'bad',Math.abs(df)<big?'Opening stock agrees with the trial balance':'Opening stock entered differs from the trial balance by '+rs(df),'sch:stock'); if(!S.cl)ck('bad','Closing stock not entered','sch:stock'); } }
  const act=FA.ppe.t.net+FA.int.t.net-(ppe('cy')+intg('cy')); if(FA.ppe.out.length||FA.int.out.length){ck(Math.abs(act)<big?'ok':'bad',Math.abs(act)<big?'Fixed asset schedule agrees with the ledgers':'Fixed asset schedule differs by '+rs(act),'sch:ppe'); const dd=FA.ppe.t.dep+FA.int.t.dep-v('DEP'); ck(Math.abs(dd)<big?'ok':'warn',Math.abs(dd)<big?'Depreciation agrees with the profit and loss':'Depreciation in the schedule differs from the profit and loss by '+rs(dd),'sch:ppe'); if([...FA.ppe.out,...FA.int.out].some(x=>x.un))ck('warn','Accumulated depreciation is one common ledger: split it by asset','sch:ppe');}
  const esc=at('SC','Equity share capital'); if(esc){const x=shares*fv-esc; ck(shares&&Math.abs(x)<big?'ok':'warn',!shares?'Number of shares not entered, so EPS is blank':Math.abs(x)<big?'Shares × face value agrees with share capital':'Shares × face value differs from share capital by '+rs(x),'sch:shares');}
  [['tp','TP','Trade payables'],['tr','TR','Trade receivables']].forEach(([k,h,t])=>{const s=sum(P.age[k].cy.flat(),num); if(v(h)>=1)ck(Math.abs(s-v(h))<big?'ok':'warn',Math.abs(s-v(h))<big?t+' ageing agrees':t+' ageing: '+rs(v(h)-s)+(s>v(h)?' too much':' still to be aged'),'sch:age');});
  if(v('LTB')>=1&&!Object.values(P.cm).some(x=>num(x.cy)))ck('warn','Loan instalments due within 12 months not entered','sch:loans');
  const lim=Math.max(100000,v('REV')*.01); ['OEX','OI'].forEach(h=>Object.keys(T.cy[h]).filter(l=>/^(other|misc|general)/i.test(l)&&at(h,l)>lim).forEach(l=>ck('warn','“'+l+'” is '+rs(at(h,l))+': items above '+rs(lim)+' need their own line','map')));
  HEADS.filter(h=>h.t1==='BS'&&!['RS','ACC','ACI','DTL','DTA','INV'].includes(h.id)).forEach(h=>Object.keys(T.cy[h.id]).filter(l=>at(h.id,l)<-big&&!/^Less/.test(l)).forEach(l=>ck('warn','“'+l+'” under '+h.name+' has an opposite balance of '+rs(at(h.id,l)),'map')));
  if(L.cy.pbt>0&&Math.abs(v('CTAX')+v('DTAX'))<big)ck('warn','There is a profit but no tax expense','sch:adj','Pass a provision for tax in adjustment entries.');
  const wy=RT.filter(r=>r.ch!=null&&Math.abs(r.ch)>25&&!P.why[r.id]); if(wy.length)ck('warn',wy.length+' ratio'+(wy.length>1?'s':'')+' changed by more than 25%: a reason is required','sch:ratio');
  const nd=DECL.filter(x=>!P.decl[x[0]]?.ok&&!(P[x[0]]&&P[x[0]].some(z=>z.n))).length; if(nd)ck('warn',nd+' disclosure statement'+(nd>1?'s':'')+' not confirmed by management','sch:decl');
  if(!co.name)ck('warn','Company name not entered','co'); }
 return Object.assign(res,{rows,T,X,at,v,tot,lines,L,B,S,FA,cf,E,RT,K,hasPy,plPy,ppe,intg,rmL,fgL,SUR,cmL,tbPy,un,sg});
}
return {HEADS,H,INDUSTRY,linesFor,guess,norm,num,COLS,detect,readRows,compute,blank,DECL,policies,AGEP,AGER,RM,sum};
})();
if (typeof module!=='undefined') module.exports=FS;
