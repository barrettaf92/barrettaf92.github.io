const DISCORD_ID = '544101818540752896';
const API_KEY = '';

// Navbar scroll effect
const navbar = document.getElementById('navbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}


const words = [
    "discord.gg/hawksrp",
    "discord.gg/ozsunucum",
    "github.com/barrettaf92"
];
let i = 0;
let timer;

const typingElement = document.querySelector('.typing-text');

function typingEffect() {
    if (!typingElement) return;
    const word = words[i].split("");
    var loopTyping = function () {
        if (word.length > 0) {
            typingElement.innerHTML += word.shift();
        } else {
            setTimeout(deletingEffect, 2000);
            return false;
        }
        timer = setTimeout(loopTyping, 100);
    };
    loopTyping();
}

function deletingEffect() {
    if (!typingElement) return;
    const word = words[i].split("");
    var loopDeleting = function () {
        if (word.length > 0) {
            word.pop();
            typingElement.innerHTML = word.join("");
        } else {
            if (words.length > (i + 1)) {
                i++;
            } else {
                i = 0;
            }
            typingEffect();
            return false;
        }
        timer = setTimeout(loopDeleting, 50);
    };
    loopDeleting();
}

if (typingElement) {
    typingEffect();
}


async function fetchDiscordStatus() {
    const discordUsername = document.getElementById('discord-username');
    if (!discordUsername) return;

    try {
        const response = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`, {
            headers: {
                'Authorization': API_KEY
            }
        });


        if (!response.ok) {
            if (response.status === 404) {
                discordUsername.textContent = 'Bağlantı Gerekli';
                document.getElementById('discord-discriminator').textContent = 'Lanyard';
                document.getElementById('discord-activity').innerHTML = `
                    <p style="color: #ff5f56; font-size: 0.8rem;">
                        Lanyard sizi göremiyor.<br>
                        Discord sunucusuna katılmanız lazım.<br>
                        <a href="https://discord.gg/lanyard" target="_blank" style="color: #fff; text-decoration: underline;">Buraya Tıkla ve Katıl</a>
                    </p>
                `;
                document.getElementById('discord-status').style.backgroundColor = '#f04747';
                return;
            }
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
            const { discord_user, discord_status, activities } = data.data;


            const avatarUrl = discord_user.avatar
                ? `https://cdn.discordapp.com/avatars/${discord_user.id}/${discord_user.avatar}.png?size=256`
                : 'https://cdn.discordapp.com/embed/avatars/0.png';
            document.getElementById('discord-avatar').src = avatarUrl;

            // Banner Handling
            const bannerElement = document.querySelector('.discord-banner');
            if (bannerElement) {
                if (discord_user.banner) {
                    const bannerExtension = discord_user.banner.startsWith('a_') ? 'gif' : 'png';
                    const bannerUrl = `https://cdn.discordapp.com/banners/${discord_user.id}/${discord_user.banner}.${bannerExtension}?size=512`;
                    bannerElement.style.backgroundImage = `url(${bannerUrl})`;
                    bannerElement.style.backgroundSize = 'cover';
                    bannerElement.style.backgroundPosition = 'center';
                } else {
                    if (discord_user.banner_color) {
                        bannerElement.style.backgroundImage = 'none';
                        bannerElement.style.backgroundColor = discord_user.banner_color;
                    } else {
                        bannerElement.style.backgroundImage = ''; // Revert to CSS (stripes)
                        bannerElement.style.backgroundColor = '';
                    }
                }
            }


            const globalName = discord_user.global_name || discord_user.username || "Kullanıcı";
            const username = discord_user.discriminator === "0" ? `@${discord_user.username}` : `${discord_user.username}#${discord_user.discriminator}`;

            document.getElementById('discord-username').textContent = globalName;
            document.getElementById('discord-discriminator').textContent = username;


            let badgeBox = document.getElementById('discord-badges');
            if (!badgeBox) {
                badgeBox = document.createElement('div');
                badgeBox.id = 'discord-badges';
                badgeBox.style.cssText = 'position: absolute; top: 12px; right: 12px; display: flex; gap: 6px; background: rgba(0,0,0,0.6); padding: 4px; border-radius: 8px; backdrop-filter: blur(4px); z-index: 100;';
                document.querySelector('.discord-card').appendChild(badgeBox);
            }
            badgeBox.innerHTML = '';

            if (discord_user.public_flags) {
                const flags = discord_user.public_flags;
                if (flags & 4194304) {
                    badgeBox.innerHTML += `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji/assets/72x72/1f4bb.png" title="Active Developer" style="width:18px; height:18px;">`;
                }
                if (flags & 256) {
                    badgeBox.innerHTML += `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji/assets/72x72/1f7e2.png" title="HypeSquad Balance" style="width:18px; height:18px;">`;
                }
                if (flags & 64) {
                    badgeBox.innerHTML += `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji/assets/72x72/1f7e3.png" title="HypeSquad Bravery" style="width:18px; height:18px;">`;
                }
                if (flags & 128) {
                    badgeBox.innerHTML += `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji/assets/72x72/1f7e0.png" title="HypeSquad Brilliance" style="width:18px; height:18px;">`;
                }
                if (flags & 512) {
                    badgeBox.innerHTML += `<img src="https://cdn.jsdelivr.net/gh/twitter/twemoji/assets/72x72/1f48e.png" title="Early Supporter" style="width:18px; height:18px;">`;
                }
            }


            const statusColor = {
                online: '#43b581',
                idle: '#faa61a',
                dnd: '#f04747',
                offline: '#747f8d'
            };
            document.getElementById('discord-status').style.backgroundColor = statusColor[discord_status] || statusColor.offline;


            const activityElement = document.getElementById('discord-activity');


            activityElement.innerHTML = '';

            if (activities && activities.length > 0) {
                const spotify = activities.find(a => a.id === 'spotify:1');
                const game = activities.find(a => a.type === 0);
                const custom = activities.find(a => a.type === 4);

                const activity = spotify || game || custom || activities[0];

                let iconHtml = '';
                if (activity.assets && activity.assets.large_image) {
                    let imgUrl = activity.assets.large_image;
                    if (imgUrl.startsWith('spotify:')) {
                        imgUrl = `https://i.scdn.co/image/${imgUrl.split(':')[1]}`;
                    } else {
                        imgUrl = `https://cdn.discordapp.com/app-assets/${activity.application_id}/${activity.assets.large_image}.png`;
                    }
                    iconHtml = `<img src="${imgUrl}" style="width: 60px; height: 60px; border-radius: 8px; margin-right: 10px; float: left;">`;
                }

                activityElement.innerHTML = `
                    <div style="display: flex; align-items: center;">
                        ${iconHtml}
                        <div>
                            <div style="font-weight: bold; font-size: 0.9rem; color: #fff;">${activity.name}</div>
                            <div style="font-size: 0.8rem; color: #bbb;">${activity.details || ''}</div>
                            <div style="font-size: 0.8rem; color: #bbb;">${activity.state || ''}</div>
                        </div>
                    </div>
                `;
            } else {
                activityElement.innerHTML = '<p style="color: #bbb; font-style: italic;">Şu an bir şey yapmıyor.</p>';
            }
        }
    } catch (error) {
        console.error('Discord verisi çekilemedi:', error);
        if (document.getElementById('discord-username').textContent !== 'Bağlantı Gerekli') {
            document.getElementById('discord-username').textContent = 'Hata';
            document.getElementById('discord-activity').innerHTML = '<p>Veri çekilemedi. Konsola bak.</p>';
        }
    }
}

fetchDiscordStatus();
setInterval(fetchDiscordStatus, 30000);

const translations = {
    tr: {
        nav_home: "Ana Sayfa",
        nav_about: "Hakkımda",
        hero_greeting: "Selam, ben",
        hero_headline: "Developer,",
        cta_whatido: "Neler Yapıyorum?",
        discord_loading: "Yükleniyor...",
        discord_idle: "Şu an bir şey yapmıyor.",
        skills_title: "Yetenekler & Araçlar",
        footer_rights: "2025 Tüm hakları saklıdır.",
        about_title: "Hakkımda",
        about_text: `Adım <strong>Eren</strong>, 2020'den beri yazılım ile uğraşıyorum, aktif olarak <a href="" target="_blank" style="color: #5865F2; text-decoration: none; font-weight: bold;">Yazılım</a> alanlarında Geliştirici olarak faaliyet gösteriyorum.`,
        projects_title: "Projelerim",
        contributions_title: "Katkıda Bulunduklarım",
        proj_barretta_title: "FiveM",
        proj_barretta_desc: "Boş zamanlarımda hobi amaçlı geliştirdiğim, eğlenceli ve işlevsel açık kaynaklı FiveM scriptleri.",
        proj_animeverse_title: "AnimeVerse",
        proj_animeverse_desc: "Kendi zevkime göre tasarladığım, modern arayüzlü ve kullanıcı dostu bir anime izleme platformu.",
        proj_stgmulti_desc: "Discord entegreli modern CSS ve JavaScript ile yapılmış website.",
        proj_stgmult_title: "Website",
        proj_portfolio_title: "Discord Bot",
        proj_portfolio_desc: "Discord botları için geliştirilmiş modern JavaScript ve Node.js.",
        contrib_urpv_title: "Los Vines",
        contrib_urpv_desc: "FiveM sunucusu için sistem geliştirme, altyapı optimizasyonu ve oyun modlarının entegrasyonu.",
        contrib_hawksrp_title: "HawksRP",
        contrib_hawksrp_desc: "FiveM sunucusu için sistem geliştirme, altyapı optimizasyonu ve oyun modlarının entegrasyonu.",
        contrib_aty_title: "ozsunucum.net",
        contrib_aty_desc: "Hosting hizmetleri sağlayan özsunucum.net'in CSS tasarımı ve JavaScript entegrasyonu."
    },
    en: {
        nav_home: "Home",
        nav_about: "About Me",
        hero_greeting: "Hi, I'm",
        hero_headline: "Just hanging out,",
        cta_whatido: "What I Do?",
        discord_loading: "Loading...",
        discord_idle: "Currently idling.",
        skills_title: "Skills & Tools",
        footer_rights: "2025 All rights reserved.",
        about_title: "About Me",
        about_text: `My name is <strong>Eren</strong>, I've been into software since 2020, I'm currently active as a Developer in <a href="" target="_blank" style="color: #5865F2; text-decoration: none; font-weight: bold;">Software</a> fields.`,
        projects_title: "My Projects",
        contributions_title: "Contributions",
        proj_barretta_title: "FiveM",
        proj_barretta_desc: "Fun and functional open-source FiveM scripts I developed in my spare time as a hobby.",
        proj_animeverse_title: "AnimeVerse",
        proj_animeverse_desc: "A modern, user-friendly anime streaming platform designed to my taste.",
        proj_stgmulti_desc: "Modern website built with CSS and JavaScript, integrated with Discord.",
        proj_stgmult_title: "Website",
        proj_portfolio_title: "Discord Bot",
        proj_portfolio_desc: "Modern JavaScript and Node.js developed for Discord bots.",
        contrib_urpv_title: "Los Vines",
        contrib_urpv_desc: "System development, infrastructure optimization, and game mode integration for a FiveM server.",
        contrib_hawksrp_title: "HawksRP",
        contrib_hawksrp_desc: "System development, infrastructure optimization, and game mode integration for a FiveM server.",
        contrib_aty_title: "ozsunucum.net",
        contrib_aty_desc: "CSS design and JavaScript integration for ozsunucum.net hosting services."
    }
};

let currentLang = localStorage.getItem('siteLang') || 'tr';
const langToggleBtn = document.getElementById('lang-toggle');

function updateContent() {
    const texts = translations[currentLang];


    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (texts[key]) {
            if (key === 'about_text') {
                el.innerHTML = texts[key];
            } else {
                el.textContent = texts[key];
            }
        }
    });
}

if (langToggleBtn) {
    langToggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        currentLang = currentLang === 'tr' ? 'en' : 'tr';
        localStorage.setItem('siteLang', currentLang);
        updateContent();
    });
}


updateContent();

// Snow Particles Effect
const snowContainer = document.getElementById('snow-container');
const snowToggle = document.getElementById('snow-toggle');
let snowInterval = null;
let isSnowActive = localStorage.getItem('snowActive') === 'true';

const snowflakes = ['❄', '❅', '❆', '*'];

function createSnowflake() {
    if (!snowContainer || !isSnowActive) return;
    
    const snowflake = document.createElement('div');
    snowflake.className = 'snowflake';
    snowflake.textContent = snowflakes[Math.floor(Math.random() * snowflakes.length)];
    
    const size = Math.random() * 1.5 + 0.5;
    const startX = Math.random() * window.innerWidth;
    const duration = Math.random() * 3 + 2;
    
    snowflake.style.left = startX + 'px';
    snowflake.style.fontSize = size + 'em';
    snowflake.style.animationDuration = duration + 's';
    snowflake.style.animationDelay = '0s';
    snowflake.style.opacity = Math.random() * 0.8 + 0.2;
    
    snowContainer.appendChild(snowflake);
    
    snowflake.addEventListener('animationend', () => {
        if (snowflake && snowflake.parentNode) {
            snowflake.remove();
        }
    });
}

function startSnow() {
    if (!snowContainer || snowInterval) return;
    
    isSnowActive = true;
    localStorage.setItem('snowActive', 'true');
    snowContainer.style.display = 'block';
    
    if (snowToggle) {
        snowToggle.classList.add('active');
    }
    
    // Hemen birkaç kar tanesi oluştur
    for (let i = 0; i < 3; i++) {
        createSnowflake();
    }
    
    snowInterval = setInterval(() => {
        createSnowflake();
    }, 250);
}

function stopSnow() {
    if (!snowContainer) return;
    
    isSnowActive = false;
    localStorage.setItem('snowActive', 'false');
    
    if (snowInterval) {
        clearInterval(snowInterval);
        snowInterval = null;
    }
    
    if (snowToggle) {
        snowToggle.classList.remove('active');
    }
    
    // Mevcut kar tanelerini anında kaldır
    if (snowContainer) {
        snowContainer.style.display = 'none';
        snowContainer.innerHTML = '';
    }
}

function toggleSnow() {
    if (isSnowActive) {
        stopSnow();
    } else {
        startSnow();
    }
}

if (snowToggle) {
    snowToggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSnow();
    });
}

// Sayfa yüklendiğinde durumu kontrol et
if (isSnowActive) {
    startSnow();
} else {
    if (snowContainer) {
        snowContainer.style.display = 'none';
    }
}


