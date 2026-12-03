(function () {
    'use strict';

    let tutState = 0;

    window.addEventListener('load', () => {
        if (window.Account && window.Account.data.purchasedPlants.length > 1) {
            finishTutorial(true);
            return;
        }

        const startBtn = document.getElementById('startBtn');
        const shopBtn = document.getElementById('shopBtn');
        if (startBtn) startBtn.style.display = 'none';
        if (shopBtn) shopBtn.style.display = 'none';

        const tut = document.getElementById('tutorialOverlay');
        if (tut) tut.classList.add('open');

        setTimeout(() => say('ХААЙ ПРИВВ НОВЫЙ ИГРОК!! =D'), 500);
        setTimeout(() => say('В ЛЕВОМ ВЕРХНЕМ УГЛУ МОЖНО ИЗМЕНИТЬ СВОЕ ИМЯ, ТЫ ЖЕ НЕ ХОЧЕШЬ БЫТЬ АНОНИМОМ?'), 3500);

        const nickEl = document.getElementById('accountNick');
        if (nickEl) {
            const observer = new MutationObserver(() => {
                if (tutState === 0) {
                    tutState = 1;
                    const name = window.Account.nick;
                    say(name.toUpperCase() + ' КРАСИВОЕ ИМЯ, НО У ТЕБЯ НЕТ РАСТЕНИЙ, ПОЙДЕМ КО МНЕ В МАГАЗИН ДАМ ЧТО НИБУДЬ ДАРОМ');
                    
                    if (shopBtn) shopBtn.style.display = 'block';
                }
            });
            observer.observe(nickEl, { childList: true, characterData: true, subtree: true });
        }
    });

    function say(text) {
        const sp = document.getElementById('tutorialSpeech');
        if (sp) sp.textContent = text;
    }

    const originalOpenShop = window.Shop ? window.Shop.open : null;
    if (window.Shop) {
        window.Shop.open = function() {
            if (tutState === 1) {
                if (window.Account && !window.Account.data.purchasedPlants.includes('peashooter')) {
                    window.Account.data.purchasedPlants.push('peashooter');
                    window.Account.emit();
                }
                say('У ТЕБЯ 0 ГИФОК, ГРУСТНО, НО КАК РАЗ ГОРОХСТРЕЛ ЩАС ДАРОМ, МОЖЕШЬ ЗАБАТЬ СЕБЕ))');
                setTimeout(() => {
                    if (originalOpenShop) originalOpenShop();
                }, 2000);
            } else {
                if (originalOpenShop) originalOpenShop();
            }
        };
    }

    const originalCloseShop = window.Shop ? window.Shop.close : null;
    if (window.Shop) {
        window.Shop.close = function() {
            if (originalCloseShop) originalCloseShop();
            if (tutState === 1) {
                tutState = 3;
                finishTutorial(false);
            }
        };
    }

    function finishTutorial(skip) {
        const tut = document.getElementById('tutorialOverlay');
        if (tut) tut.classList.remove('open');
        
        const startBtn = document.getElementById('startBtn');
        const shopBtn = document.getElementById('shopBtn');
        if (startBtn) startBtn.style.display = 'block';
        if (shopBtn) shopBtn.style.display = 'block';
        
        if (!skip) {
            if (tut) tut.classList.add('open');
            say('У ТЕБЯ ЕСТЬ ГОРОХСТРЕЛ, ОН СТОИТ 100 СОЛНЦЕ, ПОСАДИ ЕГО НА ЛЮБУЮ КЛЕТКУ ЧТО БЫ ОБОРОЯТСЯ ОТ ЗОНДРЕ КВАСАКЕ');
            setTimeout(() => {
                if (tut) tut.classList.remove('open');
            }, 6000);
        }
    }
})();
