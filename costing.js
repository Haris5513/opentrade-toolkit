/* MIT licensed; no network calls or dependencies. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OpenTrade=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const currencies=["INR","USD","EUR","AED","GBP","OMR"];
const decimals=c=>c==="OMR"?3:2;
function number(data,key,min=0,max=1e12){
 const raw=data[key];if(raw===null||raw===undefined||String(raw).trim()==="")throw Error(key+" is required.");
 const n=Number(raw);if(!Number.isFinite(n)||n<min||n>max)throw Error(key+" must be between "+min+" and "+max+".");return n;
}
function calculate(d){
 if(!currencies.includes(d.base)||!currencies.includes(d.quote))throw Error("Select supported currencies.");
 const quantity=number(d,"quantity",0.001,1e9);
 const rate=d.base===d.quote?1:number(d,"rate",0.000001,1e6);
 const costs=[["Purchase",quantity*number(d,"purchase")],["Packaging",quantity*number(d,"packaging")],["Inland transport",number(d,"inland")],["International freight",number(d,"freight")],["Handling & documents",number(d,"handling")],["Insurance",number(d,"insurance")],["Other costs",number(d,"other")]];
 const subtotal=costs.reduce((s,c)=>s+c[1],0);
 const buffer=subtotal*number(d,"contingency",0,100)/100;costs.push(["Contingency",buffer]);
 const cost=subtotal+buffer;if(cost<=0)throw Error("Enter at least one positive shipment cost.");
 if(!["margin","markup"].includes(d.method))throw Error("Choose a pricing method.");
 const target=number(d,"target",0,d.method==="margin"?99.99:10000)/100;
 const desired=d.method==="margin"?cost/(1-target):cost*(1+target);
 const factor=10**decimals(d.quote); const raw=desired/quantity/rate;
 // Round displayed unit price up; use that same unit price for the quoted total.
 if(!Number.isFinite(raw)||raw*factor>Number.MAX_SAFE_INTEGER)throw Error("Price exceeds supported precision.");
 const unitPrice=Math.ceil(raw*factor)/factor;
 if(unitPrice*quantity*factor>Number.MAX_SAFE_INTEGER)throw Error("Total exceeds supported precision.");
 const total=Math.round(unitPrice*quantity*factor)/factor;const revenue=total*rate;const profit=revenue-cost;
 if(!Number.isFinite(revenue)||total<=0)throw Error("Invalid quotation total.");
 return {quantity,rate,costs,subtotal,buffer,cost,unitPrice,total,revenue,profit,margin:profit/revenue*100,markup:profit/cost*100};
}
function csvCell(value){let s=String(value??"");if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function toCSV(rows){return rows.map(r=>r.map(csvCell).join(",")).join("\r\n")+"\r\n";}
return {calculate,toCSV,currencies,decimals};
});
