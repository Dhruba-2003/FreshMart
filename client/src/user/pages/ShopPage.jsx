import { toPaise, formatPaise as money, freeDeliveryPaise } from '../../../../shared/india.mjs'
import { deliveryLocation } from '../../data/location'
import React, { useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Leaf,
  LockKeyhole,
  MapPin,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  X,
  Zap,
  ZoomIn,
} from 'lucide-react'
import { PRODUCTS, productDetails } from '../../../../shared/catalog.mjs'
import { api, apiRequest } from '../../api/client'
import { useCartStore, useWishlistStore } from '../../store'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'

const image = (file) => file && !file.includes('/') ? '/assets/products/' + file : file
const productImage = (p) => p.imageUrl || image('shop-' + p.id + '.png')
const catalog = PRODUCTS.map((p) => ({ ...p, details: productDetails[p.id] }))
const categories = {
  'fruits-vegetables': 'Fruits & Vegetables',
  'dairy-eggs': 'Dairy & Eggs',
  bakery: 'Bakery',
}
const link = (product) => '#product/' + product.id

function Badge({ product }) {
  const before = toPaise(product.originalPrice)
  return (
    before > toPaise(product.price) && (
      <span className="sale">
        {Math.round(100 * (1 - toPaise(product.price) / before))}% OFF
      </span>
    )
  )
}
function Category({ product, categoryMap = {} }) {
  const label =
    categoryMap[product.category] ||
    categories[product.category] ||
    (product.category === 'fruits-vegetables' ? 'Fresh Produce' : product.category)
  return <span className={'category ' + product.category}>{label}</span>
}
function Favorite({ id }) {
  const { toggleWishlist, isInWishlist } = useWishlistStore()
  return (
    <button
      className="favorite"
      aria-label="Save to wishlist"
      aria-pressed={isInWishlist(id)}
      onClick={() => toggleWishlist(id)}
    >
      <Heart size={17} fill={isInWishlist(id) ? 'currentColor' : 'none'} />
    </button>
  )
}
function Quantity({ quantity, onChange, pending }) {
  return (
    <div className="quantity">
      <button
        aria-label="Decrease quantity"
        disabled={pending || quantity <= 1}
        onClick={() => onChange(quantity - 1)}
      >
        &minus;
      </button>
      <strong>{quantity}</strong>
      <button
        aria-label="Increase quantity"
        disabled={pending}
        onClick={() => onChange(quantity + 1)}
      >
        +
      </button>
    </div>
  )
}
function Trust() {
  return (
    <div className="trust">
      {[
        [ShieldCheck, 'Secure Payment', 'Your payments are safe with us.'],
        [Truck, 'Fast Delivery', 'Get it in 30 minutes.'],
        [RotateCcw, 'Easy Returns', 'Not satisfied? No worries.'],
      ].map(([Icon, title, copy]) => (
        <div key={title}>
          <i>
            <Icon />
          </i>
          <div>
            <strong>{title}</strong>
            <p>{copy}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
function Recommendations({ products, cartPage }) {
  const rail = useRef(null)
  const { addItem, pending } = useCartStore()
  const [added, setAdded] = useState('')
  if (!products.length) return null
  return (
    <section className={'recommend ' + (cartPage ? 'wide' : '')}>
      <h2>You May Also Like</h2>
      <div className="rec-rail" ref={rail}>
        {products.map((p) => (
          <article key={p.id}>
            <Favorite id={p.id} />
            <a href={link(p)}>
              <img src={productImage(p)} alt={p.name} />
              <strong>{p.name}</strong>
            </a>
            <small>{p.weight}</small>
            <div>
              <b>{p.price}</b> <del>{p.originalPrice}</del>
            </div>
            <button
              className="primary"
              disabled={pending}
              onClick={async () => {
                if (await addItem(p)) setAdded(p.id)
              }}
            >
              <ShoppingCart size={16} />
              {added === p.id ? 'Added' : 'Add'}
            </button>
          </article>
        ))}
      </div>
      {[-1, 1].map((dir) => (
        <button
          key={dir}
          className={'rail-arrow ' + (dir < 0 ? 'prev' : 'next')}
          aria-label={dir < 0 ? 'Previous products' : 'Next products'}
          onClick={() =>
            rail.current.scrollBy({
              left: dir * rail.current.clientWidth,
              behavior: 'smooth',
            })
          }
        >
          {dir < 0 ? <ChevronLeft /> : <ChevronRight />}
        </button>
      ))}
    </section>
  )
}
function Product({ p, location, changeLocation, categoryMap }) {
  const [qty, setQty] = useState(1)
  const [photo, setPhoto] = useState(0)
  const [tab, setTab] = useState('Product Details')
  const [added, setAdded] = useState(false)
  const dialog = useRef(null)
  const { addItem, pending } = useCartStore()
  const d = p.details || productDetails[p.id] || {}
  const photos = d.gallery?.length ? d.gallery : [p.imageUrl || 'shop-' + p.id + '.png']
  const unit = toPaise(p.price),
    before = toPaise(p.originalPrice)
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  async function purchase(buy) {
    if (await addItem(p, qty)) {
      setAdded(true)
      if (buy) window.location.hash = 'cart'
    }
  }
  return (
    <div className="product-grid">
      <div className="gallery">
        <div className="thumbs">
          {photos.map((file, i) => (
            <button
              key={file}
              className={photo === i ? 'selected' : ''}
              aria-label={'View product image ' + (i + 1)}
              aria-pressed={photo === i}
              onClick={() => setPhoto(i)}
            >
              <img src={image(file)} alt="" />
            </button>
          ))}
        </div>
        <div className="photo panel">
          <Badge product={p} />
          <Favorite id={p.id} />
          <img src={image(photos[photo])} alt={p.name} />
          <button
            className="zoom"
            aria-label="Enlarge image"
            onClick={() => dialog.current.showModal()}
          >
            <ZoomIn size={18} />
          </button>
        </div>
        <dialog ref={dialog}>
          <button
            aria-label="Close image"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
          <img src={image(photos[photo])} alt={p.name} />
        </dialog>
      </div>
      <section className="info">
        <h1>{p.name}</h1>
        <p>{d.pack || p.weight}</p>
        <Category product={p} categoryMap={categoryMap} />
        <div className="product-price">
          <b>{p.price}</b>
          <del>{p.originalPrice}</del>
          <Badge product={p} />
        </div>
        <p>{d.description}</p>
        <div className="features">
          {[
            [Leaf, 'FreshMart selection'],
            [ShieldCheck, 'Carefully selected'],
            [Heart, 'Everyday staple'],
            [Truck, 'Home delivery'],
          ].map(([Icon, label]) => (
            <span key={label}>
              <Icon />
              {label}
            </span>
          ))}
        </div>
        <h3>Key Benefits</h3>
        {d.benefits?.map((b) => (
          <p className="benefit" key={b}>
            <Check size={17} />
            {b}
          </p>
        ))}
      </section>
      <aside className="purchase panel">
        <div className="delivery">
          <i>
            <MapPin />
          </i>
          <div>
            <small>Deliver to</small>
            <b>{location}</b>
          </div>
          <button onClick={changeLocation}>Change</button>
        </div>
        <div className="delivery tinted">
          <i>
            <Truck />
          </i>
          <div>
            <b>
              Get it by Tomorrow,{' '}
              {tomorrow.toLocaleDateString('en-IN', {
                month: 'short',
                day: 'numeric',
              })}
            </b>
            <small>Free delivery on orders {money(freeDeliveryPaise)} and up</small>
          </div>
        </div>
        <div className="pair">
          Quantity <Quantity quantity={qty} onChange={setQty} />
        </div>
        <div className="pair">
          Price{' '}
          <span>
            <b>{p.price}</b> <del>{p.originalPrice}</del>
          </span>
        </div>
        <div className="pair total">
          Total <b>{money(qty * unit)}</b>
        </div>
        {before > unit && (
          <div className="saving">You save {money(qty * (before - unit))}</div>
        )}
        <button
          className="primary"
          disabled={pending || p.stock <= 0}
          onClick={() => purchase(false)}
        >
          <ShoppingCart />
          {p.stock <= 0 ? 'Out of stock' : added ? 'Added to Cart' : 'Add to Cart'}
        </button>
        <button
          className="secondary"
          disabled={pending || p.stock <= 0}
          onClick={() => purchase(true)}
        >
          <Zap />
          Buy Now
        </button>
        <Trust />
      </aside>
      <section className="details panel">
        <div className="tabs">
          {['Product Details', 'Nutritional Information', 'Reviews'].map(
            (t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ),
          )}
        </div>
        <div className="tab-body">
          {tab === 'Product Details' ? (
            <>
              <p>{d.description}</p>
              <dl>
                {[
                  ['Category', categoryMap?.[p.category] || categories[p.category] || p.category],
                  ['Storage', d.storage],
                  ['Pack Size', d.pack || p.weight],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p>
              {tab === 'Reviews'
                ? 'No reviews yet.'
                : 'Nutritional information is currently unavailable.'}
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
function Cart() {
  const {
    items,
    totals,
    ready,
    pending,
    updateQuantity,
    removeItem,
    clearCart,
    error,
  } = useCartStore()
  const [checkout, setCheckout] = useState(false)
  const [promo, setPromo] = useState(false)
  const count = items.length + (items.length === 1 ? ' item' : ' items')
  if (!ready)
    return (
      <section className="cart-state">
        <h1>Your Cart</h1>
        <p>
          {error
            ? 'Your saved cart could not be loaded.'
            : 'Loading your cart...'}
        </p>
      </section>
    )
  return (
    <div className="cart-grid">
      <section>
        <div className="cart-heading">
          <div>
            <h1>
              Your Cart <small>({count})</small>
            </h1>
            <p>Review your items and proceed to checkout.</p>
          </div>
          {!!items.length && (
            <button disabled={pending} onClick={clearCart}>
              <Trash2 size={17} /> Clear Cart
            </button>
          )}
        </div>
        <div className="cart-lines panel">
          {items.length ? (
            items.map((p) => (
              <article key={p.id}>
                <a className="line-image" href={link(p)}>
                  <img src={productImage(p)} alt={p.name} />
                  <Badge product={p} />
                </a>
                <div>
                  <a href={link(p)}>
                    <strong>{p.name}</strong>
                  </a>
                  <small>{p.weight}</small>
                  <Category product={p} />
                  <div>
                    <b>{p.price}</b> <del>{p.originalPrice}</del>
                  </div>
                </div>
                <Quantity
                  quantity={p.quantity}
                  pending={pending}
                  onChange={(q) => updateQuantity(p.id, q)}
                />
                <div>
                  <b>{money(toPaise(p.price) * p.quantity)}</b>
                  {p.originalPrice && (
                    <small>
                      <del>{money(toPaise(p.originalPrice) * p.quantity)}</del>
                    </small>
                  )}
                </div>
                <button
                  aria-label={'Remove ' + p.name}
                  disabled={pending}
                  onClick={() => removeItem(p.id)}
                >
                  <X size={16} />
                </button>
              </article>
            ))
          ) : (
            <div className="cart-state">
              <ShoppingCart />
              <h2>Your cart is empty</h2>
              <p>Add products to start your order.</p>
            </div>
          )}
        </div>
      </section>
      <aside className="summary panel">
        <h2>Order Summary</h2>
        {[
          ['Subtotal (' + count + ')', money(totals.subtotal)],
          ['Discount', '- ' + money(totals.discount)],
          ['Delivery Fee', money(totals.delivery)],
        ].map(([label, value]) => (
          <div className="pair" key={label}>
            {label}
            <b>{value}</b>
          </div>
        ))}
        <div className="pair grand">
          Total <b>{money(totals.total)}</b>
        </div>
        <button
          className="primary"
          disabled={!items.length || pending}
          onClick={() => setCheckout(true)}
        >
          <LockKeyhole />
          Proceed to Checkout
        </button>
        {checkout && (
          <p role="status">Checkout is coming soon. Your cart is saved.</p>
        )}
        <div className="or">OR</div>
        <a className="secondary" href="#best-selling">
          <ChevronLeft />
          Continue Shopping
        </a>
        <Trust />
        <form
          className="promo"
          onSubmit={(e) => {
            e.preventDefault()
            setPromo(true)
          }}
        >
          <label htmlFor="promo">Have a Promo Code?</label>
          <div>
            <input id="promo" placeholder="Enter promo code" required />
            <button className="primary">Apply</button>
          </div>
          {promo && (
            <p role="status">No promo codes are currently available.</p>
          )}
        </form>
      </aside>
    </div>
  )
}
export default function ShopPage({ id }) {
  const [products, setProducts] = useState(catalog)
  const [categoriesList, setCategoriesList] = useState([])
  const [product, setProduct] = useState(catalog.find((p) => p.id === id))
  const [loading, setLoading] = useState(!!id)
  const items = useCartStore((s) => s.items)
  const [location, setLocation] = useState(
    deliveryLocation,
  )
  const locationDialog = useRef(null)
  const changeLocation = () => locationDialog.current.showModal()

  useEffect(() => {
    let active = true
    api.catalog
      .getProducts()
      .then((r) => {
        if (active) setProducts(r.data)
      })
      .catch(() => {})
    api.catalog
      .getCategories()
      .then((r) => {
        if (active && r.data) setCategoriesList(r.data)
      })
      .catch(() => {})
    if (id)
      apiRequest('/products/' + encodeURIComponent(id))
        .then((r) => {
          if (active) setProduct(r.data)
        })
        .catch((e) => {
          if (active && e.status === 404) setProduct(null)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    return () => {
      active = false
    }
  }, [id])

  const categoryMap = {
    ...categories,
    ...Object.fromEntries(categoriesList.map((c) => [c.id, c.name])),
    ...Object.fromEntries(categoriesList.map((c) => [c.slug, c.name])),
  }

  return (
    <div className="shop">
      <Navbar compact locationName={location} changeLocation={changeLocation} />
      <main>
        <nav className="crumb">
          <a href="#">Home</a>
          <ChevronRight />
          {id && product && (
            <>
              <a href={'#shop/' + encodeURIComponent(product.category || '')}>
                {categoryMap[product.category] || product.category || 'Category'}
              </a>
              <ChevronRight />
            </>
          )}
          <b>{id ? product?.name || 'Product' : 'Cart'}</b>
        </nav>
        {id ? (
          product ? (
            <Product
              p={product}
              location={location}
              changeLocation={changeLocation}
              categoryMap={categoryMap}
            />
          ) : (
            <h1>{loading ? 'Loading product...' : 'Product unavailable'}</h1>
          )
        ) : (
          <Cart />
        )}
        <Recommendations
          cartPage={!id}
          products={
            id && product
              ? (() => {
                  const sameCategory = products.filter(
                    (p) => p.id !== id && p.category === product.category,
                  )
                  return sameCategory.length
                    ? sameCategory
                    : products.filter((p) => p.id !== id)
                })()
              : products.filter(
                  (p) => !items.some((item) => item.id === p.id),
                )
          }
        />
      </main>
      <Footer />
      <dialog ref={locationDialog}>
        <form
          method="dialog"
          onSubmit={(e) => {
            const value = e.currentTarget.elements.address.value.trim()
            if (value) {
              setLocation(value)
              localStorage.setItem('freshmart_location', value)
            }
          }}
        >
          <label>
            Delivery location
            <input name="address" required defaultValue={location} />
          </label>
          <button className="primary">Save location</button>
        </form>
      </dialog>
    </div>
  )
}
