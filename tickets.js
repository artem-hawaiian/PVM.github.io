(function () {
    'use strict';

    const DROP_TABLE = [
        { type: 'common',  chance: 0.30, tickets: 10, img: 'gifmoney.png' },
        { type: 'gold',    chance: 0.10, tickets: 25, img: 'gifmoney.png' },
        { type: 'diamond', chance: 0.01, tickets: 49, img: 'gifmoney.png' }
    ];

    function rollDrop() {
        const r = Math.random();
        let acc = 0;
        for (const d of DROP_TABLE) {
            acc += d.chance;
            if (r < acc) return d;
        }
        return DROP_TABLE[0];
    }

    function onZombieKilled() {
        if (window.Account) window.Account.addKill();
        const drop = rollDrop();
        if (window.Account) window.Account.addCoins(drop.tickets);
        return drop;
    }

    window.Tickets = { onZombieKilled, rollDrop, DROP_TABLE };
})();
