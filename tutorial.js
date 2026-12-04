(function () {
    'use strict';

    let tutState = 0;
    let currentStep = 0;

    const phrases = [
        'Привет Артем гавайский! Это страница твоего профиля!',
        'В левом верхнем углу можно изменить свое имя, ты же не хочешь быть анонимом?',
        'Красивое имя, но у тебя нет растений. Пойдем ко мне в магазин, дам что-нибудь даром!'
    ];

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

        currentStep = 0;
        updateText(phrases[currentStep]);

        const nextBtn = document.getElementById('tutorialSpeechNext');
        if (nextBtn) {
            nextBtn.onclick = () => {
                currentStep++;
                if (currentStep < phrases.length) {
                    updateText(phrases[currentStep]);
                } else {
                    updateText('Идем в магазин!');
                    if (shopBtn) shopBtn.style.display = 'block';
                    nextBtn.style.display = 'none';
                    const closeBtn = document.getElementById('tutorialSpeechClose');
                    if (closeBtn) closeBtn.style.display = 'none';
                }
            };
        }

        const closeBtn = document.getElementById('tutorialSpeechClose');
        if (closeBtn) {
            closeBtn.onclick = () => {
                finishTutorial(true);
            };
        }

        const nickEl = document.getElementById('accountNick');
        if (nickEl) {
            const observer = new MutationObserver(() => {
                if (tutState === 0) {
                    tutState = 1;
                    const name = window.Account.nick;
                    phrases[2] = name.toUpperCase() + ' КРАСИВОЕ ИМЯ, НО У ТЕБЯ НЕТ РАСТЕНИЙ, ПОЙДЕМ КО МНЕ В МАГАЗИН ДАМ ЧТО НИБУДЬ ДАРОМ';
                    if (currentStep === 2) {
                        updateText(phrases[2]);
                    }
                    if (shopBtn) shopBtn.style.display = 'block';
                }
            });
            observer.observe(nickEl, { childList: true, characterData: true, subtree: true });
        }

        if (shopBtn) {
            shopBtn.addEventListener('click', (e) => {
                if (tutState === 0 || tutState === 1) {
                    if (window.Account && !window.Account.data.purchasedPlants.includes('peashooter')) {
                        window.Account.data.purchasedPlants.push('peashooter');
                        window.Account.emit();
                        if (window.__game) window.__game.renderSeedBank();
                    }
                    e.stopImmediatePropagation();
                    if (tut) tut.classList.remove('open');
                    setTimeout(() => {
                        if (window.Shop) window.Shop.open();
                    }, 100);
                }
            }, true);
        }

        const backBtn = document.getElementById('shopBackBtn');
        if (backBtn) {
            backBtn.addEventListener('click', (e) => {
                if (tutState === 0 || tutState === 1) {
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

    function updateText(text) {
        const sp = document.getElementById('tutorialSpeechText');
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
            updateText('У ТЕБЯ ЕСТЬ ГОРОХСТРЕЛ, ОН СТОИТ 100 СОЛНЦЕ, ПОСАДИ ЕГО НА ЛЮБУЮ КЛЕТКУ ЧТО БЫ ОБОРОЯТСЯ ОТ ЗОНДРЕ КВАСАКЕ');
            
            const nextBtn = document.getElementById('tutorialSpeechNext');
            const closeBtn = document.getElementById('tutorialSpeechClose');
            if (nextBtn) nextBtn.style.display = 'none';
            if (closeBtn) closeBtn.style.display = 'flex';

            setTimeout(() => {
                if (tut) tut.classList.remove('open');
            }, 6000);
        }
    }
})();
