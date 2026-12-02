(function () {
    'use strict';

    const ZOMBIE_WALK_URL = 'kvasake walk.gif';
    const ZOMBIE_EAT_URL = 'kvasake 67.gif';
    const CONE_ZOMBIE_WALK_URL = 'konys idet.gif';
    const CONE_ZOMBIE_EAT_URL = 'kvasake konys eat.gif';

    const IMAGES = {
        sunflower: '9870.gif',
        peashooter: 'goroxidle.gif',
        peashooter_fallback: 'https://fortport.ru/photo/55462',
        peashooter_shoot: 'gorox boom.gif',
        zombie: ZOMBIE_WALK_URL,
        zombie_eat: ZOMBIE_EAT_URL,
        cone_zombie: CONE_ZOMBIE_WALK_URL,
        cone_zombie_eat: CONE_ZOMBIE_EAT_URL,
        projectile: 'yshlepak gun.webp',
        mower: 'frisk.webp',
        sun: 'https://cdn-icons-png.flaticon.com/512/2720/2720081.png',
        grass1: 'trava.webp',
        grass2: 'trava2.webp',
        egg: 'egg.webp',
        egg_cracked: 'egg2.webp',
        egg_broken: 'egg3.webp',
        egg_dead: 'egg4.webp',
        particle: 'egg damage.webp',
        ushlepok_idle: 'amamam.gif',
        ushlepok_bite: 'улепок кусает.gif',
        ushlepok_chew: 'ушлепок ест.gif',
        ushlepok_shoot: 'vis.gif',
        krumi1: 'круми1.png',
        krumi2: 'круми2.png',
        krumi3: 'круми3.png',
        krumi4: 'круми4.png',
        mina_sleep: 'mina sleep.webp',
        mina_armed: 'mina.webp',
        explosion: 'boom123.gif'
    };

    const AUDIO_FILES = {
        background: 'plants_vs_zombies_04 - Grasswalk.mp3',
        sunPickup: 'plants-vs-zombies-sun-pickup.mp3',
        seedPacket: 'plants-vs-zombies-seed-packet-sound.mp3',
        planting: 'plants-vs-zombies-planting-sound.mp3',
        hit: 'plants-vs-zombies-hit.mp3',
        chomp: 'chomp.mp3',
        chomp2: 'chomp2.mp3',
        boom: 'boom.mp3'
    };

    const PLANT_COOLDOWNS = {
        sunflower: 7500,
        peashooter: 7500,
        egg: 30000,
        ushlepok: 7500,
        mina: 30000
    };
    const CONE_HP = 380;
    const ZOMBIE_HP = 200;
    const USHLEPOK_CHEW_TIME = 40000;
    const USHLEPOK_BITE_TIME = 1000;
    const USHLEPOK_SHOOT_DELAY = 1250;
    const USHLEPOK_SHOOT_DAMAGE = 45;
    const USHLEPOK_RANGE_CELLS = 2;
    const EGG_KRUMI_CHANCE = 0.03;
    const MINA_ARM_TIME = 15000;
    const MINA_DAMAGE = 600;
    const MINA_DAMAGE_SECOND = 600;
    const MINA_SECOND_HIT_DELAY = 500;
    const MINA_HP = 300;
    const ALL_PLANT_TYPES = ['sunflower', 'peashooter', 'egg', 'ushlepok', 'mina'];

    class AudioManager {
        constructor() {
            this.sounds = {};
            this.backgroundMusic = null;
            this.menuMusic = null;
            this.musicEnabled = true;
            this.initAudio();
        }
        initAudio() {
            for (const [key, file] of Object.entries(AUDIO_FILES)) {
                const audio = new Audio(file);
                audio.preload = 'auto';
                this.sounds[key] = audio;
            }
            this.backgroundMusic = this.sounds.background;
            this.backgroundMusic.loop = true;
            this.backgroundMusic.volume = 0.3;
            this.menuMusic = new Audio('menu.mp3');
            this.menuMusic.loop = true;
            this.menuMusic.volume = 0.3;
        }
        toggleMusic() {
            this.musicEnabled = !this.musicEnabled;
            if (!this.musicEnabled) {
                this.menuMusic.pause();
                this.backgroundMusic.pause();
            } else {
                const menuOverlay = document.getElementById('menuOverlay');
                if (menuOverlay && !menuOverlay.classList.contains('hidden')) {
                    this.playMenuMusic();
                } else {
                    this.playBackground();
                }
            }
            return this.musicEnabled;
        }
        playMenuMusic() {
            if (!this.musicEnabled) return;
            this.menuMusic.currentTime = 0;
            this.menuMusic.play().catch(() => {});
        }
        stopMenuMusic() {
            this.menuMusic.pause();
            this.menuMusic.currentTime = 0;
        }
        playBackground() {
            if (!this.musicEnabled) return;
            this.backgroundMusic.currentTime = 0;
            this.backgroundMusic.play().catch(() => {});
        }
        stopBackground() {
            this.backgroundMusic.pause();
            this.backgroundMusic.currentTime = 0;
        }
        playSound(soundKey) {
            const sound = this.sounds[soundKey];
            if (sound) {
                sound.currentTime = 0;
                sound.play().catch(() => {});
            }
        }
        playChomp() {
            const sounds = [this.sounds.chomp, this.sounds.chomp2];
            const randomSound = sounds[Math.floor(Math.random() * sounds.length)];
            if (randomSound) {
                randomSound.currentTime = 0;
                randomSound.play().catch(() => {});
            }
        }
    }

    class Game {
        constructor() {
            this.sunCount = 150;
            this.selectedPlant = null;
            this.gameRunning = false;
            this.rows = 5;
            this.cols = 9;
            this.plants = [];
            this.zombies = [];
            this.projectiles = [];
            this.mowers = [];
            this.suns = [];
            this.intervals = [];
            this.timeouts = [];
            this.zombieCounter = 0;
            this.waveNumber = 1;
            this.audioManager = new AudioManager();
            this.cellWidth = 0;
            this.cellHeight = 0;
            this.gameStartTime = 0;
            this.gameContainer = document.getElementById('gameContainer');
            this.plantCooldowns = { sunflower: 0, peashooter: 0, egg: 0, ushlepok: 0, mina: 0 };
            this._scale = 1;

            this.dom = {
                ghostPlant: document.getElementById('ghostPlant'),
                lawn: document.getElementById('lawn'),
                sunCount: document.getElementById('sunCount'),
                loadingScreen: document.getElementById('loadingScreen'),
                loadingProgress: document.getElementById('loadingProgress'),
                loadingBarFill: document.getElementById('loadingBarFill'),
                loadingZombie: document.getElementById('loadingZombie'),
                loadingFile: document.getElementById('loadingFile'),
                splashScreen: document.getElementById('splashScreen'),
                menuOverlay: document.getElementById('menuOverlay'),
                startBtn: document.getElementById('startBtn'),
                musicToggle: document.getElementById('musicToggle'),
                musicIcon: document.getElementById('musicIcon'),
                seeds: {
                    sunflower: document.getElementById('seedSunflower'),
                    peashooter: document.getElementById('seedPeashooter'),
                    egg: document.getElementById('seedEgg'),
                    ushlepok: document.getElementById('seedUshlepok'),
                    mina: document.getElementById('seedMina')
                },
                cooldowns: {
                    sunflower: document.getElementById('cooldownSunflower'),
                    peashooter: document.getElementById('cooldownPeashooter'),
                    egg: document.getElementById('cooldownEgg'),
                    ushlepok: document.getElementById('cooldownUshlepok'),
                    mina: document.getElementById('cooldownMina')
                }
            };

            this.adjustScale();
            window.addEventListener('resize', () => this.adjustScale(), { passive: true });

            this.init();
            this.preloadAssets();
        }

        adjustScale() {
            const visualW = window.visualViewport ? window.visualViewport.width : window.innerWidth;
            const visualH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
            const scaleX = visualW / 1280;
            const scaleY = visualH / 800;
            const scale = Math.min(scaleX, scaleY);
            this.gameContainer.style.setProperty('--game-scale', scale);
            this._scale
