/* Turns computed figures into statement pages. One layout feeds the screen, the Excel file and the PDF. */
const Report = (() => {
const {H,HEADS,linesFor,AGEP,AGER,DECL,policies,num,sum}=FS;
const UNITS={1:'Indian Rupees',100:'Indian Rupees in hundreds',1000:'Indian Rupees in thousands',100000:'Indian Rupees in lakhs',1000000:'Indian Rupees in millions',10000000:'Indian Rupees in crores'};
const D=s=>new Date(s+'T00:00:00'), long=d=>d.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
function build(P,R) {
 const co=P.co, e=D(co.fy), pe=new Date(e.getFullYear()-1,e.getMonth(),e.getDate()); if(e.getMonth()===1&&e.getDate()>=28){pe.setMonth(2,0);} const cy=long(e), py=long(pe), hp=R.hasPy;
 const ys=['cy','py']; let no=2; const N={};
 const M=(v,o={})=>({v,...o}), V=(o)=>ys.map((y,i)=>o(y,i));
 const T=(text,k)=>({k,c:[text]}), row=(t,a,b,k,n)=>({k,c:n===undefined?[t,a,b]:[t,n,a,b]});
 const id=(...a)=>a.join('.');
 const L=(h,l,y,pre='n')=>M(R.at(h,l,y),{id:id(pre,h,l,y),tb:{h,l,y},x:R.X[y][h][l]||0});
 const cols=[' ','As at '+cy,'As at '+py], colp=[' ','Year ended '+cy,'Year ended '+py];
 const note=(h,title)=>{N[h]=++no; return {t:'h',no:String(no),text:title||H[h].name,id:h};};
 const has=h=>R.lines(h).length||Math.abs(R.v(h))>=.005||Math.abs(R.v(h,'py'))>=.005;
 const simple=(h,c)=>{const ls=R.lines(h); return {t:'tb',cols:c,rows:[...ls.map(l=>row(l,...V(y=>L(h,l,y)))),row('Total',...V(y=>M(R.v(h,y),{id:id('t',h,y),sum:ls.map(l=>id('n',h,l,y))})),'t')]};};
 const nb=[]; const add=(...b)=>nb.push(...b);
 // notes 1 and 2
 add({t:'h',no:'1',text:'Company background'},{t:'p',text:co.nature||(co.name||'The Company')+' is a company incorporated in India under the Companies Act.'});
 add({t:'h',no:'2',text:'Significant accounting policies'}); policies(co).forEach(([k,t],i)=>add({t:'p',b:'2.'+(i+1)+' '+k,text:P.pol[k]??t}));
 // share capital
 const sc=P.sc,E=R.E;
 if(has('SC')){ const b=note('SC'); add(b); const s=simple('SC',cols); const auth=num(sc.auth)*E.fv;
  if(auth)s.rows.unshift(T('Authorised','s'),row((num(sc.auth)).toLocaleString('en-IN')+' equity shares of Rs. '+E.fv+' each',M(auth),M(hp?auth:0)),T('Issued, subscribed and fully paid up','s')); add(s);
  if(E.shares){ add({t:'p',b:'Reconciliation of equity shares'}); add({t:'tb',cols:['','Number of shares','Amount'],rows:[row('At the beginning of the year',M(E.opn,{f:'n',id:'sh1'}),M(E.opn*E.fv,{id:'sa1'})),row('Issued during the year',M(E.iss,{f:'n',id:'sh2'}),M(E.iss*E.fv,{id:'sa2'})),row('At the end of the year',M(E.shares,{f:'n',sum:['sh1','sh2']}),M(E.shares*E.fv,{sum:['sa1','sa2']}),'t')]});
   add({t:'p',b:'Rights attached to equity shares',text:P.pol.__rights??'Each holder of equity shares is entitled to one vote per share. On liquidation, equity shareholders receive the remaining assets after preferential amounts, in proportion to their holding.'}); }
  const hd=sc.hold.filter(x=>x.n), pc=(a,b)=>b?100*num(a)/b:0; if(hd.length){ const tb=(t,list)=>list.length&&add({t:'p',b:t},{t:'tb',cols:['Name','Shares, '+cy,'% held','Shares, '+py,'% held'],rows:list.map(x=>({c:[x.n,M(num(x.cy),{f:'n'}),M(pc(x.cy,E.shares),{f:'p'}),M(num(x.py),{f:'n'}),M(pc(x.py,E.opn),{f:'p'})]}))}); tb('Shareholders holding more than 5%',hd.filter(x=>pc(x.cy,E.shares)>5||pc(x.py,E.opn)>5)); tb('Shares held by promoters',hd.filter(x=>x.pro)); } }
 // reserves
 if(has('RS')){ add(note('RS')); const rows=[],tt={cy:[],py:[]}; const mv=l=>{const a=R.at('RS',l),b=R.at('RS',l,'py'),pf=l===R.SUR?R.L.cy.pat:0, i=id('r',l); const other=a-pf-b;
   const ppat=l===R.SUR&&(R.plPy)?R.L.py.pat:0;
   rows.push(T(l,'s')); rows.push(row('Opening balance',M(hp?b:a-pf,hp?{id:i+'.o',ref:i+'.t.py'}:{id:i+'.o'}),M(hp?b-ppat:0,{id:i+'.po'}))); const ids=[i+'.o'],pi=[i+'.po'];
   if(l===R.SUR){rows.push(row('Add: Profit / (loss) for the year',M(pf,{id:i+'.p',ref:'pl.pat.cy'}),M(ppat,ppat?{id:i+'.pp',ref:'pl.pat.py'}:{id:i+'.pp'})));ids.push(i+'.p');pi.push(i+'.pp');}
   if(hp&&Math.abs(other)>=.005){rows.push(row(other>0?'Add: Additions during the year':'Less: Used or transferred during the year',M(other,{id:i+'.x'}),''));ids.push(i+'.x');}
   rows.push(row('Closing balance',M(a,{id:i+'.t.cy',sum:ids}),M(b,{id:i+'.t.py',sum:pi}),'u')); tt.cy.push(i+'.t.cy');tt.py.push(i+'.t.py');};
  R.lines('RS').forEach(mv); rows.push(row('Total',...V(y=>M(R.v('RS',y),{id:id('t','RS',y),sum:tt[y]})),'t')); add({t:'tb',cols,rows}); }
 const age=(k,G,h)=>ys.forEach(y=>{ if(y==='py'&&!hp||Math.abs(R.v(h,y))<.005)return; const g=P.age[k][y]; const data=G.rows.map((r,i)=>G.cols.map((_,j)=>num(g[i]?.[j]))); const s=sum(data.flat()); const left=R.v(h,y)-s; if(!s&&y==='py')return;
   const rows=G.rows.map((r,i)=>({c:[r,...data[i].map(x=>M(x)),M(sum(data[i]))]})); if(Math.abs(left)>=1)rows.push({c:['Not yet aged (enter in Schedules)',...G.cols.map(()=>''),M(left)]}); rows.push({k:'t',c:['Total',...G.cols.map((_,j)=>M(sum(data,x=>x[j]))),M(s+(Math.abs(left)>=1?left:0))]}); add({t:'p',b:'Ageing from due date, as at '+(y==='cy'?cy:py)},{t:'tb',wide:1,cols:['',...G.cols,'Total'],rows}); });
 ['SW','SA','LTB','DTL','OLTL','LTP','STB','TP','OCL','STP'].forEach(h=>{ if(!has(h))return; add(note(h),simple(h,cols)); if(h==='TP')age('tp',AGEP,'TP'); if((h==='LTB'||h==='STB')&&P.pol['__'+h])add({t:'p',b:'Terms and security',text:P.pol['__'+h]}); });
 const fa=(F,h,t)=>{ if(!F.out.length)return; add(note(h,t)); const ks=['go','add','del','gc','ao','dep','disp','ac','net','np']; const ids=F.out.map((x,i)=>id('fa',h,i));
  add({t:'tb',wide:1,cols:['Asset','Gross: opening','Additions','Disposals','Gross: closing','Depreciation: opening','For the year','On disposals','Depreciation: closing','Net: '+cy,'Net: '+py],rows:[...F.out.map((x,i)=>({c:[x.l,...ks.map(k=>M(x[k],{id:ids[i]+k,...(k==='gc'?{sum:[ids[i]+'go',ids[i]+'add','-'+ids[i]+'del']}:k==='ac'?{sum:[ids[i]+'ao',ids[i]+'dep','-'+ids[i]+'disp']}:k==='net'?{sum:[ids[i]+'gc','-'+ids[i]+'ac']}:k==='np'?{sum:[ids[i]+'go','-'+ids[i]+'ao']}:{})}))]})),{k:'t',c:['Total',...ks.map(k=>M(F.t[k],{id:id('fa',h,'t',k),sum:ids.map(z=>z+k)}))]}]}); };
 fa(R.FA.ppe,'PPE'); fa(R.FA.int,'INT');
 ['CWIP','IAUD','NCI','DTA','LTLA','ONCA','CI','INV','TR','CASH','STLA','OCA'].forEach(h=>{ if(!has(h))return; add(note(h),simple(h,cols)); if(h==='TR')age('tr',AGER,'TR'); });
 // profit and loss notes
 const plh=(h)=>{ if(!has(h))return; add(note(h));
  if(P.stock.mode==='opening'&&(h==='COM'||h==='CIS')){ const rows=[],S={cy:[],py:[]}; const g=(h==='COM'?R.rmL:R.fgL).filter(x=>x.op||x.cl||x.py0), nz=R.plPy;
   const st=(t,k,kp,sg)=>{ if(!g.length)return; rows.push(T(t,'s')); g.forEach(x=>{const i=id('st',h,k,x.l); rows.push(row(x.l,M(x[k],{id:i+'cy'}),M(nz?x[kp]:0,{id:i+'py'}))); ys.forEach(y=>S[y].push(sg+i+y));}); };
   st('Opening stock','op','py0',''); const ls=R.lines(h); if(ls.length){ if(h==='COM')rows.push(T('Add: Purchases and direct costs','s')); ls.forEach(l=>{rows.push(row(l,...V(y=>L(h,l,y))));ys.forEach(y=>S[y].push(id('n',h,l,y)));}); } st('Less: Closing stock','cl','op','-');
   rows.push(row(h==='COM'?'Cost of materials consumed':'(Increase) / decrease in inventories',...V(y=>M(R.v(h,y),{id:id('t',h,y),sum:S[y]})),'t')); add({t:'tb',cols:colp,rows}); }
  else add(simple(h,colp)); };
 ['REV','OI','COM','PST','CIS','EMP','FIN','DEP','OEX','EXC','XOR'].forEach(plh);
 // face: balance sheet
 const face=(h,t,y)=>null, rf=(h,t)=>row(t||H[h].name,...V(y=>M(R.v(h,y),{id:id('b',h,y),ref:id('t',h,y)})),'',N[h]||'');
 const bs=[]; const grp=(title,hs,tid,label,custom)=>{ const ids={cy:[],py:[]}; const rs=[]; hs.forEach(h=>{ if(custom?.[h]){custom[h](rs,ids);return;} if(!has(h))return; rs.push(rf(h)); ys.forEach(y=>ids[y].push(id('b',h,y))); }); if(rs.length)bs.push(T(title,'s'),...rs); const tv=y=>sum(rs,r=>r.sk?0:(r.c[y==='cy'?2:3].v||0)); bs.push(...(rs.length?[row('',...V(y=>M(tv(y),{id:id('b',tid,y),sum:ids[y]})),'u','')]:[])); return rs.length?tid:null; };
 const G=[]; const g=(...a)=>{const x=grp(...a); if(x)G.push(x);};
 bs.push(T('EQUITY AND LIABILITIES','h')); g('Shareholders’ funds',['SC','RS','SW'],'g1'); if(has('SA'))g('Share application money',['SA'],'g2'); g('Non-current liabilities',['LTB','DTL','OLTL','LTP'],'g3');
 const tp={TP:(rs,ids)=>{ if(!has('TP'))return; const ms=l=>/^Dues to micro/.test(l), ls=R.lines('TP'); rs.push({...row('Trade payables','','','',N.TP),sk:1}); [['(A) Micro enterprises and small enterprises',ls.filter(ms),'a'],['(B) Other creditors',ls.filter(l=>!ms(l)),'b']].forEach(([t,s,k])=>{rs.push(row('   '+t,...V(y=>M(sum(s,l=>R.at('TP',l,y)),{id:id('b','TP',k,y),sum:s.map(l=>id('n','TP',l,y))})),'',''));ys.forEach(y=>ids[y].push(id('b','TP',k,y)));}); }};
 g('Current liabilities',['STB','TP','OCL','STP'],'g4','',tp); const elG=[...G]; bs.push(row('TOTAL',...V(y=>M(R.B[y].el,{id:'b.el.'+y,sum:elG.map(x=>id('b',x,y))})),'t','')); G.length=0;
 const fx={PPE:(rs,ids)=>{[['PPE',R.ppe,R.FA.ppe],['INT',R.intg,R.FA.int]].forEach(([h,f,F])=>{ if(!F.out.length)return; rs.push(row(H[h].name,...V(y=>M(f(y),{id:id('b',h,y),ref:id('fa',h,'t',y==='cy'?'net':'np')})),'',N[h])); ys.forEach(y=>ids[y].push(id('b',h,y))); });}};
 bs.push(T('ASSETS','h')); g('Non-current assets',['PPE','CWIP','IAUD','NCI','DTA','LTLA','ONCA'],'g5','',fx); g('Current assets',['CI','INV','TR','CASH','STLA','OCA'],'g6'); bs.push(row('TOTAL',...V(y=>M(R.B[y].as,{id:'b.as.'+y,sum:G.map(x=>id('b',x,y))})),'t',''));
 const fc=c=>[c[0],'Note',c[1],c[2]];
 // face: profit and loss
 const pr=[], pf=(h)=>{ if(!has(h)&&h!=='REV')return []; pr.push(rf(h)); return [h]; }, pt=(t,k,ids,key,kk='t')=>pr.push(row(t,...V(y=>M(R.L[y][key],{id:id('pl',k,y),sum:ids(y)})),kk,''));
 const i1=['REV','OI'].flatMap(pf); pt('Total income','inc',y=>i1.map(h=>id('b',h,y)),'inc'); pr.push(T('Expenses','s')); const i2=['COM','PST','CIS','EMP','FIN','DEP','OEX'].flatMap(pf); pt('Total expenses','exp',y=>i2.map(h=>id('b',h,y)),'exp');
 const ex=has('EXC')||has('XOR'); if(ex){ pt('Profit before exceptional and extraordinary items and tax','pbe',y=>['pl.inc.'+y,'-pl.exp.'+y],'pbe'); const i3=['EXC','XOR'].flatMap(pf); pt('Profit / (loss) before tax','pbt',y=>['pl.pbe.'+y,...i3.map(h=>'-'+id('b',h,y))],'pbt'); } else pt('Profit / (loss) before tax','pbt',y=>['pl.inc.'+y,'-pl.exp.'+y],'pbt');
 pr.push(T('Tax expense','s')); const tx=['CTAX','PTAX','DTAX']; tx.forEach(h=>{const ls=R.lines(h); if(h==='PTAX'&&!has(h))return; pr.push(row(H[h].name,...V(y=>M(R.v(h,y),{id:id('b',h,y),tbh:{h,y}})),'',''));}); pt('Profit / (loss) for the year','pat',y=>['pl.pbt.'+y,...tx.filter(h=>h!=='PTAX'||has(h)).map(h=>'-'+id('b',h,y))],'pat');
 // EPS
 add({t:'h',no:String(++no),text:'Earnings per share'}); const en=no; const X=(v,f='x')=>v==null?'-':M(v,{f}); add({t:'tb',cols:colp,rows:[row('Profit attributable to equity shareholders (Rs.)',M(R.L.cy.pat,{f:'n'}),M(R.L.py.pat,{f:'n'})),row('Weighted average number of equity shares',M(E.w,{f:'n'}),M(E.wp,{f:'n'})),row('Nominal value per share (Rs.)',M(E.fv,{f:'n'}),M(E.fv,{f:'n'})),row('Basic earnings per share (Rs.)',X(E.b),X(E.bp),'t'),row('Diluted earnings per share (Rs.)',X(E.d),X(E.dp))]});
 pr.push(T('Earnings per equity share (Rs.)','s'),row('Basic',X(E.b),X(E.bp),'',en),row('Diluted',X(E.d),X(E.dp),'',en));
 // other notes
 const TC=' (to be confirmed by management)', dn=k=>{const d=DECL.find(x=>x[0]===k),z=P.decl[k];add({t:'p',text:(z?.txt||d[2])+(z?.ok?'':TC)});};
 const nn=t=>add({t:'h',no:String(++no),text:t});
 nn('Contingent liabilities and commitments'); const ct=P.cont.filter(x=>x.n); if(ct.length)add({t:'tb',cols,rows:ct.map(x=>row(x.n,M(num(x.cy)),M(num(x.py))))}); else dn('cont');
 nn('Related party disclosures (AS 18)'); const rp=P.rp.filter(x=>x.n); if(rp.length)add({t:'tb',wide:1,cols:['Related party','Relationship','Transaction or balance','Year ended '+cy,'Year ended '+py],rows:rp.map(x=>({c:[x.n,x.r||'',x.t||'',M(num(x.cy)),M(num(x.py))]}))}); else dn('rp');
 nn('Dues to micro and small enterprises (MSMED Act, 2006)'); const ms=y=>sum(R.lines('TP').filter(l=>/^Dues to micro/.test(l)),l=>R.at('TP',l,y)); add({t:'tb',cols,rows:[row('Principal amount remaining unpaid',M(ms('cy')),M(ms('py'))),row('Interest due and remaining unpaid',M(num(P.pol.__msi)),M(0))]});
 nn('Financial ratios'); add({t:'tb',wide:1,cols:['Ratio','Numerator','Denominator',String(e.getFullYear()),String(pe.getFullYear()),'Change %','Reason for change above 25%'],rows:R.RT.map(r=>({c:[r.n,r.a,r.b,r.c==null?'NA':M(r.c,{f:'x'}),r.p==null?'NA':M(r.p,{f:'x'}),r.ch==null?'NA':M(r.ch,{f:'x'}),P.why[r.id]||(r.ch!=null&&Math.abs(r.ch)>25?'Reason to be entered':'')]}))}); add({t:'p',text:'Previous year ratios use closing balances where average balances are not available.'});
 nn('Additional regulatory information'); DECL.filter(x=>x[0]!=='cont'&&x[0]!=='rp').forEach(([k,t,d])=>add({t:'p',b:t+(P.decl[k]?.ok?'':' (to be confirmed by management)'),text:P.decl[k]?.txt||d}));
 nn('Previous year figures'); add({t:'p',text:'Previous year figures have been regrouped or reclassified where necessary to agree with the current year presentation.'});
 // cash flow
 const cf=[]; if(R.cf){ const S={op:['pbt','dep','fin','ii','gn'],ops:['op','wi','wr','wl','wo','wp','wc','wv'],A:['ops','tax','dt'],B:['ca','cp','cw','cn','cd','ci'],C:['fs','fl','fb','fi','fo'],N:['A','B','C'],cc:['N','co']}; const have=new Set(R.cf.rows.map(r=>r.id)); const pin=R.cf.rows.some(r=>P.cfspy[r.id]);
  const pv={}; R.cf.rows.forEach(r=>{pv[r.id]=S[r.id]?sum(S[r.id].filter(z=>have.has(z)),z=>pv[z]||0):num(P.cfspy[r.id]);});
  const rfx={pbt:'pl.pbt.cy',dep:'b.DEP.cy',fin:'b.FIN.cy'}; R.cf.rows.forEach(r=>cf.push(r.k==='h'?T(r.t,'s'):row(r.t,M(r.v,{id:'cf.'+r.id,...(S[r.id]?{sum:S[r.id].filter(z=>have.has(z)).map(z=>'cf.'+z)}:rfx[r.id]&&has({dep:'DEP',fin:'FIN',pbt:'REV'}[r.id])?{ref:rfx[r.id]}:{})}),pin?M(pv[r.id],S[r.id]?{id:'cp.'+r.id,sum:S[r.id].filter(z=>have.has(z)).map(z=>'cp.'+z)}:{id:'cp.'+r.id}):'',r.k==='t'?'t':''))); }
 const sign={t:'sign',l:co.aud.firm?['As per our report of even date','For '+co.aud.firm,'Chartered Accountants',co.aud.frn&&'Firm Registration No. '+co.aud.frn,'','',co.aud.partner,'Partner',co.aud.mno&&'Membership No. '+co.aud.mno,co.aud.udin&&'UDIN: '+co.aud.udin].filter(x=>x!==''||1).filter(x=>x!==undefined&&x!==false):[],s:co.sign.filter(s=>s.n||s.r),h:'For and on behalf of the Board of Directors of '+(co.name||'the Company'),place:co.place};
 const see={t:'p',text:'The accompanying notes are an integral part of these financial statements.'}, un='All amounts in '+UNITS[co.unit]+', unless otherwise stated';
 const S=[{id:'bs',tab:'Balance Sheet',title:'Balance Sheet as at '+cy,blocks:[{t:'tb',face:1,cols:fc(cols),rows:bs},see,sign]},{id:'pl',tab:'Profit and Loss',title:'Statement of Profit and Loss for the year ended '+cy,blocks:[{t:'tb',face:1,cols:fc(colp),rows:pr},see,sign]}];
 if(co.cfs)S.push({id:'cf',tab:'Cash Flow',title:'Cash Flow Statement for the year ended '+cy,blocks:R.cf?[{t:'tb',cols:colp,rows:cf},{t:'p',text:'Prepared under the indirect method set out in AS 3, Cash Flow Statements.'},sign]:[{t:'p',text:'Previous year balances are needed to prepare the cash flow. Upload the previous year trial balance, or a trial balance with opening balances.'}]});
 S.push({id:'notes',tab:'Notes',title:'Notes to the financial statements for the year ended '+cy,blocks:[...nb,sign]});
 return {S,unit:co.unit,un,name:co.name||'Company name',cin:co.cin,addr:co.addr,N};
}
const fmt=(m,unit)=>{ if(m===''||m==null)return ''; if(typeof m!=='object')return String(m); let v=m.v; if(m.f==='n')return Math.abs(v)<.5?'-':wrap(v,0); if(m.f==='p')return v.toFixed(2)+'%'; if(m.f==='x')return wrap(v,2); v/=unit; return Math.abs(v)<.005?'-':wrap(v,unit===1?0:2); };
const wrap=(v,d)=>{const s=Math.abs(v).toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d}); return v<0?'('+s+')':s;};

/* Excel for sharing: statement figures only. No formulas, no trial balance, mapping or checks. */
function excel(P,R,rep,XL) {
 const wb=XL.utils.book_new(), u=rep.unit; const F={name:'Arial',sz:10}, thin={style:'thin',color:{rgb:'8AA39F'}}, G='00463C';
 const nf=f=>f==='n'?'#,##0;(#,##0);"-"':f==='p'?'0.00"%"':f==='x'?'#,##0.00;(#,##0.00);"-"':u===1?'#,##0;(#,##0);"-"':'#,##0.00;(#,##0.00);"-"';
 const A=XL.utils.encode_cell, sheets=[];
 const mk=n=>{const w={ws:{},n,r:0,mc:0,wd:[]};sheets.push(w);return w;}, put=(w,c,x,s={},r=w.r)=>{ if(x===''||x==null)x=''; w.mc=Math.max(w.mc,c); const o=typeof x==='object'?null:x; const cell={t:typeof o==='number'?'n':'s',v:o??'',s:{font:{...F,...(({b,i,...f}={})=>({...f,...(b?{bold:true}:{}),...(i?{italic:true}:{})}))(s.font)},alignment:{vertical:'top',wrapText:!s.nw,...s.al},...(s.fill?{fill:{patternType:'solid',fgColor:{rgb:s.fill}}}:{}),...(s.border?{border:s.border}:{})}}; if(s.z)cell.z=s.z; w.ws[A({r,c})]=cell; return cell; };
 const head=(w,span)=>{ [[rep.name,{b:true,sz:14}],[rep.cin?'CIN: '+rep.cin:'',{}],[w.title,{b:true,sz:11}],['('+rep.un+')',{i:true,sz:9}]].forEach(([t,f])=>{ if(t){put(w,0,t,{font:f,nw:1});w.r++;} }); w.r++; };
 rep.S.forEach(S=>{ const w=mk(S.tab); w.title=S.title; head(w); const off=S.id==='notes'?1:0; w.wd=S.id==='notes'?[5,46,17,17,15,15,15,15,15,15,15,15]:S.blocks[0].face?[58,8,20,20]:[62,20,20];
  S.blocks.forEach(b=>{ if(b.t==='h'){w.r++;put(w,0,b.no,{font:{b:true,color:{rgb:G}}});put(w,1,b.text,{font:{b:true,sz:11,color:{rgb:G}},nw:1});w.r++;}
   else if(b.t==='p'){ [b.b&&[b.b,{b:true}],b.text&&[b.text,{}]].filter(Boolean).forEach(([t,f])=>{ put(w,off,t,{font:f}); const wide=off?5:S.blocks[0].face?3:2; (w.ws['!merges']??=[]).push({s:{r:w.r,c:off},e:{r:w.r,c:wide}}); const ch=off?105:S.blocks[0].face?105:95; (w.ws['!rows']??=[])[w.r]={hpt:Math.max(15,14*Math.ceil(t.length/ch))}; w.r++; }); }
   else if(b.t==='tb'){ b.cols.forEach((c,j)=>put(w,off+j,c.trim(),{font:{b:true,color:{rgb:'FFFFFF'}},fill:G,al:{horizontal:j?'center':'left',vertical:'center'}})); w.r++;
     b.rows.forEach(r=>{ const top=r.k==='t'||r.k==='u',bold=r.k==='t'||r.k==='h'||r.k==='s'; b.cols.forEach((_,j)=>{ const m=r.c[j], n=typeof m==='object'&&m; const c=put(w,off+j,n?0:(m??''),{font:{b:bold},al:{horizontal:n||j&&(m==='NA'||m==='-'||b.cols[j]==='Note')?'right':'left'},z:n?nf(n.f):undefined,border:top&&(n||j===0)?{top:thin,...(r.k==='t'?{bottom:thin}:{})}:undefined}); if(n){ c.t='n'; c.v=n.f==='n'?Math.round(n.v):Math.round((n.f?n.v:n.v/u)*(u===1&&!n.f?1:100))/(u===1&&!n.f?1:100); } }); w.r++; }); w.r++; }
   else if(b.t==='sign'){ w.r++; const y0=w.r, rc=S.id==='notes'?3:S.blocks[0].face?1:1; b.l.forEach((t,i)=>put(w,off,t||'',{font:{b:i===1},nw:1},y0+i)); put(w,rc,b.h,{font:{b:true},nw:1},y0); b.s.forEach((s,i)=>{const y=y0+4+i*5; put(w,rc,s.n||'',{font:{b:true},nw:1},y);put(w,rc,s.r||'',{nw:1},y+1);put(w,rc,s.d?'DIN: '+s.d:'',{nw:1},y+2);}); w.r=y0+4+b.s.length*5+1; if(b.place)put(w,off,'Place: '+b.place,{nw:1}); w.r+=1; put(w,off,'Date:',{nw:1}); w.r++; }
  }); });
 sheets.forEach(w=>{ w.ws['!ref']='A1:'+A({r:Math.max(w.r,1),c:w.mc}); w.ws['!cols']=w.wd.map(x=>({wch:x})); w.ws['!margins']={left:.5,right:.4,top:.6,bottom:.6,header:.3,footer:.3}; XL.utils.book_append_sheet(wb,w.ws,w.n); });
 // fit every sheet to the width of an A4 page (the library has no setting for this, so the sheet XML is completed here)
 const z=XL.CFB.read(new Uint8Array(XL.write(wb,{bookType:'xlsx',type:'array'})),{type:'array'}), td=new TextDecoder(), te=new TextEncoder();
 sheets.forEach((w,i)=>{ const f=XL.CFB.find(z,'/xl/worksheets/sheet'+(i+1)+'.xml'); let x=td.decode(new Uint8Array(f.content)).replace(/<sheetPr[^>]*\/>|<sheetPr[\s\S]*?<\/sheetPr>/,'').replace(/(<worksheet[^>]*>)/,'$1<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>').replace(/(<pageMargins[^>]*\/>)/,'$1<pageSetup paperSize="9" orientation="'+(w.n==='Notes'?'landscape':'portrait')+'" fitToWidth="1" fitToHeight="0"/>'); f.content=te.encode(x); f.size=f.content.length; });
 return new Uint8Array(XL.CFB.write(z,{fileType:'zip',type:'array',compression:true}));
}

function pdf(rep,J) { const d=new J({unit:'mm',format:'a4'}), W=210, m=14, cl=s=>String(s??'').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/₹/g,'Rs. ').replace(/[–—]/g,'-'); let y;
 const room=h=>{ if(y+h>280){d.addPage();y=18;} };
 rep.S.forEach((S,i)=>{ if(i)d.addPage(); y=18; d.setTextColor(20); d.setFont('helvetica','bold').setFontSize(14).text(cl(rep.name),m,y); y+=5; d.setFont('helvetica','normal').setFontSize(8.5); if(rep.cin){d.text('CIN: '+cl(rep.cin),m,y);y+=4.5;} d.setFont('helvetica','bold').setFontSize(10.5).text(cl(S.title),m,y+1); y+=6; d.setFont('helvetica','italic').setFontSize(8).text('('+rep.un+')',m,y); y+=4;
  S.blocks.forEach(b=>{ if(b.t==='h'){room(24);y+=4;d.setFont('helvetica','bold').setFontSize(10).setTextColor(0,70,60).text(b.no+'   '+cl(b.text),m,y);d.setTextColor(20);y+=3;}
   else if(b.t==='p'){ [b.b&&['bold',b.b],b.text&&['normal',b.text]].filter(Boolean).forEach(([f,t])=>{d.setFont('helvetica',f).setFontSize(8.5);const ls=d.splitTextToSize(cl(t),W-2*m);room(f==='bold'?ls.length*4+10:Math.min(ls.length,6)*4);y+=1.5;ls.forEach(l=>{room(4);d.text(l,m,y+2);y+=4;});}); }
   else if(b.t==='tb'){ room(20); const nc=b.cols.length, tx=b.cols.map((_,j)=>j===0||b.rows.some(r=>typeof r.c[j]==='string'&&r.c[j].length>4));
     d.autoTable({startY:y+1,margin:{left:m,right:m,top:16,bottom:16},theme:'plain',head:[b.cols.map(cl)],body:b.rows.map(r=>b.cols.map((_,j)=>cl(fmt(r.c[j],rep.unit)))),styles:{font:'helvetica',fontSize:nc>8?6:nc>5?7:8.5,cellPadding:{top:.9,bottom:.9,left:1,right:1},textColor:20,overflow:'linebreak'},headStyles:{fillColor:[0,70,60],textColor:255,fontStyle:'bold'},columnStyles:Object.fromEntries(b.cols.map((c,j)=>[j,{halign:tx[j]?'left':'right',...(b.face?{cellWidth:[96,14,36,36][j]}:nc===3?{cellWidth:[102,40,40][j]}:{})}])),didParseCell:c=>{ if(c.section==='head'&&!tx[c.column.index])c.cell.styles.halign='right'; const k=b.rows[c.row.index]?.k; if(c.section==='body'&&/^[ths]$/.test(k||''))c.cell.styles.fontStyle='bold'; },didDrawCell:c=>{ const k=b.rows[c.row.index]?.k; if(c.section==='body'&&(k==='t'||k==='u')&&typeof b.rows[c.row.index].c[c.column.index]==='object'){d.setDrawColor(120).setLineWidth(.15).line(c.cell.x,c.cell.y,c.cell.x+c.cell.width,c.cell.y); if(k==='t')d.line(c.cell.x,c.cell.y+c.cell.height,c.cell.x+c.cell.width,c.cell.y+c.cell.height);} }}); y=d.lastAutoTable.finalY+2; }
   else if(b.t==='sign'){ const h=20+Math.max(b.l.length*4,b.s.length*17); room(h); y+=6; d.setFontSize(8.5); b.l.forEach((t,j)=>d.setFont('helvetica',j===1?'bold':'normal').text(cl(t||' '),m,y+j*4)); d.setFont('helvetica','bold').text(d.splitTextToSize(cl(b.h),80),115,y); b.s.forEach((s,j)=>{const z=y+20+j*17;d.setFont('helvetica','bold').text(cl(s.n||' '),115,z);d.setFont('helvetica','normal').text(cl(s.r+(s.d?'   DIN: '+s.d:'')),115,z+4);}); y+=Math.max(b.l.length*4,12+b.s.length*17)+2; d.text('Place: '+cl(b.place||''),m,y);d.text('Date:',m,y+4);y+=8; }
  }); });
 const n=d.getNumberOfPages(); for(let i=1;i<=n;i++){d.setPage(i);d.setFont('helvetica','normal').setFontSize(7.5).setTextColor(110).text('Page '+i+' of '+n,W-m,291,{align:'right'});} return d.output('blob'); }
return {build,fmt,excel,pdf,UNITS,long};
})();
if (typeof module!=='undefined') module.exports=Report;
