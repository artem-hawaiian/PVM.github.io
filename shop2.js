(function () {
    'use strict';

    const ECHPOCHMAK_FRAZY = [
        'Тут улучшения и предметы.',
        'Хочешь стать сильнее?  Плати.',
        'У меня всё честно, без обмана.',
        'Лопата помогает убрать растение. Кирпич бьёт зондре.',
        'Улучшения работают на всё поле.',
        'Не забудь про мину. Ей тоже можно помочь.'
    ];

    const UPGRADE_ITEMS = [
        { id: 'damage', name: 'Урон +', img: 'damage up.png', price: 300, max: 3 },
        { id: 'health', name: 'Здоровье +', img: 'heath up.png', price: 300, max: 3 },
        { id: 'cooldown', name: 'КД семян -', img: 'cooldown up.png', price: 400, max: 3 },
        { id: 'chew', name: 'Жевание -', img: 'amamam up.png', price: 400, max: 3 },
        { id: 'boom', name: 'Взрыв +', img: 'boom up.png', price: 500, max: 3 }
    ];

    const TOOL_ITEMS = [
        { id: 'shovel', name: 'Лопата', img: 'лопата.png', price: 500, once: true },
        { id: 'brick', name: 'Кирпич', img: 'кирпич.png', price: 200, once: false }
    ];

    let shop2Audio = null;
    let selectedPlantForDamage = null;

    function say(text) {
        const sp = document.getElementById('shop2SpeechText');
        if (sp) sp.textContent = text;
    }

    function randomFraza() {
        return ECHPOCHMAK_FRAZY[Math.floor(Math.random() * ECHPOCHMAK_FRAZY.length)];
    }

    function openShop2() {
        const page = document.getElementById('shop2Page');
        if (!page || page.classList.contains('open')) return;

        const menu = document.getElementById('menuOverlay');
        if (menu) menu.classList.add('hidden');

        page.classList.add('open');
        renderShelf2();
        updateCoins2();

        if (window.__game && window.__game.audioManager && window.__game.audioManager.musicEnabled) {
            try {
                shop2Audio = new Audio('shop2.mp3');
                shop2Audio.loop = true;
                shop2Audio.volume = 0.4;
                shop2Audio.play().catch(() => {});
            } catch (e) {}
        }

        if (!window.__isEchpochmakTutorial) {
            say('Привет. Я эчпочмак. Тут улучшения и предметы.');
        }

        const backBtn = document.getElementById('shop2BackBtn');
        if (backBtn) backBtn.style.display = 'block';

        const zheka = document.getElementById('shop2Echpochmak');
        if (zheka && !zheka.dataset.bound) {
            zheka.dataset.bound = '1';
            zheka.addEventListener('click', () => say(randomFraza()));
        }

        const back = document.getElementById('shop2BackBtn');
        if (back && !back.dataset.bound) {
            back.dataset.bound = '1';
            back.addEventListener('click', closeShop2);
        }
    }

    function closeShop2() {
        const page = document.getElementById('shop2Page');
        if (!page) return;
        page.classList.remove('open');
        if (shop2Audio) { shop2Audio.pause(); shop2Audio = null; }

        const menu = document.getElementById('menuOverlay');
        if (menu) menu.classList.remove('hidden');
        window.__isEchpochmakTutorial = false;

        if (window.__game && window.__game.audioManager) {
            try { window.__game.audioManager.playMenuMusic(); } catch (e) {}
        }
    }

    function updateCoins2() {
        const el = document.getElementById('shop2Coins');
        if (el && window.Account) el.textContent = window.Account.coins;
    }

    function getUpgrades2() {
        if (!window.Account || !window.Account.data) return null;
        if (!window.Account.data.upgrades) {
            window.Account.data.upgrades = {
                damage: {},
                health: {},
                cooldown: 0,
                chew: 0,
                boom: 0
            };
        }
        return window.Account.data.upgrades;
    }

    function getTools2() {
        if (!window.Account || !window.Account.data) return null;
        if (!window.Account.data.purchasedTools) {
            window.Account.data.purchasedTools = [];
        }
        return window.Account.data.purchasedTools;
    }

    function buyUpgrade(item) {
        const acc = window.Account;
        const up = getUpgrades2();
        if (!acc || !up || !acc.data) return;

        if (item.id === 'damage' || item.id === 'health') {
            if (!selectedPlantForDamage) {
                say('Выбери растение, на которое купить улучшение.');
                return;
            }
            const type = selectedPlantForDamage;
            if (!up[item.id][type]) up[item.id][type] = 0;
            if (up[item.id][type] >= item.max) {
                say('На это растение больше нельзя.');
                return;
            }
            if (acc.coins < item.price) {
                say('Мало монет.');
                return;
            }
            if (acc.spendCoins(item.price)) {
                up[item.id][type]++;
                acc.emit();
                updateCoins2();
                say('Куплено. ' + item.name + ' для растения.');
                if (window.__game && window.__game.audioManager) window.__game.audioManager.playSound('buy');
                renderShelf2();
            }
        } else {
            const cur = up[item.id] || 0;
            if (cur >= item.max) {
                say('Максимум куплено.');
                return;
            }
            if (acc.coins < item.price) {
                say('Мало монет.');
                return;
            }
            if (acc.spendCoins(item.price)) {
                up[item.id] = cur + 1;
                acc.emit();
                updateCoins2();
                say('Куплено. ' + item.name);
                if (window.__game && window.__game.audioManager) window.__game.audioManager.playSound('buy');
                renderShelf2();
            }
        }
    }

    function buyTool(item) {
        const acc = window.Account;
        const tools = getTools2();
        if (!acc || !tools || !acc.data) return;

        if (item.once && tools.includes(item.id)) {
            say('Это уже куплено.');
            return;
        }
        if (acc.coins < item.price) {
            say('Мало монет.');
            return;
        }
        if (acc.spendCoins(item.price)) {
            tools.push(item.id);
            acc.emit();
            updateCoins2();
            say('Куплено. ' + item.name);
            if (window.__game && window.__game.audioManager) window.__game.audioManager.playSound('buy');
            if (window.__game) window.__game.renderToolsPanel();
            renderShelf2();
        }
    }

    function renderShelf2() {
        const shelf = document.getElementById('shop2Bank');
        if (!shelf || !window.Account || !window.Account.data) return;
        const acc = window.Account;
        const up = getUpgrades2();
        const tools = getTools2();

        shelf.innerHTML = '';
        const grid = document.createElement('div');
        grid.className = 'shop-grid';

        if (!acc.data.purchasedPlants.includes('echpochmak')) {
            const echpochmakSlot = document.createElement('div');
            echpochmakSlot.className = 'shop-slot';
            echpochmakSlot.innerHTML = `
                <img class="shop-slot-img" src="э.png" alt="Эчпочмак">
                <div class="shop-slot-tag"><span>ПОДАРОК</span></div>
                <button class="shop-detail-buy">ЗАБРАТЬ</button>
            `;
            echpochmakSlot.addEventListener('click', () => {
                acc.data.purchasedPlants.push('echpochmak');
                acc.emit();
                say('Держи подарок. Это растение эчпочмак.');
                if (window.__game && window.__game.audioManager) window.__game.audioManager.playSound('buy');
                renderShelf2();
            });
            grid.appendChild(echpochmakSlot);
        }

        const plantTypes = ['peashooter', 'sunflower', 'ushlepok', 'egg', 'mina'];
        const purchasedPlants = acc.data.purchasedPlants.filter(t => plantTypes.includes(t));

        if (selectedPlantForDamage && !purchasedPlants.includes(selectedPlantForDamage)) {
            selectedPlantForDamage = null;
        }

        const selector = document.createElement('div');
        selector.className = 'shop2-plant-selector';
        selector.innerHTML = '<div class="shop2-selector-label">Растение для улучшений:</div>';
        purchasedPlants.forEach(t => {
            const btn = document.createElement('button');
            btn.className = 'shop2-plant-btn' + (selectedPlantForDamage === t ? ' selected' : '');
            const names = { peashooter: 'Горох', sunflower: 'Подсолнух', ushlepok: 'Ушлепок', egg: 'Яйцо', mina: 'Мина' };
            btn.textContent = names[t] || t;
            btn.addEventListener('click', () => {
                selectedPlantForDamage = t;
                renderShelf2();
            });
            selector.appendChild(btn);
        });
        shelf.appendChild(selector);

        UPGRADE_ITEMS.forEach(item => {
            const slot = document.createElement('div');
            slot.className = 'shop-slot';
            let boughtCount = 0;
            let maxCount = item.max;
            if (item.id === 'damage' || item.id === 'health') {
                if (selectedPlantForDamage) {
                    boughtCount = (up[item.id][selectedPlantForDamage] || 0);
                }
            } else {
                boughtCount = up[item.id] || 0;
            }
            const isMax = boughtCount >= maxCount;
            const poor = acc.coins < item.price;

            let label = 'КУПИТЬ';
            if (isMax) label = 'МАКС';
            else if (poor) label = 'МАЛО МОНЕТ';

            slot.innerHTML = `
                <img class="shop-slot-img" src="${item.img}" alt="${item.name}">
                <div class="shop-slot-tag"><img src="gifmoney.png" alt=""><span>${item.price}</span></div>
                <div class="shop-slot-count">${boughtCount}/${maxCount}</div>
                <button class="shop-detail-buy" ${isMax || poor ? 'disabled' : ''}>${label}</button>
            `;
            slot.addEventListener('click', () => buyUpgrade(item));
            slot.querySelector('.shop-detail-buy').addEventListener('click', (e) => {
                e.stopPropagation();
                buyUpgrade(item);
            });
            grid.appendChild(slot);
        });

        TOOL_ITEMS.forEach(item => {
            const bought = item.once && tools.includes(item.id);
            const poor = acc.coins < item.price;
            const slot = document.createElement('div');
            slot.className = 'shop-slot' + (bought ? ' bought' : '');
            let label = 'КУПИТЬ';
            if (bought) label = 'КУПЛЕНО';
            else if (poor) label = 'МАЛО МОНЕТ';
            slot.innerHTML = `
                <img class="shop-slot-img" src="${item.img}" alt="${item.name}">
                ${bought ? '<div class="shop-slot-sold">ПРОДАНО</div>' : ''}
                <div class="shop-slot-tag"><img src="gifmoney.png" alt=""><span>${item.price}</span></div>
                <button class="shop-detail-buy" ${bought || poor ? 'disabled' : ''}>${label}</button>
            `;
            slot.addEventListener('click', () => buyTool(item));
            slot.querySelector('.shop-detail-buy').addEventListener('click', (e) => {
                e.stopPropagation();
                buyTool(item);
            });
            grid.appendChild(slot);
        });

        shelf.appendChild(grid);
    }

    window.Shop2 = { open: openShop2, close: closeShop2, UPGRADE_ITEMS, TOOL_ITEMS };
})();
