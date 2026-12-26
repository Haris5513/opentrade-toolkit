(function(root, factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.TradeSuite=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const currencies=["INR","USD","EUR","AED","GBP","OMR"];
const terms=["EXW","FCA","FOB","CFR","CIF","CPT","CIP","DAP","DPU","DDP"];
const units=["kg","pcs","MT","cartons","bags","sets","m","L"];
const fees=["inland","freight","handling","insurance","bank","testing","other"];
const stages=["Draft","Sent","Negotiating","Accepted","Declined","Expired"];
const id=()=>globalThis.crypto?.randomUUID?.()||"id-"+Date.now()+"-"+Math.random().toString(36).slice(2);
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};
const txt=(v,max=500)=>String(v??"").slice(0,max);
function num(v,label="Value",min=0,max=1e12){if(v===null||v===undefined||String(v).trim()==="")throw Error(label+" is required.");let n=Number(v);if(!Number.isFinite(n)||n<min||n>max)throw Error(label+" must be between "+min+" and "+max+".");return n;}
function val(v,allowed,def){return allowed.includes(v)?v:def;}
function freshLine(){return {id:id(),product:"",productId:"",supplierId:"",hs:"",spec:"",packing:"",quantity:100,unit:"kg",purchase:0,pack:0,packages:"",netKg:"",grossKg:""};}
function freshQuote(settings={}){return {id:id(),number:"",date:localDate(),buyerId:"",buyer:"",buyerAddress:"",buyerEmail:"",buyerPhone:"",base:val(settings.base,currencies,"INR"),currency:"USD",rate:"",fxBuffer:0,term:"FCA",place:"",originCountry:"",originPort:"",destinationCountry:"",destinationPort:"",mode:"Sea",method:"margin",target:15,commission:0,bankPct:0,contingency:3,valid:7,payment:"",leadTime:"",notes:"",demo:"No",status:"Draft",lines:[freshLine()],...Object.fromEntries(fees.map(k=>[k,0]))};}
function calc(q){
 if(!currencies.includes(q.base)||!currencies.includes(q.currency))throw Error("Unsupported currency.");
 if(!Array.isArray(q.lines)||q.lines.length<1||q.lines.length>200)throw Error("Add 1–200 product lines.");
 const rate=q.base===q.currency?1:num(q.rate,"Exchange rate",0.000001,1e6);
 const fx=q.base===q.currency?0:num(q.fxBuffer,"FX buffer",0,50)/100;
 const effectiveRate=rate*(1-fx);
 const lines=q.lines.map((l,i)=>{const quantity=num(l.quantity,"Line "+(i+1)+" quantity",.001,1e9);const productCost=quantity*num(l.purchase,"Purchase price");const packCost=quantity*num(l.pack,"Packaging price");return {...l,quantity,productCost,packCost,direct:productCost+packCost};});
 const direct=lines.reduce((s,l)=>s+l.direct,0),fixed=fees.reduce((s,k)=>s+num(q[k],k),0);
 if(direct+fixed<=0)throw Error("Enter a positive cost.");
 const contingency=(direct+fixed)*num(q.contingency,"Contingency",0,100)/100;
 const totalCost=direct+fixed+contingency,variable=(num(q.commission,"Commission",0,99)+num(q.bankPct,"Bank rate",0,99))/100;
 if(variable>=1)throw Error("Revenue fees must total less than 100%.");
 if(!["margin","markup"].includes(q.method))throw Error("Invalid pricing method.");
 const t=num(q.target,"Target",0,q.method==="margin"?99.99:10000)/100;
 const denominator=q.method==="margin"?1-variable-t:1-variable;
 if(denominator<=0)throw Error("Target and revenue fees leave no viable selling price.");
 const desired=(q.method==="margin"?totalCost:totalCost*(1+t))/denominator;
 const factor=q.currency==="OMR"?1000:100;
 const rows=lines.map(l=>{const share=direct>0?l.direct/direct:1/lines.length;
 const allocatedCost=l.direct+(fixed+contingency)*share;
 const unitRaw=desired*allocatedCost/totalCost/l.quantity/effectiveRate;
 if(!Number.isFinite(unitRaw)||unitRaw*factor>Number.MAX_SAFE_INTEGER)throw Error("Price exceeds supported precision.");
 const unitPrice=Math.ceil(unitRaw*factor)/factor;
 const extension=unitPrice*l.quantity*factor;
 if(!Number.isFinite(extension)||extension>Number.MAX_SAFE_INTEGER)throw Error("Line total exceeds supported precision.");
 const amount=Math.round(extension)/factor;return {...l,allocatedCost,unitPrice,amount};});
 const totalMinor=rows.reduce((s,l)=>s+Math.round(l.amount*factor),0);if(!Number.isSafeInteger(totalMinor)||totalMinor<=0)throw Error("Invalid total.");
 const total=totalMinor/factor, conservativeRevenue=total*effectiveRate,actualRevenue=total*rate;
 const revenueFees=conservativeRevenue*variable,profit=conservativeRevenue-totalCost-revenueFees;
 return {rows,rate,effectiveRate,total,direct,fixed,contingency,totalCost,revenueFees,conservativeRevenue,actualRevenue,profit,margin:profit/conservativeRevenue*100,markup:profit/totalCost*100};
}
function logistics(d){const length=num(d.length,"Length cm",.01,1e6),width=num(d.width,"Width cm",.01,1e6),height=num(d.height,"Height cm",.01,1e6),count=num(d.count,"Packages",1,1e9);if(!Number.isInteger(count))throw Error("Packages must be a whole number.");const kg=num(d.kg,"Gross kg per package"),cbm=length*width*height/1e6*count,weight=kg*count,wm=Math.max(cbm,weight/1000),lcl=Math.max(wm,num(d.minimum,"Minimum revenue tons"))*num(d.lclRate,"Rate per revenue ton")+num(d.lclFixed,"LCL fixed charges");const capacity=num(d.capacity,"Usable container CBM",.01,1e6),payload=num(d.payload,"Allowed payload kg",.01,1e9),containers=Math.max(1,Math.ceil(cbm/capacity),Math.ceil(weight/payload));return {cbm,weight,wm,lcl,containers,fcl:containers*num(d.fclRate,"Container rate")+num(d.fclFixed,"FCL fixed charges")};}
function defaultState(){return {schema:3,settings:{company:"",email:"",phone:"",address:"",website:"",taxId:"",iec:"",gst:"",bankDetails:"",signatory:"",autosave:"Yes",base:"INR",prefix:"OT",next:1,logo:""},buyers:[],suppliers:[],products:[],quotes:[],shipments:[],draft:null};}
const fields={buyers:["name","contact","email","phone","country","address","stage","followup","notes"],suppliers:["name","contact","email","phone","country","address","notes"],products:["name","hs","unit","origin","moq","currency","purchase","pack","supplier","supplierId","notes"],shipments:["ref","buyer","buyerId","quoteId","carrier","tracking","origin","destination","originCountry","destinationCountry","mode","etd","eta","status","notes"]};
function cleanRecord(kind,r){const result={id:txt(r.id,100)||id()};for(const f of fields[kind])result[f]=txt(r[f],f==="notes"?1500:500);if(kind==="shipments")result.status=val(result.status,["Planned","Booked","In transit","Delivered","Cancelled"],"Planned");return result;}
function cleanQuote(raw){const q=freshQuote();for(const k of Object.keys(q)){if(k==="lines")continue;if(raw[k]!==undefined)q[k]=txt(raw[k],k==="notes"?2000:500);}
 q.id=txt(raw.id,100)||id();q.status=val(q.status,stages,"Draft");q.base=val(q.base,currencies,"INR");q.currency=val(q.currency,currencies,"USD");q.term=val(q.term,terms,"FCA");q.method=val(q.method,["margin","markup"],"margin");q.demo=val(q.demo,["Yes","No"],"No");
 q.lines=Array.isArray(raw.lines)?raw.lines.slice(0,200).map(l=>({id:txt(l.id,100)||id(),product:txt(l.product,500),productId:txt(l.productId,100),supplierId:txt(l.supplierId,100),hs:txt(l.hs,25),spec:txt(l.spec,500),packing:txt(l.packing,500),quantity:txt(l.quantity,40),unit:val(l.unit,units,"kg"),purchase:txt(l.purchase,40),pack:txt(l.pack,40),packages:txt(l.packages,40),netKg:txt(l.netKg,40),grossKg:txt(l.grossKg,40)})):[freshLine()];if(!q.lines.length)q.lines=[freshLine()];return q;}
function restore(raw){if(!raw||![2,3].includes(raw.schema)||!raw.settings||typeof raw.settings!=="object")throw Error("Not an OpenTrade Suite backup.");const s=defaultState();for(const k of Object.keys(s.settings)){if(k==="next"||k==="logo")continue;s.settings[k]=txt(raw.settings[k]??s.settings[k],500);}
 s.settings.base=val(s.settings.base,currencies,"INR");s.settings.next=Math.max(1,Math.min(99999999,Math.floor(Number(raw.settings.next)||1)));s.settings.logo=/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(raw.settings.logo||"")?txt(raw.settings.logo,400000):"";
 for(const kind of Object.keys(fields)){if(!Array.isArray(raw[kind])||raw[kind].length>5000)throw Error("Invalid "+kind+" records.");s[kind]=raw[kind].map(r=>cleanRecord(kind,r));}
 if(!Array.isArray(raw.quotes)||raw.quotes.length>5000)throw Error("Invalid quotation records.");s.quotes=raw.quotes.map(cleanQuote);s.draft=raw.draft?cleanQuote(raw.draft):null;return s;}
function validateBackup(raw) {
 if(!raw||![2,3].includes(raw.schema)||!raw.settings||typeof raw.settings!=="object"||Array.isArray(raw.settings))throw Error("Not a supported OpenTrade Suite backup.");
 const check=(list,label)=>{if(!Array.isArray(list)||list.length>5000)throw Error("Invalid "+label+" list.");const ids=new Set();for(const item of list){if(!item||typeof item!=="object"||Array.isArray(item)||typeof item.id!=="string"||!item.id||item.id.length>100||ids.has(item.id))throw Error("Invalid or duplicate ID in "+label+".");ids.add(item.id);}};
 for(const kind of Object.keys(fields))check(raw[kind],kind);
 check(raw.quotes,"quotes");
 const validateLines=q=>{if(!Array.isArray(q.lines)||!q.lines.length||q.lines.length>200)throw Error("Invalid quotation lines.");check(q.lines,"quotation lines");};
 let numbers=new Set();for(const q of raw.quotes){validateLines(q);if(!q.number||numbers.has(q.number))throw Error("Missing or duplicate quotation number.");numbers.add(q.number);calc(q);}
 if(raw.draft){if(typeof raw.draft.id!=="string")throw Error("Invalid draft.");validateLines(raw.draft);}
 const s=restore(raw);
 const has=(kind,v)=>!v||s[kind].some(r=>r.id===v);
 // Old records may retain historical references that were deleted in v0.2. Clear only stale IDs on migration, preserve display snapshots.
 const ref=(kind,v)=>{if(has(kind,v))return v;if(raw.schema===2)return "";throw Error("Broken "+kind+" reference in backup.");};
 for(const p of s.products)p.supplierId=ref("suppliers",p.supplierId);
 for(const q of [...s.quotes,...(s.draft?[s.draft]:[])]){q.buyerId=ref("buyers",q.buyerId);for(const l of q.lines){l.productId=ref("products",l.productId);l.supplierId=ref("suppliers",l.supplierId);}}
 for(const sh of s.shipments){sh.buyerId=ref("buyers",sh.buyerId);sh.quoteId=ref("quotes",sh.quoteId);}
 return s;
}
const normalized=v=>String(v??"").trim().toLowerCase().replace(/\s+/g," ");
function duplicateRecord(state,kind,r){return state[kind].some(x=>x.id!==r.id&&(kind==="shipments"?normalized(x.ref)===normalized(r.ref):kind==="products"?normalized(x.name)===normalized(r.name)&&normalized(x.unit)===normalized(r.unit)&&normalized(x.currency)===normalized(r.currency)&&normalized(x.supplierId||x.supplier)===normalized(r.supplierId||r.supplier):normalized(x.name)===normalized(r.name)&&normalized(x.country)===normalized(r.country)));}
function linked(state,kind,id){const quotes=[...state.quotes,...(state.draft?[state.draft]:[])];if(kind==="buyers")return quotes.some(q=>q.buyerId===id)||state.shipments.some(s=>s.buyerId===id);if(kind==="suppliers")return state.products.some(p=>p.supplierId===id)||quotes.some(q=>q.lines.some(l=>l.supplierId===id));if(kind==="products")return quotes.some(q=>q.lines.some(l=>l.productId===id));if(kind==="quotes")return state.shipments.some(s=>s.quoteId===id);return false;}
function shipmentFromQuote(state,q){if(!q.number||!state.quotes.some(x=>x.id===q.id))throw Error("Save the quotation before creating a shipment.");if(q.status!=="Accepted")throw Error("Mark the saved quotation Accepted before creating a planned shipment.");let ref=q.number+"-S1",n=1;while(state.shipments.some(s=>s.ref===ref))ref=q.number+"-S"+(++n);return cleanRecord("shipments",{ref,buyer:q.buyer,buyerId:q.buyerId,quoteId:q.id,origin:q.originPort,destination:q.destinationPort||q.place,originCountry:q.originCountry,destinationCountry:q.destinationCountry,mode:q.mode,status:"Planned",notes:"Planned from "+q.number+". Confirm shipment details before booking."});}
function expiryDate(q){const n=Number(q.valid);if(!Number.isInteger(n)||n<1||n>365||!/^\d{4}-\d\d-\d\d$/.test(q.date))throw Error("Validity must be 1–365 days and quotation date must be valid.");const d=new Date(q.date+"T00:00:00Z");if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==q.date)throw Error("Choose a valid quotation date.");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function packingInfo(l){const opt=(v,label)=>String(v??"").trim()===""?null:num(v,label,0,1e9);const packages=opt(l.packages,"Packages"),net=opt(l.netKg,"Net kg"),gross=opt(l.grossKg,"Gross kg");if(packages!==null&&(!Number.isInteger(packages)||packages<1))throw Error("Packages must be a positive whole number.");const actualNet=net??(l.unit==="kg"?num(l.quantity,"Quantity",.001,1e9):l.unit==="MT"?num(l.quantity,"Quantity",.001,1e9)*1000:null);if(net!==null&&((l.unit==="kg"&&Math.abs(net-Number(l.quantity))>0.001)||(l.unit==="MT"&&Math.abs(net-Number(l.quantity)*1000)>0.001)))throw Error("Net kg must match the quoted kg / MT quantity.");if(gross!==null&&actualNet!==null&&gross<actualNet)throw Error("Gross weight cannot be below net weight.");return {packages,net:actualNet,gross};}
function packingText(l){const p=packingInfo(l);return [p.packages!==null?p.packages+" packages":"",p.net!==null?"Net "+p.net+" kg":"",p.gross!==null?"Gross "+p.gross+" kg":""].filter(Boolean).join(" | ");}
function docReference(q,pi=false){return pi?(q.number?"PI-"+q.number:"Unnumbered PI draft"):(q.number||"Unnumbered draft");}
function amountWords(n,c){const factor=c==="OMR"?1000:100,minor=Math.round(n*factor);if(!Number.isSafeInteger(minor)||minor<0||minor/factor>=1e12)return "";const u=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"],t=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];function w(x){if(x<20)return u[x];if(x<100)return t[Math.floor(x/10)]+(x%10?" "+w(x%10):"");if(x<1000)return w(Math.floor(x/100))+" hundred"+(x%100?" "+w(x%100):"");for(const [k,s] of [[1e9,"billion"],[1e6,"million"],[1e3,"thousand"]])if(x>=k)return w(Math.floor(x/k))+" "+s+(x%k?" "+w(x%k):"");}return w(Math.floor(minor/factor))+" "+c+(minor%factor?" and "+String(minor%factor).padStart(c==="OMR"?3:2,"0")+"/"+factor:" only");}
function nextNumber(s){const prefix=txt(s.settings.prefix||"OT",20).replace(/[^A-Za-z0-9_-]/g,"")||"OT";let n=s.settings.next;while(s.quotes.some(q=>q.number===prefix+"-"+String(n).padStart(5,"0")))n++;return prefix+"-"+String(n).padStart(5,"0");}
function csv(rows){return rows.map(r=>r.map(v=>{let s=String(v??"");if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(",")).join("\r\n")+"\r\n";}
return {currencies,terms,units,fees,stages,fields,id,localDate,freshLine,freshQuote,calc,logistics,defaultState,cleanRecord,cleanQuote,restore,validateBackup,duplicateRecord,linked,shipmentFromQuote,nextNumber,csv,expiryDate,packingInfo,packingText,docReference,amountWords};
});
