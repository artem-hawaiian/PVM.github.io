(function () {
    'use strict';

    const SHOP_PLANTS = [
        { id: 'peashooter', name: 'Горохострел', img: 'г.png', price: null },
        { id: 'sunflower',  name: 'Подсолнух',   img: 'п.png', price: 250 },
        { id: 'ushlepok',   name: 'Ушлепок',     img: 'у.png', price: 750 },
        { id: 'egg',        name: 'Яйцо',        img: 'я.png', price: 500 },
        { id: 'mina',       name: 'Подушка-мина', img: 'м.png', price: 600 }
    ];

    const MAX_PURCHASED = 20;
    let shopAudio = null;

    function randomFraza() {
        const arr = window.SHEKA_FRAZY || ['ХЕЕЙ, Я ЖЕКА!'];
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function say(text) {
        const sp = document.getElementById('shopSpeechText');
        if (sp) sp.textContent = text;
    }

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

        if (!window.__isTutorialShop) {
            say('ХЕЕЙ, Я ЖЕКА, А ТЫ В ЛУЧШЕМ МАГАЗИНЕ ФОРТПОРТА!');
            const backBtn = document.getElementById('shopBackBtn');
            if (backBtn) backBtn.style.display = 'none';
        } else {
            const backBtn = document.getElementById('shopBackBtn');
            if (backBtn) backBtn.style.display = 'block';
        }

        const zheka = document.getElementById('shopZheka');
        if (zheka && !zheka.dataset.bound) {
            zheka.dataset.bound = '1';
            zheka.addEventListener('click', () => say(randomFraza()));
        }

        const back = document.getElementById('shopBackBtn');
        if (back && !back.dataset.bound) {
            back.dataset.bound = '1';
            back.addEventListener('click', tryCloseShop);
        }
    }

    function tryCloseShop() {
        const acc = window.Account;
        if (acc && !acc.data.purchasedPlants.includes('peashooter')) {
            say('У ТЕБЯ ПОКА ЧТО НЕТ РАСТЕНИЙ, КУПИ ЧТО ТО');
            return;
        }
        closeShop();
    }

    function closeShop() {
        const page = document.getElementById('shopPage');
        if (!page) return;
        page.classList.remove('open');
        if (shopAudio) { shopAudio.pause(); shopAudio = null; }

        const backBtn = document.getElementById('shopBackBtn');
        if (backBtn) backBtn.style.display = 'none';

        const menu = document.getElementById('menuOverlay');
        if (menu && !window.__isTutorialShop) menu.classList.remove('hidden');

        if (window.__game && window.__game.audioManager) {
            try { window.__game.audioManager.playMenuMusic(); } catch (e) {}
        }
    }

    function updateCoins() {
        const el = document.getElementById('shopCoins');
        if (el && window.Account) el.textContent = window.Account.coins;
    }

    function isBought(acc, p) {
        return acc.data.purchasedPlants.includes(p.id);
    }

    function buy(acc, p, slotEl) {
        if (isBought(acc, p)) return;
        if (acc.data.purchasedPlants.length >= MAX_PURCHASED) {
            say('БОЛЬШЕ 20 РАСТЕНИЙ НЕЛЬЗЯ!');
            return;
        }

        if (p.price === null) {
            acc.data.purchasedPlants.push(p.id);
            acc.emit();
            say('ОТЛИЧНЫЙ ВЫБОР! ЗАБИРАЙ ГОРОХСТРЕЛ.');
            if (window.__game) window.__game.renderSeedBank();
            renderShelf();
            
            if (window.__isTutorialShop) {
                const backBtn = document.getElementById('shopBackBtn');
                if (backBtn) backBtn.style.display = 'block';
            }
            return;
        }

        if (acc.coins < p.price) {
            say('МАЛО МОНЕТ! ПРИХОДИ, КОГДА РАЗБОГАТЕЕШЬ.');
            if (slotEl) {
                slotEl.classList.remove('shake');
                void slotEl.offsetWidth;
                slotEl.classList.add('shake');
            }
            return;
        }
        
        if (acc.spendCoins(p.price)) {
            acc.data.purchasedPlants.push(p.id);
            acc.emit();
            updateCoins();
            say('ОТЛИЧНЫЙ ВЫБОР! ЕЩЁ ЧТО-НИБУДЬ?');
            renderShelf();
            if (window.__game) window.__game.renderSeedBank();
        }
    }

    function renderShelf() {
        const shelf = document.getElementById('shopBank');
        if (!shelf) return;
        const acc = window.Account;
        if (!acc) return;

        shelf.innerHTML = '';
        const grid = document.createElement('div');
        grid.className = 'shop-grid';

        SHOP_PLANTS.forEach(p => {
            const bought = isBought(acc, p);
            const full = acc.data.purchasedPlants.length >= MAX_PURCHASED;
            const poor = p.price !== null && acc.coins < p.price;
            
            let label = 'КУПИТЬ';
            if (bought) label = 'КУПЛЕНО';
            else if (full) label = 'ПОЛНО';
            else if (poor) label = 'МАЛО МОНЕТ';

            const slot = document.createElement('div');
            slot.className = 'shop-slot' + (bought ? ' bought' : '') + (!bought && poor ? ' cant' : '');
            slot.dataset.id = p.id;
            
            let priceHtml = '';
            if (p.price !== null) {
                priceHtml = `<div class="shop-slot-tag"><img src="gifmoney.png" alt=""><span>${p.price}</span></div>`;
            }

            let buyBtnHtml = '';
            if (p.price !== null) {
                buyBtnHtml = `<button class="shop-detail-buy" ${bought || full ? 'disabled' : ''}>${label}</button>`;
            }

            slot.innerHTML = `
                <div class="shop-slot-name">${p.name}</div>
                <img class="shop-slot-img" src="${p.img}" alt="${p.name}">
                ${bought ? '<div class="shop-slot-sold">ПРОДАНО</div>' : ''}
                ${priceHtml}
                ${buyBtnHtml}
            `;
            
            slot.addEventListener('click', () => {
                if (bought) {
                    say(p.name.toUpperCase() + '! ЭТО У ТЕБЯ УЖЕ ЕСТЬ.');
                } else if (p.price === null) {
                    buy(acc, p, slot);
                } else {
                    say(p.name.toUpperCase() + '! ВСЕГО ЗА ' + p.price + '!');
                }
            });

            if (p.price !== null) {
                slot.querySelector('.shop-detail-buy').addEventListener('click', (e) => {
                    e.stopPropagation();
                    buy(acc, p, slot);
                });
            }

            grid.appendChild(slot);
        });

        shelf.appendChild(grid);
    }

    window.Shop = { open: openShop, close: closeShop, SHOP_PLANTS };
})();
