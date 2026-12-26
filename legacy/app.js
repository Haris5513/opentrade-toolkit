"use strict";
const $=id=>document.getElementById(id);
const ids=["product","buyer","quantity","unit","base","quote","rate","term","place","purchase","packaging","inland","freight","handling","insurance","other","contingency","method","target","payment","valid","notes"];
const get=()=>Object.fromEntries(ids.map(id=>[id,$(id).value]));
const defaults=get();
const key="opentrade.draft.v1";
let result=null;
const colors=["#145c47","#52a27c","#a7c9a0","#d7a34d","#7c8ba2","#6a9aba","#a37cb2","#b9bfba"];
const money=(n,c)=>new Intl.NumberFormat("en",{style:"currency",currency:c,currencyDisplay:"code"}).format(n);
const setStatus=s=>{$("status").textContent=s;};
function load(d){for(const id of ids){if(typeof d[id]==="string"||typeof d[id]==="number")$(id).value=d[id];}update();}
function node(tag,txt){const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;return el;}
function update(){
 const d=get(),same=d.base===d.quote;
 $("rate").disabled=same;$("rateHint").textContent=same?"Same currency: rate fixed at 1":("1 "+d.quote+" = ? "+d.base);
 document.querySelectorAll(".currency").forEach(e=>e.textContent="("+d.base+")");
 $("target").max=d.method==="margin"?"99.99":"10000";$("outUnit").textContent=d.unit;
 $("error").textContent="";$("costBar").replaceChildren();$("legend").replaceChildren();
 try{
  result=OpenTrade.calculate(d);
  $("unitPrice").textContent=money(result.unitPrice,d.quote);
  $("totalPrice").textContent=money(result.total,d.quote);
  $("cost").textContent=money(result.cost,d.base);$("profit").textContent=money(result.profit,d.base);
  $("margin").textContent=result.margin.toFixed(2)+"%";$("markup").textContent=result.markup.toFixed(2)+"%";
  result.costs.forEach(([name,val],i)=>{
   if(val<=0)return;
   const bar=node("span");bar.style.width=(val/result.cost*100)+"%";bar.style.background=colors[i];$("costBar").append(bar);
   const line=node("div");line.className="legendRow";const dot=node("i");dot.style.background=colors[i];line.append(dot,node("span",name),node("b",money(val,d.base)));$("legend").append(line);
  });
 }catch(e){result=null;$("error").textContent=e.message;["unitPrice","totalPrice","cost","profit","margin","markup"].forEach(id=>$(id).textContent="—");}
 $("csv").disabled=!result;$("print").disabled=!result;
}
function download(name,body,type){const url=URL.createObjectURL(new Blob([body],{type}));const a=node("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function addPaper(tag,txt){$("paper").append(node(tag,txt));}
function printQuote(){
 if(!result)return;const d=get();const days=Number(d.valid);
 if(!d.product.trim()){setStatus("Enter a product description before printing a quotation.");$("product").focus();return;}
 if(!Number.isInteger(days)||days<1||days>365){setStatus("Validity must be 1–365 whole days.");$("valid").focus();return;}
 $("paper").replaceChildren();addPaper("h1","Quotation estimate");
 const date=new Date(),until=new Date(date);until.setDate(date.getDate()+days);
 addPaper("p","Prepared: "+date.toLocaleDateString()+"  |  Valid until: "+until.toLocaleDateString());
 addPaper("p","Buyer: "+(d.buyer.trim()||"Not specified"));
 addPaper("p","Trade term: "+d.term+" — "+(d.place.trim()||"Named place to be agreed"));
 const table=node("table"),head=node("tr"),row=node("tr");
 ["Description","Quantity","Unit price","Total"].forEach(t=>head.append(node("th",t)));
 [d.product,d.quantity+" "+d.unit,money(result.unitPrice,d.quote),money(result.total,d.quote)].forEach(t=>row.append(node("td",t)));
 table.append(head,row);$("paper").append(table);
 const total=node("p","Total: "+money(result.total,d.quote));total.className="paper-total";$("paper").append(total);
 addPaper("p","Payment terms: "+(d.payment.trim()||"To be agreed"));
 if(d.notes.trim())addPaper("p","Notes: "+d.notes);
 addPaper("p","Indicative quotation. Taxes, duties, final specifications and trade responsibilities must be confirmed by the parties. Not a tax invoice.");
 window.print();
}
for(const id of ids){$(id).addEventListener("input",()=>{setStatus("");update();});$(id).addEventListener("change",update);}
$("sample").onclick=()=>{load({...defaults,product:"Coco peat blocks (example)",buyer:"Example buyer",quantity:500,unit:"kg",base:"INR",quote:"USD",rate:85,term:"FCA",place:"Kochi, India",purchase:35,packaging:4,inland:2500,handling:1000,contingency:3,target:15,payment:"To be agreed",notes:"Illustrative costing only; not a supplier quote."});setStatus("Illustrative example loaded. The exchange rate and all prices are fictional.");};
$("reset").onclick=()=>{load(defaults);setStatus("Workspace reset. A previously saved draft is retained.");};
$("print").onclick=printQuote;
$("csv").onclick=()=>{
 if(!result)return;const d=get();const rows=[["OpenTrade internal estimate","Value","Currency / unit"],["Product",d.product],["Buyer",d.buyer],["Quantity",d.quantity,d.unit],["Term",d.term],["Named place",d.place],["Exchange rate",result.rate,d.base+" per "+d.quote],...result.costs.map(([k,v])=>[k,v.toFixed(OpenTrade.decimals(d.base)),d.base]),["Estimated cost",result.cost,d.base],["Quoted unit",result.unitPrice,d.quote],["Quoted total",result.total,d.quote],["Gross profit",result.profit,d.base],["Gross margin",result.margin.toFixed(4),"%"],["Markup",result.markup.toFixed(4),"%"],["Notes",d.notes]];
 download("opentrade-costing.csv",OpenTrade.toCSV(rows),"text/csv;charset=utf-8");setStatus("Internal costing CSV prepared. It includes your costs and margin; do not send it to buyers inadvertently.");
};
$("save").onclick=()=>{try{localStorage.setItem(key,JSON.stringify(get()));setStatus("Draft saved in this browser only. Avoid saving confidential data on shared devices.");}catch(e){setStatus("Unable to save a draft in this browser.");}};
$("restore").onclick=()=>{try{const raw=localStorage.getItem(key);if(!raw){setStatus("No saved draft found.");return;}const data=JSON.parse(raw);if(!data||typeof data!=="object")throw Error("Invalid");load({...defaults,...data});setStatus("Saved draft restored.");}catch(e){setStatus("Could not restore the saved draft.");}};
$("clearDraft").onclick=()=>{try{localStorage.removeItem(key);setStatus("Saved draft deleted from this browser.");}catch(e){setStatus("Could not delete the saved draft.");}};
update();
