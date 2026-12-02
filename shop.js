(function () {
    'use strict';

    const SHOP_PLANTS = [
        { id: 'peashooter', name: 'Горохострел', img: 'goroxbank.webp', price: 25 },
        { id: 'sunflower',  name: 'Подсолнух',   img: 'sunbank.webp',   price: 25 },
        { id: 'ushlepok',   name: 'Ушлепок',     img: 'ushlepokbank.webp', price: 75 },
        { id: 'egg',        name: 'Яйцо',        img: 'egg.webp',       price: 100 }
    ];

    const MAX_PURCHASED = 20;

    function randomFraza() {
        const arr = window.SHEKA_FRAZY || ['ХЕЕЙ, Я ЖЕКА!'];
        return arr[Math.floor(Math.random() * arr.length)];
    }

    let shopAudio = null;
    let menuMusicWasPlaying = false;

    function openShop() {
        const page = document.getElementById('shopPage');
        if (!page || page.classList.contains('open')) return;

        const menu = document.getElementById('menuOverlay');
        if (menu) menu.classList.add('hidden');

        page.classList.add('open');
        renderShelf();
        updateCoins();

        try {
            shopAudio = new Audio('shop2.mp3');
            shopAudio.loop = true;
            shopAudio.volume = 0.4;
            shopAudio.play().catch(() => {});
        } catch (e) {}

        const speech = document.getElementById('shopSpeech');
        if (speech) speech.textContent = 'ХЕЕЙ, Я ЖЕКА, А ТЫ В ЛУЧШЕМ МАГАЗИНЕ ФОРТПОРТ!';

        const zheka = document.getElementById('shopZheka');
        if (zheka && !zheka.dataset.bound) {
            zheka.dataset.bound = '1';
            zheka.addEventListener('click', () => {
                const sp = document.getElementById('shopSpeech');
                if (sp) sp.textContent = randomFraza();
            });
        }

        const back = document.getElementById('shopBackBtn');
        if (back && !back.dataset.bound) {
            back.dataset.bound = '1';
            back.addEventListener('click', closeShop);
        }
    }

    function closeShop() {
        const page = document.getElementById('shopPage');
        if (!page) return;
        page.classList.remove('open');
        if (shopAudio) { shopAudio.pause(); shopAudio = null; }

        const menu = document.getElementById('menuOverlay');
        if (menu) menu.classList.remove('hidden');

        if (window.__game && window.__game.audioManager) {
            try { window.__game.audioManager.playMenuMusic(); } catch (e) {}
        }
    }

    function updateCoins() {
        const el = document.getElementById('shopCoins');
        if (el && window.Account) el.textContent = window.Account.coins;
    }

    function renderShelf() {
        const shelf = document.getElementById('shopBank');
        if (!shelf) return;
        const acc = window.Account;
        if (!acc) return;

        shelf.innerHTML = '';
        SHOP_PLANTS.forEach(p => {
            const bought = acc.data.purchasedPlants.includes(p.id);
            const canBuy = !bought && acc.data.purchasedPlants.length < MAX_PURCHASED && acc.coins >= p.price;
            const card = document.createElement('div');
            card.className = 'shop-card' + (bought ? ' bought' : '');
            card.innerHTML = `
                <div class="shop-card-img"><img src="${p.img}" alt=""></div>
                <div class="shop-card-name">${p.name}</div>
                <div class="shop-card-price">
                    <img src="gifmoney.png" alt="">
                    <span>${p.price}</span>
                </div>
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
                        updateCoins();
                        const sp = document.getElementById('shopSpeech');
                        if (sp) sp.textContent = 'ОТЛИЧНЫЙ ВЫБОР! ЕЩЁ ЧТО-НИБУДЬ?';
                        renderShelf();
                    }
                });
            }
            shelf.appendChild(card);
        });

        if (acc.data.purchasedPlants.length >= MAX_PURCHASED) {
            const note = document.createElement('div');
            note.style.cssText = 'width:100%;color:#ffd200;font-weight:900;text-align:center;padding:10px;';
            note.textContent = 'БОЛЬШЕ 20 РАСТЕНИЙ КУПИТЬ НЕЛЬЗЯ.';
            shelf.appendChild(note);
        }
    }

    window.Shop = { open: openShop, close: closeShop, SHOP_PLANTS };
})();
