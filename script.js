const CART_KEY = 'flower_shop_cart_v2';

function readSavedCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        console.error(e);
        return [];
    }
}

function writeSavedCart(data) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(data));
    } catch (e) {
        console.error(e);
    }
}

let cart = readSavedCart();

function addItem(name, price) {
    const id = name.toLowerCase().trim().replace(/\s+/g, '-');
    const found = cart.find((item) => item.id === id);

    if (found) {
        found.quantity += 1;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }

    writeSavedCart(cart);
    renderCart();
}

function adjustQty(id, delta) {
    const found = cart.find((item) => item.id === id);
    if (!found) return;

    found.quantity += delta;
    if (found.quantity <= 0) {
        cart = cart.filter((item) => item.id !== id);
    }

    writeSavedCart(cart);
    renderCart();
}

function renderCart() {
    const countEl = document.getElementById('cart-count');
    const totalEl = document.getElementById('cart-total');
    const listEl = document.getElementById('cart-items');

    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    if (countEl) countEl.textContent = totalQty;
    if (totalEl) totalEl.textContent = totalPrice.toFixed(2);

    if (!listEl) return;
    listEl.innerHTML = '';

    if (cart.length === 0) {
        listEl.innerHTML = '<li>Cart-gu weli waa maran yahay.</li>';
        return;
    }

    cart.forEach((item) => {
        const li = document.createElement('li');
        const sub = (item.price * item.quantity).toFixed(2);
        li.innerHTML = `
            ${item.name} — $${item.price.toFixed(2)} × ${item.quantity} = <strong>$${sub}</strong>
            <button type="button" class="dec-qty" data-id="${item.id}">-</button>
            <button type="button" class="inc-qty" data-id="${item.id}">+</button>
        `;
        listEl.appendChild(li);
    });
}

// Qabo dhammaan badhannada ku dhex jira .products .box ee qoraalkoodu yahay Add To Cart
document.querySelectorAll('.products .box a, .products .box button').forEach((el, idx) => {
    const text = (el.textContent || '').trim().toLowerCase();
    if (!text.includes('add to cart') && !el.classList.contains('cart-btn') && !el.classList.contains('add-to-cart')) {
        return;
    }

    el.addEventListener('click', (event) => {
        event.preventDefault();

        const box = el.closest('.box');
        const name = (
            box?.querySelector('h1, h2, h3, h4, h5, h6, .title')?.textContent || `Ubax ${idx + 1}`
        ).trim();

        // Ka raadi qiimaha element-ka .price ama qoraalka kaarka dhexdiisa ku jira oo leh '$'
        let priceText = box?.querySelector('.price')?.textContent || '';
        if (!priceText && box) {
            const match = box.textContent.match(/\$\s*([0-9]+(?:\.[0-9]+)?)/);
            priceText = match ? match[1] : '0';
        }

        const price = parseFloat(priceText.replace(/[^0-9.]/g, ''));
        if (Number.isNaN(price) || price <= 0) {
            console.warn('Qiimo lama helin:', name);
            return;
        }

        addItem(name, price);
    });
});

document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const id = target.dataset.id;
    if (!id) return;

    if (target.classList.contains('inc-qty')) {
        adjustQty(id, 1);
    } else if (target.classList.contains('dec-qty')) {
        adjustQty(id, -1);
    }
});

renderCart();