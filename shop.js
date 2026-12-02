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
    let selectedId = null;

    function say(text) {
        const sp = document.getElementById('shopSpeech');
        if (sp) sp.textContent = text;
    }

    function openShop() {
        const page = document.getElementById('shopPage');
        if (!page || page.classList.contains('open')) return;

        const menu = document.getElementById('menuOverlay');
        if (menu) menu.classList.add('hidden');

        page.classList.add('open');
        selectedId = null;
        renderShelf();
        updateCoins();

        try {
            shopAudio = new Audio('shop2.mp3');
            shopAudio.loop = true;
            shopAudio.volume = 0.4;
            shopAudio.play().catch(() => {});
        } catch (e) {}

        say('ХЕЕЙ, Я ЖЕКА, А ТЫ В ЛУЧШЕМ МАГАЗИНЕ ФОРТПОРТ!');

        const zheka = document.getElementById('shopZheka');
        if (zheka && !zheka.dataset.bound) {
            zheka.dataset.bound = '1';
            zheka.addEventListener('click', () => say(randomFraza()));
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

    function isBought(acc, p) {
        return acc.data.purchasedPlants.includes(p.id);
    }

    function buy(acc, p, slotEl) {
        if (isBought(acc, p)) return;
        if (acc.data.purchasedPlants.length >= MAX_PURCHASED) {
            say('БОЛЬШЕ 20 РАСТЕНИЙ НЕЛЬЗЯ!');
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
        const detail = document.createElement('div');
        detail.className = 'shop-detail';

        function renderDetail() {
            const p = SHOP_PLANTS.find(x => x.id === selectedId);
            if (!p) {
                detail.innerHTML = '<div class="shop-detail-info"><div class="shop-detail-name">ВЫБЕРИ ТОВАР</div>' +
                    '<div class="shop-detail-sub">Нажми на карточку, чтобы посмотреть цену</div></div>';
                return;
            }
            const bought = isBought(acc, p);
            const full = acc.data.purchasedPlants.length >= MAX_PURCHASED;
            const poor = acc.coins < p.price;
            let label = 'КУПИТЬ';
            let sub = 'Цена: ' + p.price + ' монет';
            if (bought) { label = 'КУПЛЕНО'; sub = 'Уже в твоей коллекции'; }
            else if (full) { label = 'ПОЛНО'; sub = 'Больше 20 растений купить нельзя'; }
            else if (poor) { label = 'МАЛО МОНЕТ'; sub = 'Не хватает ' + (p.price - acc.coins) + ' монет'; }

            detail.innerHTML = `
                <img class="shop-detail-img" src="${p.img}" alt="">
                <div class="shop-detail-info">
                    <div class="shop-detail-name">${p.name}</div>
                    <div class="shop-detail-sub">${sub}</div>
                </div>
                <button class="shop-detail-buy" ${bought || full ? 'disabled' : ''}>${label}</button>
            `;
            const btn = detail.querySelector('.shop-detail-buy');
            btn.addEventListener('click', () => {
                const slot = grid.querySelector('.shop-slot[data-id="' + p.id + '"]');
                buy(acc, p, slot);
            });
        }

        SHOP_PLANTS.forEach(p => {
            const bought = isBought(acc, p);
            const cant = !bought && acc.coins < p.price;
            const slot = document.createElement('div');
            slot.className = 'shop-slot' + (bought ? ' bought' : '') + (cant ? ' cant' : '') +
                (p.id === selectedId ? ' selected' : '');
            slot.dataset.id = p.id;
            slot.innerHTML = `
                <img class="shop-slot-img" src="${p.img}" alt="${p.name}">
                ${bought ? '<div class="shop-slot-sold">ПРОДАНО</div>' : ''}
                <div class="shop-slot-tag"><img src="gifmoney.png" alt=""><span>${p.price}</span></div>
            `;
            slot.addEventListener('click', () => {
                selectedId = p.id;
                grid.querySelectorAll('.shop-slot').forEach(s => s.classList.toggle('selected', s === slot));
                renderDetail();
                say(p.name.toUpperCase() + '! ' + (bought ? 'ЭТО У ТЕБЯ УЖЕ ЕСТЬ.' : 'ВСЕГО ЗА ' + p.price + '!'));
            });
            grid.appendChild(slot);
        });

        shelf.appendChild(grid);
        shelf.appendChild(detail);
        renderDetail();
    }

    window.Shop = { open: openShop, close: closeShop, SHOP_PLANTS };
})();
