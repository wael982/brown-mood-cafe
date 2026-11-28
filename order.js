// Local demo only: no real order or email is sent.
const $ = id => document.getElementById(id);
const form = $('order-form'), item = $('item'), receipt = $('receipt');
const cart = BMCart.read();
const money = n => `EGP ${n.toFixed(2)}`;
const sum = () => cart.reduce((n,r)=>n+r.price*r.qty,0);
const isDrink=()=>['Hot Coffee','Iced Coffee'].includes(item.selectedOptions[0]?.parentElement.label);
const milkAllowed=()=>isDrink()&&!/espresso|americano|turkish|cold brew/i.test(item.value);
function custom(){
 if(!isDrink())return {extra:0,description:''};
 const size=$('drink-size'),milk=$('milk');
 return {extra:Number(size.value)+(milkAllowed()?Number(milk.value):0)+($('extra-shot').checked?25:0)+($('vanilla').checked?15:0),description:[size.selectedOptions[0].textContent,milkAllowed()?milk.selectedOptions[0].textContent:'',$('extra-shot').checked?'Extra shot':'',$('vanilla').checked?'Vanilla syrup':''].filter(Boolean).join(', ')};
}
function preview(){
 $('customize').hidden=!isDrink(); $('milk').disabled=!milkAllowed();
 const base=Number(item.selectedOptions[0]?.textContent.match(/\d+/)?.[0]||0);
 $('item-subtotal').textContent=money(item.value?(base+custom().extra)*Number($('quantity').value):0);
}
for(const id of ['item','quantity','drink-size','milk','extra-shot','vanilla'])$(id).addEventListener('change',preview);
function render(){
 BMCart.save(cart); const box=$('cart-items'); box.replaceChildren();
 if(!cart.length) box.textContent='Your cart is empty.';
 cart.forEach((r,i)=>{
  const row=document.createElement('div'); row.className='cart-row';
  const text=document.createElement('span'); text.textContent=`${r.qty} × ${r.name} · ${r.sugar} · ${r.customization || "Standard item"} · ${r.notes || 'No notes'} — ${money(r.qty*r.price)}`;
  const remove=document.createElement('button'); remove.type='button'; remove.className='secondary'; remove.textContent='Remove'; remove.addEventListener('click',()=>{cart.splice(i,1);render();}); const qty=document.createElement('input');qty.type='number';qty.min=1;qty.max=99;qty.value=r.qty;qty.setAttribute('aria-label','Quantity');qty.onchange=()=>{r.qty=Math.max(1,Math.min(99,Math.floor(Number(qty.value)||1)));render();};row.append(text,qty,remove);box.append(row);
 });
 $('total').textContent=money(sum()); $('place-order').disabled=!cart.length; receipt.hidden=true;
}
$('add-item').addEventListener('click',()=>{
 if(!item.value){item.focus();return;}
 const option=item.selectedOptions[0], price=Number(option.textContent.match(/\d+/)[0]);
 const c=custom(); cart.push({name:item.value,price:price+c.extra, customization:c.description,qty:Number($('quantity').value),sugar:!isDrink()?'Not applicable':$('sugar').value,notes:$('notes').value});
 $('notes').value=''; render();
});
form.addEventListener('reset',()=>{cart.length=0;render();setTimeout(preview,0);});
form.addEventListener('submit',e=>{
 e.preventDefault(); if(!cart.length)return;
 $('greeting').textContent=`Hello ${$('customer').value}, thank you for choosing Brown Mood!`;
 $('receipt-email').textContent=$('email').value;
 const details=$('receipt-details');details.replaceChildren();
 const rows=[['Order reference','BM-'+Date.now().toString(36).toUpperCase()],['Date',new Date().toLocaleString()],['Customer',$('customer').value],['Table',$('table').value],...cart.map(r=>[`${r.qty} × ${r.name}`,`${money(r.qty*r.price)} · ${r.sugar} · ${r.customization || "Standard item"} · ${r.notes||'No notes'}`]),['Payment method',$('payment').value],['Total',money(sum())]];
 for(const [k,v] of rows){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;details.append(dt,dd);}
 cart.length=0;render();receipt.hidden=false;receipt.scrollIntoView({behavior:'smooth'});
});
$('print-receipt').addEventListener('click',()=>window.print());
$('new-order').addEventListener('click',()=>{form.reset();form.scrollIntoView();});
const q=new URLSearchParams(location.search);const preset=q.get('item')||({combo:'Brown Mood Combo',two:'Coffee for Two'})[q.get('offer')];if(preset&&Array.from(item.options).some(o=>o.value===preset))item.value=preset;
render();

preview();
