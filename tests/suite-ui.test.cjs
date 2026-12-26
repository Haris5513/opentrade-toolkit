const test=require("node:test"),a=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
test("suite UI navigation, editing, storage and printing with simulated DOM",()=>{
 const read=n=>fs.readFileSync(path.join(__dirname,"..",n),"utf8"),T=require("../suite-core.js"),elements={};
 class El{constructor(){this.dataset={};this.handlers={};this.classList={toggle(){}};this.value="";this.textContent="";this.innerHTML="";}addEventListener(k,f){this.handlers[k]=f;}setAttribute(){}removeAttribute(){}append(){}click(){}remove(){}}
 for(const name of ["view","nav","notice","storageStatus","paper","estimate","printQuote","printPI","costCSV","lineAmount0","lineAmount1","recordResults","logResults"])elements[name]=new El();
 let printed=0;const storage=new Map(),docs={getElementById:k=>elements[k]||(elements[k]=new El()),querySelectorAll:()=>[],createElement:()=>new El(),body:new El()};
 const c=vm.createContext({TradeSuite:T,document:docs,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},window:{print:()=>printed++},confirm:()=>true,Intl,Date,Blob,URL:{createObjectURL:()=>"blob:1",revokeObjectURL:()=>{}},setTimeout:fn=>fn()});
 vm.runInContext(read("suite.js"),c);
 const run=s=>vm.runInContext(s,c);
 a.match(elements.view.innerHTML,/Your trade workspace/);
 run('go("quote");action("example",{});action("saveQuote",{});');
 a.match(elements.notice.textContent,/saved/);a.equal(run("state.quotes.length"),1);
 run('action("printQuote",{});');a.equal(printed,1);a.match(elements.paper.innerHTML,/Coco peat/);a.doesNotMatch(elements.paper.innerHTML,/Estimated gross profit/);
 run('go("quotes");action("dupQuote",{dataset:{id:state.quotes[0].id}});');a.equal(run("q.number"),"");
 run('go("buyers");action("newRecord",{});editRecord.name="Test buyer";action("saveRecord",{});');a.equal(run("state.buyers[0].name"),"Test buyer");
 run('go("products");action("newRecord",{});editRecord.name="Test product";editRecord.purchase="10";action("saveRecord",{});');a.equal(run("state.products.length"),1);
 run('go("logistics");');a.match(elements.logResults.innerHTML,/Total CBM/);run('action("useLCL",{});');a.equal(run("page"),"quote");
 run('go("shipments");action("newRecord",{});editRecord.ref="TEST-1";action("saveRecord",{});');a.equal(run("state.shipments.length"),1);
 run('go("settings");state.settings.company="Test company";action("saveSettings",{});');a.match([...storage.values()][0],/Test company/);
});
test("v0.3 linked record actions and buyer filtering",()=>{
 const read=n=>fs.readFileSync(path.join(__dirname,"..",n),"utf8"),T=require("../suite-core.js"),els={};
 class El{constructor(){this.dataset={};this.handlers={};this.classList={toggle(){}};this.value="";this.textContent="";this.innerHTML="";}addEventListener(k,f){this.handlers[k]=f;}setAttribute(){}removeAttribute(){}}
 const c=vm.createContext({TradeSuite:T,document:{getElementById:k=>els[k]||(els[k]=new El()),querySelectorAll:()=>[]},localStorage:{getItem:()=>null,setItem:()=>{}},confirm:()=>true,Intl,Date});
 vm.runInContext(read("suite.js"),c);const run=s=>vm.runInContext(s,c);
 run('state.buyers.push(T.cleanRecord("buyers",{name:"Demo Buyer",country:"UAE",email:"buyer@example.com"}));go("buyers");action("buyerNewQuote",{dataset:{id:state.buyers[0].id}});q.lines[0].product="Mango";q.lines[0].purchase=30;q.rate=85;q.status="Accepted";q.destinationPort="Jebel Ali";action("saveQuote",{})');
 a.equal(run("state.quotes[0].buyerEmail"),"buyer@example.com");
 run('action("planShipment",{})');a.equal(run("page"),"shipments");a.equal(run("editRecord.destination"),"Jebel Ali");
 run('action("saveRecord",{})');a.equal(run("state.shipments.length"),1);
 run('go("buyers");action("buyerQuotes",{dataset:{id:state.buyers[0].id}})');a.equal(run("filteredQuotes().length"),1);
});
