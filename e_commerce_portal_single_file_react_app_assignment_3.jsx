import React, { useMemo, useState, useEffect } from 'react';

// Single‑file React app that meets the assignment requirements.
// No backend needed; data is stored in-memory/localStorage for demo purposes.
// Styling uses Tailwind classes (already available in this environment).

// ---------- Helpers ----------
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const phoneRe = /^\+?[0-9]{10,15}$/;
const strongPwRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/; // 8+ chars, upper, lower, number

function classNames(...xs) {
  return xs.filter(Boolean).join(' ');
}

function Label({ children, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">
      {children}
    </label>
  );
}

function Input({ id, type = 'text', value, onChange, placeholder, required, disabled }) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      className={classNames(
        'w-full rounded-2xl border px-3 py-2 outline-none',
        'focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
        'border-gray-300 text-gray-900'
      )}
    />
  );
}

function TextArea({ id, value, onChange, placeholder, rows = 4 }) {
  return (
    <textarea
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className={classNames(
        'w-full rounded-2xl border px-3 py-2 outline-none resize-y',
        'focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500',
        'border-gray-300 text-gray-900'
      )}
    />
  );
}

function Button({ children, onClick, type = 'button', variant = 'primary', disabled }) {
  const base = 'inline-flex items-center justify-center rounded-2xl px-4 py-2 font-semibold shadow-sm transition';
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50',
    ghost: 'bg-white text-gray-700 border hover:bg-gray-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  );
}

function Card({ title, children, footer, className }) {
  return (
    <div className={classNames('rounded-3xl border bg-white shadow-sm', className)}>
      {title && (
        <div className="border-b px-5 py-4">
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
      )}
      <div className="p-5">{children}</div>
      {footer && <div className="border-t px-5 py-4 bg-gray-50 rounded-b-3xl">{footer}</div>}
    </div>
  );
}

// ---------- Mock Data ----------
const initialProducts = [
  { id: 'P100', name: 'Noise-Cancelling Headphones', price: 4999, rating: 4.4 },
  { id: 'P101', name: 'Mechanical Keyboard', price: 2899, rating: 4.6 },
  { id: 'P102', name: 'USB‑C Fast Charger 65W', price: 1999, rating: 4.3 },
  { id: 'P103', name: 'Wireless Mouse', price: 899, rating: 4.2 },
  { id: 'P104', name: '1080p Webcam', price: 1699, rating: 4.1 },
];

// ---------- Local Storage ----------
const LS_USERS = 'ec_users_v1';
const LS_SESSION = 'ec_session_v1';
const LS_WISHLIST = 'ec_wishlist_v1';
const LS_ORDERS = 'ec_orders_v1';
const LS_REVIEWS = 'ec_reviews_v1';

function loadLS(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function saveLS(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

// ---------- Pages Keys ----------
const PAGES = {
  HOME: 'Home',
  PRODUCTS: 'Products',
  REGISTER: 'Register',
  LOGIN: 'Login',
  ORDERS: 'Orders',
  WISHLIST: 'Wishlist',
  REVIEWS: 'Comments & Reviews',
  CARE: 'Customer Care',
  REPORT: 'Reporting',
  ABOUT: 'About Us',
  CONTACT: 'Contact Us',
};

// ---------- App ----------
export default function App() {
  const [page, setPage] = useState(PAGES.HOME);
  const [products] = useState(initialProducts);

  const [users, setUsers] = useState(() => loadLS(LS_USERS, []));
  const [session, setSession] = useState(() => loadLS(LS_SESSION, null));
  const [wishlist, setWishlist] = useState(() => loadLS(LS_WISHLIST, []));
  const [orders, setOrders] = useState(() => loadLS(LS_ORDERS, []));
  const [reviews, setReviews] = useState(() => loadLS(LS_REVIEWS, []));

  useEffect(() => saveLS(LS_USERS, users), [users]);
  useEffect(() => saveLS(LS_SESSION, session), [session]);
  useEffect(() => saveLS(LS_WISHLIST, wishlist), [wishlist]);
  useEffect(() => saveLS(LS_ORDERS, orders), [orders]);
  useEffect(() => saveLS(LS_REVIEWS, reviews), [reviews]);

  function addToWishlist(product) {
    if (!session) return alert('Please login to add to wishlist.');
    if (wishlist.some(w => w.id === product.id)) return;
    setWishlist([...wishlist, product]);
  }

  function addToOrders(product) {
    if (!session) return alert('Please login to order items.');
    const order = { id: `O${Date.now()}`, productId: product.id, name: product.name, price: product.price, date: new Date().toISOString() };
    setOrders([order, ...orders]);
  }

  function logout() {
    setSession(null);
    setPage(PAGES.HOME);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 text-gray-900">
      <Header page={page} setPage={setPage} session={session} onLogout={logout} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        {page === PAGES.HOME && <Home setPage={setPage} />}
        {page === PAGES.PRODUCTS && (
          <Products products={products} onAddWishlist={addToWishlist} onBuy={addToOrders} />
        )}
        {page === PAGES.REGISTER && (
          <Register onRegistered={(user) => {
            setUsers([...users, user]);
            setPage(PAGES.LOGIN);
          }}/>
        )}
        {page === PAGES.LOGIN && (
          <Login users={users} onLoggedIn={(user) => { setSession(user); setPage(PAGES.HOME); }} />
        )}
        {page === PAGES.ORDERS && (
          <Orders orders={orders} />
        )}
        {page === PAGES.WISHLIST && (
          <Wishlist wishlist={wishlist} onRemove={(id) => setWishlist(wishlist.filter(w => w.id !== id))} />
        )}
        {page === PAGES.REVIEWS && (
          <Reviews
            products={products}
            reviews={reviews}
            session={session}
            onAdd={(r) => setReviews([r, ...reviews])}
          />
        )}
        {page === PAGES.CARE && <CustomerCare session={session} />}
        {page === PAGES.REPORT && <Reporting />}
        {page === PAGES.ABOUT && <About />}
        {page === PAGES.CONTACT && <Contact />}
      </main>

      <Footer />
    </div>
  );
}

// ---------- Layout ----------
function Header({ page, setPage, session, onLogout }) {
  const items = [
    { key: PAGES.HOME },
    { key: PAGES.PRODUCTS },
    { key: PAGES.ORDERS },
    { key: PAGES.WISHLIST },
    { key: PAGES.REVIEWS, label: 'Comments & Reviews' },
    { key: PAGES.CARE, label: 'Customer Care' },
    { key: PAGES.REPORT },
    { key: PAGES.ABOUT },
    { key: PAGES.CONTACT, label: 'Contact Us' },
  ];

  return (
    <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-indigo-600 text-white grid place-items-center font-black">E</div>
          <div>
            <p className="text-xl font-extrabold leading-tight">E‑Shop</p>
            <p className="text-xs text-gray-500 -mt-1">Your campus‑friendly e‑commerce</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-2">
          {items.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={classNames(
                'rounded-xl px-3 py-2 text-sm font-medium',
                page === key ? 'bg-indigo-600 text-white' : 'hover:bg-gray-100'
              )}
            >
              {label || key}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {!session ? (
            <>
              <Button variant="ghost" onClick={() => setPage(PAGES.LOGIN)}>Login</Button>
              <Button onClick={() => setPage(PAGES.REGISTER)}>Sign up</Button>
            </>
          ) : (
            <>
              <span className="hidden sm:inline text-sm text-gray-700">Hi, <b>{session.fullName.split(' ')[0]}</b></span>
              <Button variant="ghost" onClick={onLogout}>Logout</Button>
            </>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      <div className="md:hidden border-t px-2 pb-2 flex flex-wrap gap-2 bg-white">
        {['Home','Products','Orders','Wishlist','Comments & Reviews','Customer Care','Reporting','About Us','Contact Us'].map((name) => (
          <button key={name} onClick={() => setPage(name)} className={classNames('rounded-xl px-3 py-2 text-sm', page===name?'bg-indigo-600 text-white':'bg-gray-50')}>
            {name}
          </button>
        ))}
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-gray-600 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p>© {new Date().getFullYear()} E‑Shop • Demo portal for Assignment 3</p>
        <p>
          <a className="hover:underline" href="#" onClick={(e)=>e.preventDefault()}>Terms</a>
          {' • '}
          <a className="hover:underline" href="#" onClick={(e)=>e.preventDefault()}>Privacy</a>
          {' • '}
          <a className="hover:underline" href="#" onClick={(e)=>e.preventDefault()}>Help</a>
        </p>
      </div>
    </footer>
  );
}

// ---------- Pages ----------
function Home({ setPage }) {
  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <Card title="Welcome to E‑Shop" className="md:col-span-2">
        <p className="text-gray-700 leading-relaxed">
          This is a lightweight e‑commerce demo built with React and Tailwind. It includes navigation across the whole site
          (Home, Product Items, Contact Us, About Us), form validation for User Registration & Login, and pages for Orders,
          Wishlist, Comments & Reviews, Customer Care, and Reporting options — matching your assignment checklist.
        </p>
      </Card>

      <Card title="Get Started">
        <div className="space-y-3">
          <p>Create an account to add items to wishlist, place orders, and write reviews.</p>
          <div className="flex gap-2">
            <Button onClick={() => setPage('Register')}>Register</Button>
            <Button variant="ghost" onClick={() => setPage('Login')}>Login</Button>
          </div>
        </div>
      </Card>

      <Card title="Browse Products">
        <div className="space-y-3">
          <p>Explore a few sample tech accessories and try the interactions.</p>
          <Button onClick={() => setPage('Products')}>View Product Items</Button>
        </div>
      </Card>
    </div>
  );
}

function Products({ products, onAddWishlist, onBuy }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map(p => (
        <Card key={p.id} className="relative" title={p.name}
          footer={
            <div className="flex items-center justify-between">
              <Button variant="ghost" onClick={() => onAddWishlist(p)}>Add to Wishlist</Button>
              <Button onClick={() => onBuy(p)}>Buy Now</Button>
            </div>
          }
        >
          <div className="text-sm text-gray-600 space-y-1">
            <p>Product ID: <b>{p.id}</b></p>
            <p>Rating: ⭐ {p.rating}</p>
            <p className="text-lg font-semibold">₹ {p.price.toLocaleString('en-IN')}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Register({ onRegistered }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (fullName.trim().length < 3) e.fullName = 'Enter your full name (min 3 characters).';
    if (!emailRe.test(email)) e.email = 'Enter a valid email address.';
    if (!phoneRe.test(phone)) e.phone = 'Enter a valid phone (10–15 digits).';
    if (!strongPwRe.test(password)) e.password = 'Password must be 8+ chars with upper, lower and a number.';
    if (confirm !== password) e.confirm = 'Passwords do not match.';
    if (!agree) e.agree = 'You must accept Terms & Privacy.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function submit(e) {
    e.preventDefault();
    if (!validate()) return;
    const user = { id: `U${Date.now()}`, fullName, email, phone };
    onRegistered(user);
  }

  return (
    <div className="max-w-xl mx-auto">
      <Card title="User Registration">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="fn">Full Name</Label>
            <Input id="fn" value={fullName} onChange={(e)=>setFullName(e.target.value)} placeholder="e.g., Priya Sharma"/>
            {errors.fullName && <p className="mt-1 text-sm text-rose-600">{errors.fullName}</p>}
          </div>
          <div>
            <Label htmlFor="em">Email</Label>
            <Input id="em" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com"/>
            {errors.email && <p className="mt-1 text-sm text-rose-600">{errors.email}</p>}
          </div>
          <div>
            <Label htmlFor="ph">Phone</Label>
            <Input id="ph" type="tel" value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="+91XXXXXXXXXX"/>
            {errors.phone && <p className="mt-1 text-sm text-rose-600">{errors.phone}</p>}
          </div>
          <div>
            <Label htmlFor="pw">Password</Label>
            <Input id="pw" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="••••••••"/>
            {errors.password && <p className="mt-1 text-sm text-rose-600">{errors.password}</p>}
          </div>
          <div>
            <Label htmlFor="cf">Confirm Password</Label>
            <Input id="cf" type="password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} placeholder="Repeat password"/>
            {errors.confirm && <p className="mt-1 text-sm text-rose-600">{errors.confirm}</p>}
          </div>
          <div className="flex items-center gap-2">
            <input id="agree" type="checkbox" checked={agree} onChange={(e)=>setAgree(e.target.checked)} className="h-4 w-4"/>
            <label htmlFor="agree" className="text-sm text-gray-700">I accept the <a className="underline" href="#" onClick={(e)=>e.preventDefault()}>Terms</a> & <a className="underline" href="#" onClick={(e)=>e.preventDefault()}>Privacy</a>.</label>
          </div>
          {errors.agree && <p className="-mt-2 text-sm text-rose-600">{errors.agree}</p>}
          <div className="pt-2">
            <Button type="submit">Create Account</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function Login({ users, onLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  function submit(e) {
    e.preventDefault();
    const e2 = {};
    if (!emailRe.test(email)) e2.email = 'Enter a valid email.';
    if (password.length < 1) e2.password = 'Password is required.';
    setErrors(e2);
    if (Object.keys(e2).length) return;
    // Demo auth: any registered email can login regardless of pw (since no backend). Real apps verify pw.
    const user = users.find(u => u.email === email);
    if (!user) {
      alert('No account found. Please register first.');
      return;
    }
    onLoggedIn(user);
  }

  return (
    <div className="max-w-md mx-auto">
      <Card title="Login">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="lem">Email</Label>
            <Input id="lem" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com"/>
            {errors.email && <p className="mt-1 text-sm text-rose-600">{errors.email}</p>}
          </div>
          <div>
            <Label htmlFor="lpw">Password</Label>
            <Input id="lpw" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="••••••••"/>
            {errors.password && <p className="mt-1 text-sm text-rose-600">{errors.password}</p>}
          </div>
          <div className="pt-2">
            <Button type="submit">Sign In</Button>
          </div>
        </form>
      </Card>
      <p className="text-xs text-gray-500 mt-2">Note: Password check is mocked for the assignment (no backend). In production, verify hashes server‑side.</p>
    </div>
  );
}

function Orders({ orders }) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Your Orders</h2>
      {orders.length === 0 ? (
        <Card>
          <p className="text-gray-600">No orders yet. Buy something from Products.</p>
        </Card>
      ) : (
        <div className="grid gap-3">
          {orders.map(o => (
            <Card key={o.id}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="font-semibold">{o.name}</p>
                  <p className="text-sm text-gray-600">Order ID: {o.id} • Product ID: {o.productId}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹ {o.price.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-500">{new Date(o.date).toLocaleString()}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function Wishlist({ wishlist, onRemove }) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Wishlist</h2>
      {wishlist.length === 0 ? (
        <Card>
          <p className="text-gray-600">Your wishlist is empty.</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map(w => (
            <Card key={w.id} title={w.name}
              footer={<Button variant="danger" onClick={() => onRemove(w.id)}>Remove</Button>}
            >
              <p className="text-sm text-gray-600">Product ID: {w.id}</p>
              <p className="text-lg font-semibold">₹ {w.price.toLocaleString('en-IN')}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function Reviews({ products, reviews, session, onAdd }) {
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!session) return alert('Please login to write a review.');
    if (!comment.trim()) return alert('Write a brief comment.');
    const r = { id: `R${Date.now()}`, productId, rating: Number(rating), comment: comment.trim(), author: session.fullName, date: new Date().toISOString() };
    onAdd(r);
    setComment('');
    setRating(5);
  }

  const grouped = useMemo(() => {
    const map = {};
    for (const r of reviews) {
      (map[r.productId] ||= []).push(r);
    }
    return map;
  }, [reviews]);

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card title="Write a Comment / Review">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="prod">Product</Label>
            <select id="prod" value={productId} onChange={(e)=>setProductId(e.target.value)} className="w-full rounded-2xl border px-3 py-2">
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <Label htmlFor="rat">Rating</Label>
            <input id="rat" type="range" min="1" max="5" value={rating} onChange={(e)=>setRating(e.target.value)} className="w-full"/>
            <p className="text-sm text-gray-600">Selected: {rating} ⭐</p>
          </div>
          <div>
            <Label htmlFor="cmt">Comment</Label>
            <TextArea id="cmt" value={comment} onChange={(e)=>setComment(e.target.value)} placeholder="Share your experience…" />
          </div>
          <Button type="submit">Post Review</Button>
        </form>
      </Card>

      <Card title="Recent Reviews">
        {reviews.length === 0 ? (
          <p className="text-gray-600">No reviews yet.</p>
        ) : (
          <div className="space-y-4">
            {reviews.map(r => (
              <div key={r.id} className="rounded-2xl border p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{products.find(p=>p.id===r.productId)?.name || r.productId}</p>
                  <p className="text-sm">⭐ {r.rating}</p>
                </div>
                <p className="mt-1 text-gray-700">{r.comment}</p>
                <p className="mt-2 text-xs text-gray-500">By {r.author} on {new Date(r.date).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="lg:col-span-2" title="Reviews by Product">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(p => (
            <div key={p.id} className="rounded-2xl border p-4">
              <p className="font-semibold">{p.name}</p>
              {grouped[p.id]?.length ? (
                <ul className="mt-2 list-disc pl-5 space-y-1">
                  {grouped[p.id].map(g => (
                    <li key={g.id} className="text-sm text-gray-700">{g.comment} <span className="text-xs text-gray-500">— {g.author} ({g.rating}⭐)</span></li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500 mt-2">No comments yet.</p>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function CustomerCare({ session }) {
  const [category, setCategory] = useState('Order Issue');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState(session?.email || '');
  const [errors, setErrors] = useState({});

  function submit(e) {
    e.preventDefault();
    const e2 = {};
    if (!subject.trim()) e2.subject = 'Please enter a short subject.';
    if (!message.trim()) e2.message = 'Please describe your issue.';
    if (!emailRe.test(email)) e2.email = 'Enter a valid email so we can reply.';
    setErrors(e2);
    if (Object.keys(e2).length) return;
    alert('Customer Care ticket submitted! We will contact you at your email.');
    setSubject(''); setMessage('');
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card title="Customer Care">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="cat">Category</Label>
            <select id="cat" value={category} onChange={e=>setCategory(e.target.value)} className="w-full rounded-2xl border px-3 py-2">
              {['Order Issue','Payment & Refund','Account/Login','Product Query','Other'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <Label htmlFor="sub">Subject</Label>
            <Input id="sub" value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Short summary"/>
            {errors.subject && <p className="mt-1 text-sm text-rose-600">{errors.subject}</p>}
          </div>
          <div>
            <Label htmlFor="msg">Message</Label>
            <TextArea id="msg" rows={6} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Describe the problem in detail…"/>
            {errors.message && <p className="mt-1 text-sm text-rose-600">{errors.message}</p>}
          </div>
          <div>
            <Label htmlFor="cem">Reply‑to Email</Label>
            <Input id="cem" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
            {errors.email && <p className="mt-1 text-sm text-rose-600">{errors.email}</p>}
          </div>
          <Button type="submit">Submit Ticket</Button>
        </form>
      </Card>
    </div>
  );
}

function Reporting() {
  const [type, setType] = useState('Bug');
  const [opts, setOpts] = useState({ screenshots: false, includeLogs: false, urgent: false });
  const [desc, setDesc] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!desc.trim()) return alert('Please add a short description.');
    alert(`Report submitted (type: ${type}). Thank you!`);
    setDesc('');
    setOpts({ screenshots: false, includeLogs: false, urgent: false });
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card title="Reporting Options">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="rtype">Report Type</Label>
            <select id="rtype" value={type} onChange={e=>setType(e.target.value)} className="w-full rounded-2xl border px-3 py-2">
              {['Bug','Abuse/Spam','Return/Refund','Feature Request','Other'].map(x => <option key={x}>{x}</option>)}
            </select>
          </div>

          <fieldset className="border rounded-2xl p-4">
            <legend className="text-sm font-semibold">Options</legend>
            <div className="mt-2 grid sm:grid-cols-3 gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={opts.screenshots} onChange={e=>setOpts({...opts, screenshots: e.target.checked})} /> Include screenshots
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={opts.includeLogs} onChange={e=>setOpts({...opts, includeLogs: e.target.checked})} /> Include console logs
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={opts.urgent} onChange={e=>setOpts({...opts, urgent: e.target.checked})} /> Mark urgent
              </label>
            </div>
          </fieldset>

          <div>
            <Label htmlFor="rdesc">Description</Label>
            <TextArea id="rdesc" rows={6} value={desc} onChange={e=>setDesc(e.target.value)} placeholder="What happened? Steps to reproduce…"/>
          </div>

          <Button type="submit">Submit Report</Button>
        </form>
      </Card>
    </div>
  );
}

function About() {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card title="About Us">
        <p className="text-gray-700 leading-relaxed">
          E‑Shop is a demo portal inspired by popular marketplaces like Flipkart and Amazon. It showcases UI navigation,
          input validation, list displays, and support flows that are typical in modern e‑commerce.
        </p>
      </Card>
      <Card title="Our Mission">
        <p className="text-gray-700 leading-relaxed">
          Make online shopping accessible and intuitive for students and first‑time buyers. This project is built with a
          clean, responsive UI to serve as a learnable template.
        </p>
      </Card>
    </div>
  );
}

function Contact() {
  return (
    <div className="max-w-3xl mx-auto">
      <Card title="Contact Us">
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div className="rounded-2xl border p-4">
            <p className="font-semibold">Customer Support</p>
            <p className="text-gray-600">support@eshop.example</p>
            <p className="text-gray-600">+91 98765 43210</p>
          </div>
          <div className="rounded-2xl border p-4">
            <p className="font-semibold">Address</p>
            <p className="text-gray-600">123, Tech Park Road, Chennai, TN 600042</p>
          </div>
          <div className="rounded-2xl border p-4">
            <p className="font-semibold">Business Hours</p>
            <p className="text-gray-600">Mon–Sat: 9:00–18:00 IST</p>
          </div>
          <div className="rounded-2xl border p-4">
            <p className="font-semibold">Social</p>
            <p className="text-gray-600">@eshop_demo on X/Instagram</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
