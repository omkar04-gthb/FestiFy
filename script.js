import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut }
  from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDRLIY_EoHBpC9IPSk22-Z-Mshapprov9U",
  authDomain: "festify-9d43a.firebaseapp.com",
  projectId: "festify-9d43a",
  storageBucket: "festify-9d43a.firebasestorage.app",
  messagingSenderId: "74673014932",
  appId: "1:74673014932:web:ef07f7882a8c2c2f5a0c81"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ===== AUTH =====
window.register = function() {
  const email = document.getElementById("regEmail")?.value;
  const password = document.getElementById("regPassword")?.value;
  const role = window.selectedRole || 'user';
  if (!email || !password) { showToast("⚠️ All fields required!"); return; }
  createUserWithEmailAndPassword(auth, email, password)
    .then(() => { localStorage.setItem('festifyRole', role); showToast("🎉 Registration Successful!"); setTimeout(() => window.location.href = "dashboard.html", 1500); })
    .catch(e => showToast("❌ " + e.message));
};

window.login = function() {
  const email = document.getElementById("email")?.value;
  const password = document.getElementById("password")?.value;
  const role = window.selectedRole || 'user';

  if (!email || !password) {
    shakeForm('loginForm', '⚠️ Please fill all fields!');
    return;
  }

  signInWithEmailAndPassword(auth, email, password)
    .then(() => {
      // Success — green flash animation
      const form = document.getElementById('loginForm');
      const container = document.querySelector('.auth-container');
      if(container){ container.classList.add('success-flash'); setTimeout(()=>container.classList.remove('success-flash'),600); }
      localStorage.setItem('festifyRole', role);
      showToast("🚀 Login Successful!");
      setTimeout(() => window.location.href = "dashboard.html", 1500);
    })
    .catch(e => {
      // Wrong password / wrong email — shake + red
      let msg = '❌ Wrong email or password!';
      if(e.code === 'auth/user-not-found') msg = '❌ No account found!';
      else if(e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') msg = '❌ Wrong password!';
      else if(e.code === 'auth/invalid-email') msg = '❌ Invalid email format!';
      else if(e.code === 'auth/too-many-requests') msg = '⛔ Too many attempts. Try later!';
      shakeForm('loginForm', msg);
    });
};

window.shakeForm = function(formId, message) {
  const form = document.getElementById(formId);
  const container = document.querySelector('.auth-container');
  const inputs = form ? form.querySelectorAll('.input-group') : [];

  // Red border on inputs
  inputs.forEach(inp => {
    inp.classList.add('input-error');
    setTimeout(() => inp.classList.remove('input-error'), 1500);
  });

  // Shake the container
  if(container){
    container.classList.remove('shake');
    void container.offsetWidth; // reflow to restart animation
    container.classList.add('shake');
    setTimeout(() => container.classList.remove('shake'), 600);
  }

  showToast(message);
};

onAuthStateChanged(auth, (user) => {
  if (window.location.pathname.includes("dashboard.html")) {
    if (user) {
      const initial = user.email.charAt(0).toUpperCase();
      ['userInitial','profileAvatar'].forEach(id => { const el = document.getElementById(id); if(el) el.textContent = initial; });
      const pe = document.getElementById('profileEmail'); if(pe) pe.textContent = user.email;
      showSection("category");
    } else { window.location.href = "index.html"; }
  }
});

window.logout = function() {
  signOut(auth).then(() => { localStorage.removeItem('festifyRole'); showToast("👋 Logged Out!"); setTimeout(() => window.location.href = "index.html", 1500); }).catch(e => showToast("❌ " + e.message));
};

// ===== SECTION =====
window.showSection = function(sectionId) {
  document.querySelectorAll(".section").forEach(s => s.style.display = "none");
  const sec = document.getElementById(sectionId); if(sec) sec.style.display = "block";
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  const btn = document.querySelector(`.nav-btn[data-section="${sectionId}"]`); if(btn) btn.classList.add("active");
  if (sectionId === "cart") renderCart();
  if (sectionId === "orders") renderOrders();
  if (sectionId === "wishlist") renderWishlist();
};

// ===== WISHLIST =====
window.getWishlist = function() { return JSON.parse(localStorage.getItem('festifyWishlist') || '[]'); };
window.saveWishlist = function(w) { localStorage.setItem('festifyWishlist', JSON.stringify(w)); };

window.toggleWishlist = function(key, name, price, emoji, btn) {
  let w = getWishlist();
  const idx = w.findIndex(i => i.key === key);
  if (idx >= 0) {
    w.splice(idx, 1);
    showToast('💔 Removed from wishlist');
    if(btn) { btn.textContent = '🤍'; btn.classList.remove('wishlisted'); }
  } else {
    w.push({ key, name, price, emoji });
    showToast('💖 Added to wishlist!');
    if(btn) { btn.textContent = '❤️'; btn.classList.add('wishlisted'); }
  }
  saveWishlist(w);
  updateWishlistBadge();
};

window.isWishlisted = function(key) { return getWishlist().some(i => i.key === key); };

window.updateWishlistBadge = function() {
  const w = getWishlist();
  const el = document.getElementById('wishlistCount');
  if(el){ el.textContent = w.length; el.style.display = w.length > 0 ? 'flex' : 'none'; }
};

window.renderWishlist = function() {
  const container = document.getElementById('wishlistItems'); if(!container) return;
  const w = getWishlist();
  if(!w.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">💖</div><p>No wishlist items yet!</p><p class="empty-sub">Tap ❤️ on any event card to save it</p><button class="outline-btn" onclick="showSection('category')">Browse Events</button></div>`;
    return;
  }
  container.innerHTML = w.map(item => `
    <div class="wishlist-card" id="wcard-${item.key}">
      <div class="wishlist-emoji">${item.emoji}</div>
      <div class="wishlist-info">
        <p class="wishlist-name">${item.name}</p>
        <p class="wishlist-price">₹${Number(item.price).toLocaleString('en-IN')}</p>
      </div>
      <div class="wishlist-actions">
        <button class="wl-cart-btn" onclick="addToCart('${item.name}',${item.price});showToast('🛒 Added to cart!')">🛒 Add</button>
        <button class="wl-remove-btn" onclick="removeFromWishlist('${item.key}')">🗑️</button>
      </div>
    </div>`).join('');
};

window.removeFromWishlist = function(key) {
  let w = getWishlist();
  w = w.filter(i => i.key !== key);
  saveWishlist(w);
  updateWishlistBadge();
  renderWishlist();
  // update heart btn on card if visible
  const heartBtn = document.querySelector(`[data-wishkey="${key}"]`);
  if(heartBtn){ heartBtn.textContent='🤍'; heartBtn.classList.remove('wishlisted'); }
  showToast('💔 Removed from wishlist');
};

// ===== CART =====
window.getCart = function() { return JSON.parse(localStorage.getItem("festifyCart") || "[]"); };

window.addToCart = function(eventName, price) {
  const cart = getCart();
  cart.push({ eventName, price });
  localStorage.setItem("festifyCart", JSON.stringify(cart));
  updateCartBadge();
  showToast("🛒 " + eventName + " added to cart!");
};

window.updateCartBadge = function() {
  const cart = getCart();
  const el = document.getElementById("cartCount"); if(el){ el.textContent=cart.length; el.style.display=cart.length>0?'flex':'none'; }
};

function renderCart() {
  const c = document.getElementById("cartItems"); if (!c) return;
  const cart = getCart();
  c.innerHTML = "";
  if (!cart.length) {
    c.innerHTML = `<div class="empty-state"><div class="empty-icon">🛒</div><p>Your Cart is Empty</p><p class="empty-sub">Add some events!</p><button class="outline-btn" onclick="showSection('category')">Browse Events</button></div>`;
    return;
  }
  let total = 0;
  cart.forEach((item, i) => {
    total += Number(item.price);
    c.innerHTML += `<div class="cart-item"><div class="cart-item-info"><p class="cart-item-name">🎪 ${item.eventName}</p><p class="cart-item-price">₹${Number(item.price).toLocaleString('en-IN')}</p></div><button class="remove-btn" onclick="removeFromCart(${i})">Remove</button></div>`;
  });
  c.innerHTML += `<div class="cart-total"><span>Total Amount</span><span class="cart-total-amount">₹${total.toLocaleString('en-IN')}</span></div>
    <button class="place-order-btn" onclick="openCartPayment()">💳 Proceed to Payment</button>`;
}

window.removeFromCart = function(i) {
  const cart = getCart(); cart.splice(i,1); localStorage.setItem("festifyCart",JSON.stringify(cart)); updateCartBadge(); renderCart(); showToast("🗑️ Removed");
};

// ===== PAYMENT =====
window.openCartPayment = function() {
  const cart = getCart(); if(!cart.length) return;
  const total = cart.reduce((s,i)=>s+Number(i.price),0);
  buildPaymentSheet(cart, total, null);
};

window.openPayment = function(key) {
  const ev = window._evData ? window._evData[key] : null; if(!ev) return;
  closeModal();
  buildPaymentSheet([{eventName:ev.name, price:ev.price}], ev.price, key);
};

function buildPaymentSheet(items, total, evKey) {
  const sheet = document.getElementById('paymentSheet');
  sheet.innerHTML = `
    <div class="payment-header"><h3 class="payment-title">💳 Choose Payment</h3><button class="modal-close" onclick="closePayment()" style="position:static;margin-left:auto;">✕</button></div>
    <div class="payment-summary"><span>${items.length===1?items[0].eventName:'🛒 '+items.length+' Events'}</span><span class="pay-amount">₹${total.toLocaleString('en-IN')}</span></div>
    <div class="pay-methods">
      <div class="pay-method" onclick="selectPayMethod(this,'upi')"><span class="pay-method-icon">📱</span><div><p class="pay-method-name">UPI Payment</p><p class="pay-method-sub">GPay, PhonePe, Paytm</p></div><span class="pay-radio"></span></div>
      <div class="pay-method" onclick="selectPayMethod(this,'card')"><span class="pay-method-icon">💳</span><div><p class="pay-method-name">Credit / Debit Card</p><p class="pay-method-sub">Visa, Mastercard, RuPay</p></div><span class="pay-radio"></span></div>
      <div class="pay-method" onclick="selectPayMethod(this,'netbanking')"><span class="pay-method-icon">🏦</span><div><p class="pay-method-name">Net Banking</p><p class="pay-method-sub">All major Indian banks</p></div><span class="pay-radio"></span></div>
      <div class="pay-method" onclick="selectPayMethod(this,'cod')"><span class="pay-method-icon">💵</span><div><p class="pay-method-name">Cash on Delivery</p><p class="pay-method-sub">Pay when team arrives</p></div><span class="pay-radio"></span></div>
    </div>
    <div id="payDetails" style="margin-top:16px;"></div>
    <button class="modal-add-btn" onclick="confirmPaymentFinal()">Confirm & Book 🎉</button>`;
  window._pendingPayItems = items;
  window._pendingPayTotal = total;
  window._pendingPayKey = evKey;
  window._payMethod = null;
  document.getElementById('paymentModal').classList.add('open');
}

window.selectPayMethod = function(el, method) {
  document.querySelectorAll('.pay-method').forEach(m=>m.classList.remove('selected'));
  el.classList.add('selected'); window._payMethod = method;
  const det = document.getElementById('payDetails'); if(!det) return;
  if(method==='upi') det.innerHTML=`<div class="pay-input-wrap"><span>📱</span><input type="text" placeholder="Enter UPI ID (e.g. name@upi)" class="pay-input"></div>`;
  else if(method==='card') det.innerHTML=`<div class="pay-input-wrap"><span>💳</span><input type="text" placeholder="Card Number" class="pay-input"></div><div class="pay-row"><div class="pay-input-wrap"><span>📅</span><input type="text" placeholder="MM/YY" class="pay-input sm"></div><div class="pay-input-wrap"><span>🔒</span><input type="text" placeholder="CVV" class="pay-input sm" maxlength="3"></div></div>`;
  else if(method==='netbanking') det.innerHTML=`<div class="pay-input-wrap"><span>🏦</span><select class="pay-input"><option>Select Bank</option><option>SBI</option><option>HDFC</option><option>ICICI</option><option>Axis</option><option>Kotak</option><option>PNB</option><option>BOB</option></select></div>`;
  else if(method==='cod') det.innerHTML=`<div class="cod-info"><span>💵</span><div><p style="font-weight:600;color:white">Cash on Delivery</p><p style="font-size:12px;color:var(--text-muted);margin-top:4px">Pay ₹${(window._pendingPayTotal||0).toLocaleString('en-IN')} when our team arrives</p></div></div>`;
};

window.confirmPaymentFinal = function() {
  if(!window._payMethod){ showToast('⚠️ Select a payment method'); return; }
  const methodLabels={upi:'UPI Payment',card:'Card Payment',netbanking:'Net Banking',cod:'Cash on Delivery'};
  const orders = JSON.parse(localStorage.getItem('festifyOrders')||'[]');
  const newOrder = {
    id:'FES'+Date.now(),
    items:[...(window._pendingPayItems||[])],
    total:window._pendingPayTotal,
    date:new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'2-digit'}),
    time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true}),
    status:'confirmed',
    payMethod:methodLabels[window._payMethod],
    isCOD:window._payMethod==='cod',
    cancelled:false
  };
  orders.unshift(newOrder);
  localStorage.setItem('festifyOrders',JSON.stringify(orders));
  // clear cart
  localStorage.removeItem('festifyCart'); updateCartBadge();
  closePayment();
  showToast('🎉 Booking Confirmed!');
  setTimeout(()=>showSection('orders'),1200);
};

window.closePayment = function() { document.getElementById('paymentModal').classList.remove('open'); };

// ===== ORDERS — Full Timeline + Status + Cancel + GPS =====
window.renderOrders = function() {
  const container = document.getElementById('ordersList'); if(!container) return;
  const orders = JSON.parse(localStorage.getItem('festifyOrders')||'[]');
  if(!orders.length) {
    container.innerHTML=`<div class="empty-state"><div class="empty-icon">📦</div><p>No orders yet!</p><p class="empty-sub">Place your first booking</p><button class="outline-btn" onclick="showSection('category')">Browse Events</button></div>`;
    return;
  }

  container.innerHTML = orders.map((order, oi) => {
    if(order.cancelled) {
      return `<div class="order-card cancelled-card">
        <div class="cancelled-banner">❌ Order Cancelled</div>
        <div class="order-card-header">
          <div><p class="order-id">#${order.id}</p><p class="order-items">${order.items.map(i=>i.eventName).join(', ')}</p></div>
          <div style="text-align:right"><p class="order-total" style="text-decoration:line-through;opacity:0.5">₹${order.total.toLocaleString('en-IN')}</p><span class="status-chip cancelled">Cancelled</span></div>
        </div>
      </div>`;
    }

    // simulate step progress — newest order = step 1, older = completed
    const elapsedMins = (Date.now() - (order.createdAt || Date.now() - oi*180000)) / 60000;
    let currentStep = 0;
    if(elapsedMins > 2)   currentStep = 1;
    if(elapsedMins > 10)  currentStep = 2;
    if(elapsedMins > 30)  currentStep = 3;
    if(elapsedMins > 90)  currentStep = 4;
    if(oi > 0) currentStep = 4; // older orders = completed

    const isCompleted = currentStep >= 4;
    const statusLabels = ['Place Order','Confirm Order','Pick Items','On The Way','Order Completed'];
    const statusLabel = statusLabels[currentStep];
    const statusColor = isCompleted ? '#10b981' : '#f59e0b';

    // All 5 steps happen on the SAME day (as per user's note)
    const d = order.date || 'Today';
    const t = order.time || '10:00 AM';

    const steps = [
      {
        icon:'📋', label:'Place Order', color:'#10b981',
        desc:'Your event booking has been placed.',
        time: t,
        done: currentStep >= 0
      },
      {
        icon:'✅', label:'Confirm Order', color:'#10b981',
        desc:'Festify team has confirmed your booking.',
        time: bumpTime(t, 15),
        done: currentStep >= 1
      },
      {
        icon:'📦', label:'Pick Items', color: currentStep>=2?'#10b981':'#64748b',
        desc:'Vendors picking up décor, catering & equipment.',
        time: bumpTime(t, 60),
        done: currentStep >= 2
      },
      {
        icon:'🚗', label:'Arrive / On The Way', color: currentStep>=3?'#f59e0b':'#64748b',
        desc: order.isCOD
          ? 'Team on the way! Keep ₹'+order.total.toLocaleString('en-IN')+' ready for COD.'
          : 'Our event team is on the way to your venue.',
        time: bumpTime(t, 120),
        done: currentStep >= 3
      },
      {
        icon:'🎊', label:'Order Completed', color: currentStep>=4?'#10b981':'#64748b',
        desc:'Event successfully completed! We hope you loved it ❤️',
        time: bumpTime(t, 300),
        done: currentStep >= 4
      },
    ];

    return `<div class="order-card" id="order-${order.id}">

      <!-- Header -->
      <div class="order-card-header">
        <div>
          <p class="order-id">#${order.id}</p>
          <p class="order-items">${order.items.map(i=>i.eventName).join(', ')}</p>
          <p style="font-size:11px;color:var(--text-muted);margin-top:3px">📅 ${d}</p>
        </div>
        <div style="text-align:right">
          <p class="order-total">₹${order.total.toLocaleString('en-IN')}</p>
          <span class="pay-chip ${order.isCOD?'cod-chip':''}">${order.payMethod}</span><br>
          <span class="status-chip ${isCompleted?'completed':'active'}"
            style="background:${statusColor}22;border-color:${statusColor};color:${statusColor}">
            ${statusLabel}
          </span>
        </div>
      </div>

      <!-- Progress Bar -->
      <div class="order-progress-wrap">
        <div class="order-progress-bar">
          <div class="order-progress-fill" style="width:${(currentStep/4)*100}%;background:linear-gradient(90deg,#6c3de8,#10b981)"></div>
        </div>
        <p class="order-progress-label">${Math.round((currentStep/4)*100)}% Complete</p>
      </div>

      <!-- DATE BADGE -->
      <div class="timeline-date-badge">📅 ${d} — All updates on this day</div>

      <!-- SAME-DAY VERTICAL TIMELINE -->
      <div class="same-day-timeline">
        ${steps.map((step, si) => `
          <div class="sdtl-row ${step.done?'done':'pending'} ${si===currentStep&&!isCompleted?'active':''}">
            <div class="sdtl-left">
              <div class="sdtl-dot ${step.done?'sdtl-done':''} ${si===currentStep&&!isCompleted?'sdtl-active':''}">
                ${step.done ? '✓' : step.icon}
              </div>
              ${si < steps.length-1 ? `<div class="sdtl-line ${step.done?'sdtl-line-done':''}"></div>` : ''}
            </div>
            <div class="sdtl-content">
              <div class="sdtl-top">
                <p class="sdtl-label">${step.label}</p>
                <span class="sdtl-time">${step.time}</span>
              </div>
              <p class="sdtl-desc">${step.desc}</p>
            </div>
          </div>`).join('')}
      </div>

      <!-- Action Buttons -->
      <div class="order-actions">
        <button class="order-action-btn gps-btn" onclick="openGPS('${order.id}','${order.items[0]?.eventName||'Event'}')">🗺️ Show GPS</button>
        ${!isCompleted
          ? `<button class="order-action-btn cancel-btn" onclick="cancelOrder('${order.id}',${oi})">❌ Cancel Order</button>`
          : `<button class="order-action-btn done-btn" disabled>✅ Completed</button>`}
      </div>
    </div>`;
  }).join('');
};

window.toggleTimeline = function(orderId) {
  const tl = document.getElementById('timeline-'+orderId);
  if(!tl) return;
  const isOpen = tl.style.display !== 'none';
  tl.style.display = isOpen ? 'none' : 'block';
  tl.style.animation = 'sectionIn 0.3s ease';
};

window.cancelOrder = function(orderId, idx) {
  const orders = JSON.parse(localStorage.getItem('festifyOrders')||'[]');
  const orderIdx = orders.findIndex(o => o.id === orderId);
  if(orderIdx < 0) return;
  if(!confirm('Cancel this order? This cannot be undone.')) return;
  orders[orderIdx].cancelled = true;
  localStorage.setItem('festifyOrders', JSON.stringify(orders));
  showToast('❌ Order cancelled successfully');
  renderOrders();
};

// ===== GPS MAP =====
window.openGPS = function(orderId, eventName) {
  const modal = document.getElementById('gpsModal');
  document.getElementById('gpsEventName').textContent = eventName;
  modal.classList.add('open');
  setTimeout(() => initMap(orderId), 300);
};

window.closeGPS = function() {
  document.getElementById('gpsModal').classList.remove('open');
  if(window._gpsInterval) clearInterval(window._gpsInterval);
  if(window._gpsMap) { window._gpsMap.remove(); window._gpsMap = null; }
};

window.initMap = function(orderId) {
  if(window._gpsMap) { window._gpsMap.remove(); window._gpsMap = null; }
  if(window._gpsInterval) clearInterval(window._gpsInterval);

  const mapEl = document.getElementById('gpsMapContainer');
  mapEl.innerHTML = '';

  // Pune coordinates (since user is in Pune)
  const destination = [18.5204, 73.8567]; // Pune center
  // Driver starts ~3km away
  let driverPos = [18.5380, 73.8720];

  const map = L.map('gpsMapContainer', { zoomControl: true }).setView([18.529, 73.864], 14);
  window._gpsMap = map;

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap', maxZoom: 18
  }).addTo(map);

  // Destination marker (your venue)
  const destIcon = L.divIcon({ html: '<div class="map-dest-pin">📍<span>Venue</span></div>', className:'', iconSize:[60,40] });
  L.marker(destination, {icon: destIcon}).addTo(map);

  // Driver marker
  const driverIcon = L.divIcon({ html: '<div class="map-driver-pin">🚗</div>', className:'', iconSize:[36,36] });
  const driverMarker = L.marker(driverPos, {icon: driverIcon}).addTo(map);

  // Route line
  const routeLine = L.polyline([driverPos, destination], {color:'#6c3de8', weight:4, dashArray:'8,4', opacity:0.8}).addTo(map);

  // Animate driver moving toward destination
  let step = 0;
  const totalSteps = 40;
  const latStep = (destination[0] - driverPos[0]) / totalSteps;
  const lngStep = (destination[1] - driverPos[1]) / totalSteps;

  function updateETADisplay() {
    const remaining = totalSteps - step;
    const km = (remaining * 0.08).toFixed(1);
    const mins = Math.ceil(remaining * 0.5);
    document.getElementById('gpsETA').textContent = mins + ' mins';
    document.getElementById('gpsDistance').textContent = km + ' km away';
    if(remaining <= 0) {
      document.getElementById('gpsStatus').textContent = '🎉 Team has arrived!';
      document.getElementById('gpsETA').textContent = 'Arrived';
      document.getElementById('gpsDistance').textContent = '0 km';
    }
  }

  updateETADisplay();

  window._gpsInterval = setInterval(() => {
    if(step >= totalSteps) { clearInterval(window._gpsInterval); return; }
    step++;
    driverPos = [driverPos[0] + latStep, driverPos[1] + lngStep];
    driverMarker.setLatLng(driverPos);
    routeLine.setLatLngs([driverPos, destination]);
    updateETADisplay();
  }, 800);
};

// ===== HELPERS =====
function bumpTime(t, mins) {
  try {
    if(!t) return '';
    const cleaned = t.replace(/\s?(am|pm)/i, '').trim();
    const isPM = /pm/i.test(t); const isAM = /am/i.test(t);
    const [hStr,mStr] = cleaned.split(':');
    let h = parseInt(hStr), m = parseInt(mStr)||0;
    if(isPM && h!==12) h+=12; if(isAM && h===12) h=0;
    let total = h*60 + m + mins;
    const nh=Math.floor(total/60)%24, nm=total%60;
    const ap=nh>=12?'PM':'AM', dh=nh%12||12;
    return dh+':'+(nm<10?'0':'')+nm+' '+ap;
  } catch(e){ return t||''; }
}

function nextDay(dateStr, offset=1) {
  try {
    const months={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
    const parts = dateStr.split(' ');
    if(parts.length===3){
      const d=new Date(2000+parseInt(parts[2]),months[parts[1]]||0,parseInt(parts[0])+offset);
      return d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'2-digit'});
    }
    return dateStr;
  } catch(e){ return dateStr; }
}

window.showToast = function(msg) {
  const t = document.getElementById("toast"); if(!t){alert(msg);return;}
  t.textContent = msg; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),3000);
};

document.addEventListener("DOMContentLoaded", () => { updateCartBadge(); updateWishlistBadge(); });
