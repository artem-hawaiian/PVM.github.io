(function () {
    'use strict';

    const DROP_TABLE = [
        { type: 'common',  chance: 0.30, tickets: 20, img: 'gifmoney.png' },
        { type: 'gold',    chance: 0.10, tickets: 50, img: 'gifmoney.png' },
        { type: 'diamond', chance: 0.08, tickets: 100, img: 'gifmoney.png' }
    ];

    function rollDrop() {
        const r = Math.random();
        let acc = 0;
        for (const d of DROP_TABLE) {
            acc += d.chance;
            if (r < acc) return d;
        }
        return null;
    }

    function onZombieKilled(row, zombieX) {
        if (window.Account) window.Account.addKill();
        
        const drop = rollDrop();
        if (!drop) return null;

        const game = window.__game;
        if (!game) return null;

        const ticketImg = document.createElement('img');
        ticketImg.src = drop.img;
        ticketImg.className = 'sun'; 
        ticketImg.style.width = '40px';
        ticketImg.style.height = '40px';
        ticketImg.style.position = 'absolute';
        ticketImg.style.zIndex = '15';
        ticketImg.style.cursor = 'pointer';
        
        let currentX = zombieX;
        let currentY = 50; 
        
        ticketImg.style.left = `${currentX}px`;
        ticketImg.style.top = `${currentY}px`;
        
        const rowElement = document.querySelector(`.row[data-row="${row}"]`);
        if (rowElement) {
            rowElement.appendChild(ticketImg);
        } else {
            return null;
        }

        let isCollected = false;
        
        ticketImg.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isCollected) return;
            isCollected = true;
            
            if (window.Account) window.Account.addCoins(drop.tickets);
            if (game.audioManager) game.audioManager.playSound('coin');
            
            ticketImg.remove();
            if (window.Account) window.Account.emit();
        });

        const targetY = row * game.cellHeight + game.cellHeight - 40;

        const fallInterval = setInterval(() => {
            if (!game.gameRunning) { clearInterval(fallInterval); return; }
            
            if (currentY < targetY) {
                currentY += 4;
                if (currentY > targetY) currentY = targetY;
                ticketImg.style.top = `${currentY}px`;
            } else {
                clearInterval(fallInterval);
                setTimeout(() => {
                    if (!isCollected && ticketImg.parentNode) {
                        ticketImg.classList.add('sun-fade-out');
                        setTimeout(() => { if (ticketImg.parentNode) ticketImg.remove(); }, 500);
                    }
                }, 10000);
            }
        }, 30);

        return drop;
    }

    window.Tickets = { onZombieKilled, rollDrop, DROP_TABLE };
})();
