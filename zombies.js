(function () {
    'use strict';

    const Game = window.Game;
    const IMAGES = window.IMAGES;
    const CONE_HP = window.CONE_HP;
    const ZOMBIE_HP = window.ZOMBIE_HP;

    Game.prototype.spawnZombie = function () {
        if (!this.gameRunning) return;
        const row = Math.floor(Math.random() * this.rows);
        const isCone = Math.random() < 0.35;
        const zombie = document.createElement('img');
        zombie.src = isCone ? IMAGES.cone_zombie : IMAGES.zombie;
        zombie.className = 'zombie';
        const rowElement = document.querySelector(`.row[data-row="${row}"]`);
        const rowWidth = rowElement.getBoundingClientRect().width;

        zombie.style.left = `${rowWidth + (this.cellWidth * 2)}px`;
        zombie.style.top = `${this.cellHeight / 2 - 57}px`;
        rowElement.appendChild(zombie);

        const zombieObj = {
            id: Date.now() + Math.random(),
            row,
            x: rowWidth + (this.cellWidth * 2),
            hp: isCone ? CONE_HP : ZOMBIE_HP,
            maxHp: isCone ? CONE_HP : ZOMBIE_HP,
            hasCone: isCone,
            element: zombie,
            alive: true,
            speed: 0.7,
            eating: false,
            damageInterval: null,
            eatingPlantCol: -1,
            hasEntered: false
        };
        this.zombies.push(zombieObj);
        this.moveZombie(zombieObj);
    };

    Game.prototype.onConeDestroyed = function (zombie) {
        zombie.hasCone = false;
        const baseSrc = zombie.eating ? IMAGES.zombie_eat : IMAGES.zombie;
        zombie.element.src = baseSrc;
    };

    Game.prototype.moveZombie = function (zombie) {
        if (!zombie.alive || !this.gameRunning) return;
        const interval = setInterval(() => {
            if (!zombie.alive || !this.gameRunning) { clearInterval(interval); return; }

            if (!zombie.hasEntered) {
                const rightCol = this.cols - 1;
                const enterX = rightCol * this.cellWidth;
                if (zombie.x <= enterX + this.cellWidth) {
                    zombie.hasEntered = true;
                }
            }

            let hasPlant = false;
            for (let c = 0; c < this.cols; c++) {
                if (this.plants[zombie.row][c]) {
                    const plantX = c * this.cellWidth;
                    const zombieHitbox = { left: zombie.x, right: zombie.x + 90, top: 20, bottom: 95 };
                    if (zombieHitbox.right > plantX && zombieHitbox.left < plantX + this.cellWidth) {
                        hasPlant = true;
                        if (!zombie.eating) {
                            zombie.eating = true;
                            zombie.eatingPlantCol = c;
                            if (zombie.hasCone) {
                                zombie.element.src = IMAGES.cone_zombie_eat;
                            } else {
                                zombie.element.src = IMAGES.zombie_eat;
                            }
                            this.startEating(zombie, c);
                        }
                        break;
                    }
                }
            }

            if (!hasPlant) {
                if (zombie.eating) {
                    zombie.eating = false;
                    zombie.eatingPlantCol = -1;
                    if (zombie.damageInterval) clearInterval(zombie.damageInterval);
                    zombie.element.src = zombie.hasC
