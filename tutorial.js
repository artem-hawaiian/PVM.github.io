(function () {
    'use strict';

    let tutState = 0;

    window.addEventListener('load', () => {
        const splash = document.getElementById('splashScreen');
        const menu = document.getElementById('menuOverlay');
        const tryInit = () => {
            const splashHidden = splash && splash.classList.contains('hidden');
            const menuShown = menu && !menu.classList.contains('hidden');
            if (splashHidden && menuShown) {
                initTutorial();
            } else {
                setTimeout(tryInit, 200);
            }
        };
        tryInit();
    });

    function initTutorial() {
        if (!window.Account) return;

        if (window.Account.data.purchasedPlants.includes('peashooter')) {
            finishTutorial(true);
            return;
        }

        const startBtn = document.getElementById('startBtn');
        const shopBtn = document.getElementById('shopBtn');
        if (startBtn) startBtn.style.display = 'none';
        if (shopBtn) shopBtn.style.display = 'none';

        const tut = document.getElementById('tutorialOverlay');
        if (tut) tut.classList.add('open');

        say('ХААЙ ПРИВВ НОВЫЙ ИГРОК!! =D');
        setTimeout(() => say('В ЛЕВОМ ВЕРХНЕМ УГЛУ МОЖНО ИЗМЕНИТЬ СВОЕ ИМЯ, ТЫ ЖЕ НЕ ХОЧЕШЬ БЫТЬ АНОНИМОМ?'), 3000);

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

        if (shopBtn) {
            shopBtn.addEventListener('click', (e) => {
                if (tutState === 1) {
                    if (window.Account && !window.Account.data.purchasedPlants.includes('peashooter')) {
                        window.Account.data.purchasedPlants.push('peashooter');
                        window.Account.emit();
                        if (window.__game) window.__game.renderSeedBank();
                    }
                    say('У ТЕБЯ 0 ГИФОК, ГРУСТНО, НО КАК РАЗ ГОРОХСТРЕЛ ЩАС ДАРОМ, МОЖЕШЬ ЗАБАТЬ СЕБЕ))');
                    e.stopImmediatePropagation();
                    const tut = document.getElementById('tutorialOverlay');
                    if (tut) tut.classList.remove('open');
                    setTimeout(() => {
                        if (window.Shop) window.Shop.open();
                    }, 2500);
                }
            }, true);
        }

        const backBtn = document.getElementById('shopBackBtn');
        if (backBtn) {
            backBtn.addEventListener('click', (e) => {
                if (tutState === 1) {
                    tutState = 3;
                    e.stopImmediatePropagation();
                    setTimeout(() => {
                        if (window.Shop) window.Shop.close();
                        finishTutorial(false);
                    }, 100);
                }
            }, true);
        }
    }

    function say(text) {
        const sp = document.getElementById('tutorialSpeech');
        if (sp) sp.textContent = text;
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
