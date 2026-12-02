(function () {
    'use strict';

    const SHOP_PLANTS = [
        { id: 'peashooter', name: 'Горохострел', img: 'goroxbank.webp', price: 25 },
        { id: 'sunflower',  name: 'Подсолнух',   img: 'sunbank.webp',   price: 25 },
        { id: 'ushlepok',   name: 'Ушлепок',     img: 'ushlepokbank.webp', price: 75 },
        { id: 'egg',        name: 'Яйцо',        img: 'egg.webp',       price: 100 }
    ];

    const MAX_PURCHASED = 4;

    function randomFraza() {
        const arr = window.SHEKA_FRAZY || ['ХЕЕЙ, Я ЖЕКА!'];
        return arr[Math.floor(Math.random() * arr.length)];
    }

    let shopAudio = null;

    function getDiscountLabel(price) {
        if (price >= 100) return '';
        const discount = 100 - price;
        return `СКИДКА ${discount}%`;
    }

    function openShop() {
        if (document.getElementById('shopOverlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'shopOverlay';
        overlay.className = 'shop-overlay';
        overlay.innerHTML = `
            <div class="shop-bg" style="background-image:url('shop_bg.png')"></div>
            <div class="shop-window">
                <button class="shop-close" id="shopClose">✕</button>
                <div class="shop-left">
                    <div class="shop-title">МАГАЗИН</div>
                    <div class="shop-shelf" id="shopShelf"></div>
                </div>
                <div class="shop-right">
                    <div class="shop-speech" id="shopSpeech"></div>
                    <img class="shop-zheka" id="shopZheka" src="жека.gif" alt="Жека">
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        try {
            shopAudio = new Audio('shop2.mp3');
            shopAudio.loop = true;
            shopAudio.volume = 0.4;
            shopAudio.play().catch(() => {});
        } catch (e) {}

        const speech = document.getElementById('shopSpeech');
        speech.textContent = 'ХЕЕЙ, Я ЖЕКА, А ТЫ В ЛУЧШЕМ МАГАЗИНЕ ФОРТПОРТ! ТЫ МОЖЕШЬ ТУТ КУПИТЬ РАСТЕНИЕ ЗА ТИКЕТГИФ.';

        const zheka = document.getElementById('shopZheka');
        zheka.addEventListener('click', () => {
            speech.textContent = randomFraza();
        });

        renderShelf();

        document.getElementById('shopClose').addEventListener('click', closeShop);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) closeShop(); });
    }

    function closeShop() {
        const o = document.getElementById('shopOverlay');
        if (o) o.remove();
        if (shopAudio) { shopAudio.pause(); shopAudio = null; }
    }

    function renderShelf() {
        const shelf = document.getElementById('shopShelf');
        if (!shelf) return;
        const acc = window.Account;
        if (!acc) return;

        shelf.innerHTML = '';
        SHOP_PLANTS.forEach(p => {
            const bought = acc.data.purchasedPlants.includes(p.id);
            const canBuy = !bought && acc.data.purchasedPlants.length < MAX_PURCHASED && acc.coins >= p.price;
            const card = document.createElement('div');
            card.className = 'shop-card' + (bought ? ' bought' : '');
            const disc = getDiscountLabel(p.price);
            card.innerHTML = `
                <div class="shop-card-img"><img src="${p.img}" alt=""></div>
                <div class="shop-card-name">${p.name}</div>
                <div class="shop-card-price">
                    <img src="gifmoney.png" alt="">
                    <span>${p.price}</span>
                </div>
                ${disc ? `<div class="shop-card-discount">${disc}</div>` : ''}
                <button class="shop-card-buy" ${bought || !canBuy ? 'disabled' : ''}>
                    ${bought ? 'КУПЛЕНО' : 'КУПИТЬ'}
                </button>
            `;
            if (!bought) {
                card.querySelector('.shop-card-buy').addEventListener('click', () => {
                    if (acc.data.purchasedPlants.length >= MAX_PURCHASED) return;
                    if (acc.coins < p.price) return;
                    if (acc.spendCoins(p.price)) {
                        acc.data.purchasedPlants.push(p.id);
                        acc.emit();
                        document.getElementById('shopSpeech').textContent = 'ОТЛИЧНЫЙ ВЫБОР! ЕЩЁ ЧТО-НИБУДЬ?';
                        renderShelf();
                    }
                });
            }
            shelf.appendChild(card);
        });

        if (acc.data.purchasedPlants.length >= MAX_PURCHASED) {
            const note = document.createElement('div');
            note.className = 'shop-note';
            note.textContent = 'БОЛЬШЕ 4 РАСТЕНИЙ КУПИТЬ НЕЛЬЗЯ.';
            shelf.appendChild(note);
        }
    }

    window.Shop = { open: openShop, close: closeShop, SHOP_PLANTS };
})();
