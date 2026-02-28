// 상품 데이터
const products = [
  { id: 1, name: '문화상품권 1만원', price: 9300, category: 'culture', image: '🎟️' },
  { id: 2, name: '문화상품권 5만원', price: 46500, category: 'culture', image: '🎟️' },
  { id: 3, name: '구글 기프트카드 5만원', price: 47000, category: 'app', image: '🎮' },
  { id: 4, name: '구글 기프트카드 10만원', price: 94000, category: 'app', image: '🎮' },
  { id: 5, name: '스팀 게임카드 2만5천원', price: 25000, category: 'game', image: '🕹️' },
  { id: 6, name: '스팀 게임카드 5만원', price: 50000, category: 'game', image: '🕹️' },
  { id: 7, name: '애플 기프트카드 5만원', price: 50000, category: 'app', image: '🍎' },
  { id: 8, name: '롯데 기프트카드 3만원', price: 29700, category: 'culture', image: '🎁' },
];

// 할인 코드
const discountCodes = {
  'SAVE10': 0.10,    // 10% 할인
  'SAVE20': 0.20,    // 20% 할인
  'WELCOME': 0.05,   // 5% 할인
  'NEWYEAR': 0.15,   // 15% 할인
};

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let currentFilter = 'all';
let appliedDiscount = 0;

// 초기화
function init() {
  renderProducts();
  updateCart();
}

// 상품 렌더링
function renderProducts() {
  const section = document.querySelector('section');
  section.innerHTML = '';
  
  const filtered = currentFilter === 'all' 
    ? products 
    : products.filter(p => p.category === currentFilter);

  filtered.forEach(product => {
    const div = document.createElement('div');
    div.className = 'bg-white p-4 rounded-lg shadow hover:shadow-lg transition';
    div.innerHTML = `
      <div class="text-4xl mb-2">${product.image}</div>
      <h2 class="font-bold text-lg mb-1">${product.name}</h2>
      <p class="text-gray-600 text-lg font-bold mb-3">₩${product.price.toLocaleString()}</p>
      <div class="flex gap-2">
        <button onclick="addToCart(${product.id})" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition font-bold">
          담기
        </button>
        <button onclick="quickBuy(${product.id})" class="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded transition font-bold">
          구매
        </button>
      </div>
    `;
    section.appendChild(div);
  });
}

// 카테고리 필터
function filterCategory(category) {
  currentFilter = category;
  
  // 버튼 활성화 상태 변경
  document.querySelectorAll('header + div button').forEach(btn => {
    btn.classList.remove('bg-blue-600', 'text-white');
    btn.classList.add('bg-gray-300');
  });
  event.target.classList.remove('bg-gray-300');
  event.target.classList.add('bg-blue-600', 'text-white');
  
  renderProducts();
}

// 장바구니 추가
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  
  updateCart();
  showNotification(`${product.name}이(가) 장바구니에 추가되었습니다!`);
}

// 즉시 구매
function quickBuy(productId) {
  addToCart(productId);
  openCart();
}

// 장바구니 업데이트
function updateCart() {
  document.getElementById("cart-count").innerText = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  const cartItems = document.getElementById("cart-items");
  cartItems.innerHTML = '';
  
  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="text-gray-500 text-center py-4">장바구니가 비어있습니다.</p>';
    document.getElementById("subtotal").innerText = '0';
    document.getElementById("total-price").innerText = '0';
    document.getElementById("discount-amount").innerText = '0';
    return;
  }
  
  let subtotal = 0;
  
  cart.forEach((item, index) => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;
    
    cartItems.innerHTML += `
      <div class="flex justify-between items-center mb-3 pb-3 border-b">
        <div class="flex-1">
          <p class="font-bold">${item.image} ${item.name}</p>
          <p class="text-gray-600 text-sm">₩${item.price.toLocaleString()} × ${item.quantity}</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="font-bold">₩${itemTotal.toLocaleString()}</span>
          <div class="flex gap-1">
            <button onclick="decreaseQuantity(${index})" class="bg-gray-300 hover:bg-gray-400 px-2 py-1 rounded text-sm">−</button>
            <button onclick="increaseQuantity(${index})" class="bg-gray-300 hover:bg-gray-400 px-2 py-1 rounded text-sm">+</button>
            <button onclick="removeFromCart(${index})" class="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-sm">🗑️</button>
          </div>
        </div>
      </div>
    `;
  });
  
  const discountAmount = Math.floor(subtotal * appliedDiscount);
  const total = subtotal - discountAmount;
  
  document.getElementById("subtotal").innerText = subtotal.toLocaleString();
  document.getElementById("discount-amount").innerText = discountAmount.toLocaleString();
  document.getElementById("total-price").innerText = total.toLocaleString();
  
  localStorage.setItem("cart", JSON.stringify(cart));
}

// 수량 증가
function increaseQuantity(index) {
  cart[index].quantity += 1;
  updateCart();
}

// 수량 감소
function decreaseQuantity(index) {
  if (cart[index].quantity > 1) {
    cart[index].quantity -= 1;
  } else {
    removeFromCart(index);
  }
  updateCart();
}

// 장바구니에서 제거
function removeFromCart(index) {
  const itemName = cart[index].name;
  cart.splice(index, 1);
  updateCart();
  showNotification(`${itemName}이(가) 장바구니에서 제거되었습니다.`);
}

// 할인 코드 적용
function applyDiscount() {
  const code = document.getElementById("discount-code").value.toUpperCase();
  const message = document.getElementById("discount-message");
  
  if (discountCodes[code]) {
    appliedDiscount = discountCodes[code];
    message.textContent = `✅ ${code} 코드 적용됨 (${Math.round(appliedDiscount * 100)}% 할인)`;
    message.className = 'text-sm mt-1 text-green-600 font-bold';
    updateCart();
  } else {
    appliedDiscount = 0;
    message.textContent = '❌ 유효하지 않은 코드입니다.';
    message.className = 'text-sm mt-1 text-red-600 font-bold';
    updateCart();
  }
}

// 장바구니 열기
function openCart() {
  document.getElementById("cart-modal").classList.remove("hidden");
  updateCart();
}

// 장바구니 닫기
function closeCart() {
  document.getElementById("cart-modal").classList.add("hidden");
}

// 결제 처리
function checkout() {
  if (cart.length === 0) {
    showNotification('장바구니에 상품이 없습니다.');
    return;
  }
  
  const orderNumber = 'ORDER-' + Date.now();
  document.getElementById("order-number").innerText = orderNumber;
  
  document.getElementById("cart-modal").classList.add("hidden");
  document.getElementById("order-modal").classList.remove("hidden");
  
  // 주문 정보 저장
  const order = {
    orderNumber,
    items: cart,
    total: parseInt(document.getElementById("total-price").innerText.replace(/,/g, '')),
    date: new Date().toLocaleString('ko-KR'),
    discount: appliedDiscount
  };
  
  let orders = JSON.parse(localStorage.getItem("orders")) || [];
  orders.push(order);
  localStorage.setItem("orders", JSON.stringify(orders));
  
  // 장바구니 초기화
  cart = [];
  appliedDiscount = 0;
  document.getElementById("discount-code").value = '';
  updateCart();
}

// 주문 완료 모달 닫기
function closeOrderModal() {
  document.getElementById("order-modal").classList.add("hidden");
}

// 알림 표시
function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'fixed top-4 right-4 bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg z-40 animate-pulse';
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// 페이지 로드
init();