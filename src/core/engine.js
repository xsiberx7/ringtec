// RINGTEX Stage 2: deterministic calculation graph primitives
export function createCalculationNode(id, inputs, compute, metadata={}) {
 if(!id || typeof compute!=="function") throw new Error("Node kimliği ve hesap fonksiyonu gereklidir.");
 return {id,inputs:[...inputs],compute,metadata};
}
export function runCalculationGraph(nodes, values) {
 const pending=new Map(nodes.map(n=>[n.id,n]));
 const output={...values}, trace=[];
 let progress=true;
 while(pending.size && progress){
  progress=false;
  for(const [id,node] of pending){
   if(node.inputs.every(k=>Object.hasOwn(output,k))){
    const input=node.inputs.reduce((a,k)=>(a[k]=output[k],a),{});
    const value=node.compute(input);
    if(!Number.isFinite(value)) throw new Error(`Node ${id} geçerli sayısal sonuç üretmedi.`);
    output[id]=value;trace.push({id,inputs:input,value,metadata:node.metadata});
    pending.delete(id);progress=true;
   }
  }
 }
 if(pending.size) throw new Error("Hesaplama grafiğinde eksik girdiler veya döngü var: "+[...pending.keys()].join(", "));
 return {values:output,trace};
}
export function validatePositive(name,value){const n=Number(value);if(!Number.isFinite(n)||n<=0)throw new Error(name+" pozitif sayısal olmalıdır.");return n;}
