(() => {
const d=window.REVIEW_DATA, ids=["Denpasar Barat","Denpasar Selatan","Denpasar Timur","Denpasar Utara"];
let threshold=900;
const n=document.getElementById("network");
const fmt=v=>Number(v).toFixed(2)+"%";
function elt(tag,className,text){const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=text;return e;}
function line(val,cls,max=100){let e=elt("div","barline"),t=elt("div","track"),b=elt("div","fill "+cls);b.style.width=Math.max(0,Math.min(100,val/max*100))+"%";t.append(b);e.append(t,elt("span","",fmt(val)));return e;}
function row(name,vals,classes){let e=elt("div","chartrow"),v=elt("div","");e.append(elt("span","",name),v); vals.forEach((x,i)=>v.append(line(x,classes[i])));return e;}
function find(group,dist){return d.coverage.find(x=>x.network===n.value&&x.group===group&&x.district===dist)}
function render(){
 const r=find("residential","Denpasar City"),l=find("accommodation","Denpasar City"),key="within_"+threshold+"m_pct_total";
 document.getElementById("city-res").textContent=fmt(r[key]);document.getElementById("city-lodging").textContent=fmt(l[key]);document.getElementById("res-unknown").textContent=fmt(r.unknown_weight_pct)+" route unknown";document.getElementById("lodging-unknown").textContent=fmt(l.unknown_weight_pct)+" route unknown";document.getElementById("time-equivalent").textContent="≈ "+threshold/60+" min at assumed 3.6 km/h";
 const bars=document.getElementById("district-bars");bars.replaceChildren(...ids.map(i=>row(i,[find("residential",i)[key],find("accommodation",i)[key]],["res","lodging"])));
 const bench=document.getElementById("benchmark-bars");bench.replaceChildren();const legend=elt("div","chartlegend");for(let [caption,cl] of [["Geometric coverage","geo"],["Strict network coverage","routed"]]){const s=elt("span","");s.append(elt("i","dot "+cl),document.createTextNode(caption));legend.append(s)}bench.append(legend);
 for(let g of ["residential","accommodation"]){const x=d.benchmark.find(q=>q.network==="strict"&&q.district==="Denpasar City"&&q.group===g&&+q.threshold_m===threshold);bench.append(row(g==="residential"?"Residents":"Lodging",[x.euclidean_pct_all,x.network_demonstrated_pct_all],["geo","routed"]));}
}
for(const b of document.querySelectorAll("button[data-threshold]"))b.addEventListener("click",()=>{threshold=Number(b.dataset.threshold);for(const c of document.querySelectorAll("button[data-threshold]"))c.setAttribute("aria-pressed",String(c===b));render()});
n.addEventListener("change",render);render();
})();
