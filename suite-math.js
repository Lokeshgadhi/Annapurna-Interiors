(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SuiteMath=api;})(typeof globalThis==='object'?globalThis:this,function(){
  const numeric=(v,min,max)=>{if(v===''||v===null||v===undefined)return null;const n=Number(v);return Number.isFinite(n)&&n>=min&&n<=max?n:null};
  const round=n=>Math.round((n+Number.EPSILON)*100)/100;
  function estimate(lines,discount,tax){
    const items=lines.map(line=>{const width=numeric(line.width,.01,100),height=numeric(line.height,.01,100),qty=numeric(line.qty,1,100),rate=numeric(line.rate,0,1000000);if([width,height,qty,rate].includes(null)||!Number.isInteger(qty))return{label:line.label,valid:false,area:0,amount:0};const area=round(width*height*qty);return{label:line.label,valid:true,area,amount:round(area*rate)}});
    const subtotal=round(items.reduce((sum,i)=>sum+i.amount,0)),d=numeric(discount,0,100000000),t=numeric(tax,0,100);
    const valid=items.length>0&&items.every(i=>i.valid)&&d!==null&&d<=subtotal&&t!==null;
    const appliedDiscount=valid?d:0,net=round(subtotal-appliedDiscount),taxAmount=valid?round(net*t/100):0;
    return{items,subtotal,discount:appliedDiscount,tax:taxAmount,total:round(net+taxAmount),valid};
  }
  return {estimate};
});
