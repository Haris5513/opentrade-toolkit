const {test}=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const read=n=>fs.readFileSync(path.join(__dirname,"..","legacy",n),"utf8");
class Element{
 constructor(){this.value="";this.textContent="";this.children=[];this.style={};this.handlers={};}
 addEventListener(n,fn){this.handlers[n]=fn;} append(...nodes){this.children.push(...nodes);} replaceChildren(){this.children=[];} remove(){} click(){this.onclick?.();} focus(){this.focused=true;}
}
test("UI wiring smoke test with simulated DOM and storage",()=>{
 const html=read("index.html"),elements=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
 for(const m of html.matchAll(/<input id="([^"]+)"[^>]*value="([^"]*)"/g))elements[m[1]].value=m[2];
 for(const m of html.matchAll(/<select id="([^"]+)"><option(?: value="([^"]+)")?>([^<]+)/g))elements[m[1]].value=m[2]||m[3];
 const data=new Map();let printed=false,blob;
 const context={document:{getElementById:id=>elements[id],querySelectorAll:()=>[],createElement:()=>new Element(),body:new Element()},OpenTrade:require("../costing.js"),localStorage:{setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k),removeItem:k=>data.delete(k)},window:{print:()=>printed=true},URL:{createObjectURL:b=>{blob=b;return "blob:test"},revokeObjectURL:()=>{}},Blob,setTimeout:fn=>fn(),Intl,Date};
 vm.runInNewContext(read("app.js"),context);
 elements.sample.click();assert.match(elements.unitPrice.textContent,/0\.66/);assert.match(elements.totalPrice.textContent,/330\.00/);
 elements.save.click();assert.equal(data.size,1);elements.reset.click();elements.restore.click();assert.equal(elements.product.value,"Coco peat blocks (example)");
 elements.csv.click();assert.ok(blob);elements.print.click();assert.ok(printed);
 const paper=JSON.stringify(elements.paper.children);assert.ok(paper.includes("Coco peat blocks"));assert.ok(!paper.includes("Gross profit"));
 elements.clearDraft.click();assert.equal(data.size,0);
 elements.quantity.value="0";elements.quantity.handlers.input();assert.equal(elements.print.disabled,true);
});
