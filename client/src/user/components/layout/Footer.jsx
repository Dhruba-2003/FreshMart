const visa = '/assets/payments/visa.png'
const mastercard = '/assets/payments/mastercard.png'
const paypal = '/assets/payments/paypal.png'
const applePay = '/assets/payments/apple-pay.png'
const googlePay = '/assets/payments/google-pay.png'
import { ArrowUpRight, Leaf, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../../api/client'

export default function Footer() {
  const [categories, setCategories] = useState([])
  useEffect(() => {
    let active = true
    api.catalog.getCategories().then(result => {
      if (active) setCategories(result.data || [])
    }).catch(() => {})
    return () => { active = false }
  }, [])

  return <footer className="market-footer">
    <div className="market-footer-inner">
      <div className="market-footer-grid">
        <div className="market-brand">
          <a href="#" aria-label="FreshMart home"><Leaf aria-hidden="true"/>FreshMart</a>
          <p>Good food for a better tomorrow.<br/>Fresh groceries. Happier homes.</p>
        </div>
        <nav aria-label="Shop">
          <h2>Shop</h2>
          <a href="#shop">All Products<ArrowUpRight size={13} aria-hidden="true"/></a>
          {categories.map(category => <a href={`#shop/${encodeURIComponent(category.id)}`} key={category.id}>{category.name}<ArrowUpRight size={13} aria-hidden="true"/></a>)}
        </nav>
        <nav aria-label="Account">
          <h2>Account</h2>
          <a href="#cart">Shopping Cart<ArrowUpRight size={13} aria-hidden="true"/></a>
          <a href="#login">Sign In<ArrowUpRight size={13} aria-hidden="true"/></a>
        </nav>
        <div className="market-payments"><h2>Payment Methods</h2><div>{[['Visa', visa], ['Mastercard', mastercard], ['PayPal', paypal], ['Apple Pay', applePay], ['Google Pay', googlePay]].map(([name, src]) => <img key={name} src={src} alt={name} />)}</div></div>
      </div>
      <div className="market-colophon"><span>&copy; {new Date().getFullYear()} FreshMart</span><span><MapPin size={14} aria-hidden="true"/> India <i/> English <i/> INR (&#8377;)</span></div>
    </div>
  </footer>
}
