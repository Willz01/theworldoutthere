// GET ?session_id= verifies a payment. GET alone reports the price. POST starts Stripe Checkout.
const key=process.env.STRIPE_SECRET_KEY
const price=Number(process.env.POSTER_PRICE_ORE||5900)
const stripe=(path,body)=>fetch('https://api.stripe.com/v1/'+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+key},body}).then(r=>r.json())
export default async function handler(req,res){
 res.setHeader('cache-control','no-store')
 if(!key)return res.status(200).json({enabled:false})
 if(req.method==='POST'){
  const origin='https://'+req.headers.host
  const s=await stripe('checkout/sessions',new URLSearchParams({mode:'payment',
   success_url:origin+'/?session_id={CHECKOUT_SESSION_ID}#cosmic-birthday',cancel_url:origin+'/#cosmic-birthday',
   'line_items[0][quantity]':'1','line_items[0][price_data][currency]':'sek','line_items[0][price_data][unit_amount]':String(price),
   'line_items[0][price_data][product_data][name]':'Cosmic birthday print file','metadata[product]':'poster'}))
  return res.status(s.url?200:502).json({url:s.url})
 }
 const id=String(req.query.session_id||'')
 if(!id)return res.status(200).json({enabled:true,price:price/100})
 const s=/^cs_\w+$/.test(id)?await stripe('checkout/sessions/'+id):{}
 res.status(200).json({paid:s.payment_status==='paid'&&s.metadata?.product==='poster'})
}
