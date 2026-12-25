
lucide.createIcons();

// ------------------------------------------
// 1. BACKGROUND MUSIC (user-provided MP3)
// ------------------------------------------
const backgroundMusic = document.getElementById('background-music');
let isPlaying = false;

async function startMusic() {
    if (isPlaying) return;
    try {
        await backgroundMusic.play();
        isPlaying = true;
        document.getElementById('music-toggle').classList.remove('hidden');
        document.getElementById('music-icon').classList.add('music-playing');
        document.getElementById('music-icon').setAttribute('data-lucide', 'music');
        lucide.createIcons();
    } catch (error) {
        // Playback may be blocked until the visitor interacts with the page.
        isPlaying = false;
    }
}

function toggleMusic() {
    const icon = document.getElementById('music-icon');
    if (isPlaying) {
        backgroundMusic.pause();
        isPlaying = false;
        icon.classList.remove('music-playing');
        icon.setAttribute('data-lucide', 'volume-x');
    } else {
        startMusic();
    }
    lucide.createIcons();
}

document.getElementById('music-toggle').addEventListener('click', toggleMusic);


// ------------------------------------------
// 2. REALISTIC WAX SEAL ENVELOPE SEQUENCE
// ------------------------------------------
const waxSeal = document.getElementById('wax-seal');
const envelopeBody = document.getElementById('envelope-body');
const envelopeOverlay = document.getElementById('envelope-overlay');
const sealHint = document.getElementById('seal-hint');
let isOpening = false;

waxSeal.addEventListener('click', () => {
    if (isOpening) return;
    isOpening = true;

    // Step 1: Start music and fade out wax seal
    startMusic();
    waxSeal.classList.add('cracked');
    sealHint.style.opacity = '0';

    // Step 2: Open envelope flap
    setTimeout(() => {
        envelopeBody.classList.add('flap-open');
    }, 450);

    // Step 3: Slide invitation card out
    setTimeout(() => {
        envelopeBody.classList.add('card-out');
    }, 1150);

    // Step 4: Fade out envelope overlay
    setTimeout(() => {
        envelopeOverlay.classList.add('fade-out');
        document.body.classList.remove('locked');
        initScrollReveal();

        // Show a gentle hint so visitors know the invitation continues below.
        const scrollHint = document.getElementById('scroll-hint');
        if (scrollHint) {
            setTimeout(() => scrollHint.classList.add('visible'), 500);
        }
    }, 3000);
});


// Myanmar Time: January 17, 2027, 08:00 AM (UTC+6:30)
const weddingDate = new Date("2027-01-17T08:00:00+06:30").getTime();

function updateCountdown() {
    const now = Date.now();
    const diff = weddingDate - now;

    if (diff > 0) {
        document.getElementById("cd-days").innerText =
            String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');

        document.getElementById("cd-hours").innerText =
            String(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');

        document.getElementById("cd-minutes").innerText =
            String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');

        document.getElementById("cd-seconds").innerText =
            String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');
    }
}

setInterval(updateCountdown, 1000);
updateCountdown();

// ------------------------------------------
// 4. PHOTO GALLERY & LIGHTBOX
// ------------------------------------------
const galleryPhotos = [
    "assets/prewd1.jpg",
    "assets/prewd2.jpg",
    "assets/prewd3.jpg",
    "assets/prewd4.jpg"
];

let currentSlide = 0;

const galleryGrid = document.getElementById('gallery-grid');

galleryPhotos.forEach((src, idx) => {
    const div = document.createElement('div');

    div.className = "aspect-[3/4] rounded-t-full rounded-b-md overflow-hidden border-2 border-gold/70 shadow-md cursor-pointer bg-amberBg/20 p-1 bg-cream-light";

    div.innerHTML = `<img src="${src}" alt="Pre-wedding ${idx + 1}" class="w-full h-full object-cover rounded-t-full rounded-b-sm hover:scale-105 transition duration-500" onerror="this.src='https://placehold.co/400x530/9E4B1D/FBF4E4?text=Photo+${idx + 1}'">`;

    div.onclick = () => openLightbox(idx);
    galleryGrid.appendChild(div);
});

function openLightbox(idx) {
    currentSlide = idx;
    document.getElementById('lightbox-img').src = galleryPhotos[currentSlide];
    document.getElementById('lightbox').classList.remove('hidden');
}

function closeLightbox() {
    document.getElementById('lightbox').classList.add('hidden');
}

function changeSlide(step) {
    currentSlide = (currentSlide + step + galleryPhotos.length) % galleryPhotos.length;
    document.getElementById('lightbox-img').src = galleryPhotos[currentSlide];
}


// ------------------------------------------
// 4B. DRAGGABLE 3D MEMORY CAROUSEL
// ------------------------------------------
const memoryCarouselPhotos = [
    { src: "assets/morewd1.jpg", alt: "Wedding ceremony memory", caption: "အမှတ်တရ မင်္ဂလာအချိန်လေးများ" },
    { src: "assets/morewd2.jpg", alt: "Wedding celebration memory", caption: "ပျော်ရွှင်ခြင်းများ ပြည့်နှက်နေသော နေ့ရက်များ" },
    { src: "assets/morewd3.jpg", alt: "Wedding couple memory", caption: "အတူတူ လျှောက်လှမ်းမည့် ဘဝခရီးလမ်း" },
    { src: "assets/morewd4.jpg", alt: "Wedding floral memory", caption: "မေတ္တာတရားများဖြင့် လှပသော အနာဂတ်" },
    { src: "assets/morewd5.jpg", alt: "Wedding portrait memory", caption: "အတူတူ ဖန်တီးမည့် အမှတ်တရများ" }
];

const memoryCarousel = document.getElementById('memory-carousel');
const memoryCarouselStage = document.getElementById('memory-carousel-stage');
const memoryCarouselTrack = document.getElementById('memory-carousel-track');
const memoryCarouselDots = document.getElementById('memory-carousel-dots');

let memoryCarouselIndex = 0;
let memoryDragStartX = 0;
let memoryDragDeltaX = 0;
let memoryIsDragging = false;
let memoryCarouselTimer;

memoryCarouselPhotos.forEach((photo, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'memory-carousel-card';
    card.setAttribute('aria-label', `Show photo ${index + 1}: ${photo.alt}`);

    card.innerHTML = `<img src="${photo.src}" alt="${photo.alt}" draggable="false"><span class="memory-carousel-card-shade"></span><span class="memory-carousel-card-caption">${photo.caption}</span>`;

    card.addEventListener('click', () => {
        const diff = index - memoryCarouselIndex;

        if (diff !== 0) {
            memoryCarouselIndex = index;
            renderMemoryCarousel();
            restartMemoryCarousel();
        }
    });

    memoryCarouselTrack.appendChild(card);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'memory-carousel-dot';
    dot.setAttribute('aria-label', `Go to photo ${index + 1}`);

    dot.addEventListener('click', () => {
        memoryCarouselIndex = index;
        renderMemoryCarousel();
        restartMemoryCarousel();
    });

    memoryCarouselDots.appendChild(dot);
});

function renderMemoryCarousel() {
    const cards = memoryCarouselTrack.querySelectorAll('.memory-carousel-card');
    const count = memoryCarouselPhotos.length;

    cards.forEach((card, index) => {
        let offset = index - memoryCarouselIndex;

        if (offset > count / 2) offset -= count;
        if (offset < -count / 2) offset += count;

        const abs = Math.abs(offset);

        card.style.transform = `translateX(calc(-50% + ${offset * 16}vw)) translateZ(${-abs * 38}px) rotateY(${offset * -28}deg) scale(${1 - abs * 0.12})`;
        card.style.zIndex = String(20 - abs);
        card.style.opacity = abs > 2 ? '0' : (abs === 2 ? '0.52' : '1');
        card.style.pointerEvents = abs > 1 ? 'none' : 'auto';
        card.setAttribute('aria-hidden', abs === 0 ? 'false' : 'true');
        card.classList.toggle('is-active', offset === 0);
    });

    memoryCarouselDots.querySelectorAll('button').forEach((dot, i) => {
        dot.classList.toggle('active', i === memoryCarouselIndex);
        dot.setAttribute('aria-current', i === memoryCarouselIndex ? 'true' : 'false');
    });
}

function nextMemoryPhoto() {
    memoryCarouselIndex = (memoryCarouselIndex + 1) % memoryCarouselPhotos.length;
    renderMemoryCarousel();
}

function previousMemoryPhoto() {
    memoryCarouselIndex = (memoryCarouselIndex - 1 + memoryCarouselPhotos.length) % memoryCarouselPhotos.length;
    renderMemoryCarousel();
}

function restartMemoryCarousel() {
    window.clearInterval(memoryCarouselTimer);

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        memoryCarouselTimer = window.setInterval(nextMemoryPhoto, 5200);
    }
}

document.getElementById('memory-carousel-next').addEventListener('click', () => {
    nextMemoryPhoto();
    restartMemoryCarousel();
});

document.getElementById('memory-carousel-prev').addEventListener('click', () => {
    previousMemoryPhoto();
    restartMemoryCarousel();
});

memoryCarouselStage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    memoryIsDragging = true;
    memoryDragStartX = event.clientX;
    memoryDragDeltaX = 0;

    memoryCarouselStage.classList.add('is-dragging');
    memoryCarouselStage.setPointerCapture(event.pointerId);

    window.clearInterval(memoryCarouselTimer);
});

memoryCarouselStage.addEventListener('pointermove', (event) => {
    if (!memoryIsDragging) return;
    memoryDragDeltaX = event.clientX - memoryDragStartX;
});

function finishMemoryDrag() {
    if (!memoryIsDragging) return;

    memoryIsDragging = false;
    memoryCarouselStage.classList.remove('is-dragging');

    if (Math.abs(memoryDragDeltaX) > 35) {
        if (memoryDragDeltaX < 0) {
            nextMemoryPhoto();
        } else {
            previousMemoryPhoto();
        }
    }

    memoryDragDeltaX = 0;
    restartMemoryCarousel();
}

memoryCarouselStage.addEventListener('pointerup', finishMemoryDrag);
memoryCarouselStage.addEventListener('pointercancel', finishMemoryDrag);
memoryCarouselStage.addEventListener('lostpointercapture', finishMemoryDrag);

memoryCarouselStage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
        nextMemoryPhoto();
        restartMemoryCarousel();
    }

    if (event.key === 'ArrowLeft') {
        previousMemoryPhoto();
        restartMemoryCarousel();
    }
});

memoryCarousel.addEventListener('mouseenter', () => window.clearInterval(memoryCarouselTimer));
memoryCarousel.addEventListener('mouseleave', restartMemoryCarousel);
memoryCarousel.addEventListener('focusin', () => window.clearInterval(memoryCarouselTimer));
memoryCarousel.addEventListener('focusout', restartMemoryCarousel);

renderMemoryCarousel();
restartMemoryCarousel();


// ------------------------------------------
// 5. GIFT TABS & COPY TO CLIPBOARD
// ------------------------------------------
function switchGiftTab(tab) {
    const kpayDiv = document.getElementById('gift-kpay');
    const waveDiv = document.getElementById('gift-wave');
    const kpayBtn = document.getElementById('tab-kpay');
    const waveBtn = document.getElementById('tab-wave');

    if (tab === 'kpay') {
        kpayDiv.classList.remove('hidden');
        waveDiv.classList.add('hidden');

        kpayBtn.className = "py-2 rounded-md text-xs font-bold font-mmBody transition bg-crimson text-cream-light shadow";
        waveBtn.className = "py-2 rounded-md text-xs font-bold font-mmBody transition text-espresso hover:bg-gold/15";
    } else {
        waveDiv.classList.remove('hidden');
        kpayDiv.classList.add('hidden');

        waveBtn.className = "py-2 rounded-md text-xs font-bold font-mmBody transition bg-crimson text-cream-light shadow";
        kpayBtn.className = "py-2 rounded-md text-xs font-bold font-mmBody transition text-espresso hover:bg-gold/15";
    }
}

function copyText(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    showToast("ကူးယူပြီးပါပြီ!");
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}


// ------------------------------------------
// 6. PRIVATE GUEST WISHES
// Google Sheets via Google Apps Script
// ------------------------------------------

// Keep your existing deployed Web App URL.
const WISHES_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwR62LCvZONbtgaFuifpupbaMOD7I2JSvzcAN85bTRkpjLL4ppIQMoO1uyw1Q-By-nI/exec";

const wishForm = document.getElementById('wish-form');
const wishSubmit = document.getElementById('wish-submit');
const wishStatus = document.getElementById('wish-status');

wishForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('wish-name').value.trim();
    const message = document.getElementById('wish-message').value.trim();
    const honeypot = document.getElementById('wish-website').value.trim();

    if (!name || !message) {
        wishStatus.textContent = "အမည်နှင့် ဆုမွန်ကောင်းစာကို ဖြည့်ပေးပါ။";
        return;
    }

    if (WISHES_WEB_APP_URL.includes('PASTE_YOUR_')) {
        wishStatus.textContent = "Google Sheets ချိတ်ဆက်ရန် Setup အဆင့်များကို အရင်ပြီးစီးပေးပါ။";
        showToast("Google Sheets ချိတ်ဆက်မှု မပြီးသေးပါ။");
        return;
    }

    wishSubmit.disabled = true;
    wishSubmit.classList.add('opacity-60');
    wishSubmit.textContent = "ပေးပို့နေပါသည်...";
    wishStatus.textContent = "သင့်ဆုမွန်ကောင်းစာကို ပေးပို့နေပါသည်။";

    try {
        const payload = new URLSearchParams({
            guestName: name,
            wishMessage: message,
            website: honeypot
        });

        // Stop waiting if the request takes longer than 20 seconds.
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
            controller.abort();
        }, 20000);

        try {
            await fetch(WISHES_WEB_APP_URL, {
                method: 'POST',
                mode: 'no-cors',
                body: payload,
                signal: controller.signal
            });
        } finally {
            clearTimeout(timeoutId);
        }

        // no-cors does not allow the browser to read Google's response.
        // Therefore, verify the saved entry in Google Sheets.
        wishForm.reset();

        wishStatus.textContent =
            "ပေးပို့မှု ပြီးဆုံးပါပြီ။";

        showToast("ပေးပို့မှု ပြီးဆုံးပါပြီ။");

    } catch (error) {
        console.error('Wish submission failed:', error);

        if (error.name === 'AbortError') {
            wishStatus.textContent =
                "တုံ့ပြန်မှု ကြာမြင့်နေပါသည်။ ခဏစောင့်ပြီး စစ်ဆေးပါ။";
        } else {
            wishStatus.textContent =
                "ပေးပို့မှု မအောင်မြင်ပါ။ Internet connection ကိုစစ်ပြီး ထပ်ကြိုးစားပါ။";
        }

        showToast("ပေးပို့မှုကို အတည်မပြုနိုင်ပါ။");

    } finally {
        wishSubmit.disabled = false;
        wishSubmit.classList.remove('opacity-60');
        wishSubmit.textContent = "ဆုတောင်းစကား ပေးပို့မည်";
    }
});


// ------------------------------------------
// 7. SCROLL REVEAL
// ------------------------------------------
function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}


// ------------------------------------------
// 8. FLOATING GOLDEN GINKGO LEAVES CANVAS
// ------------------------------------------
const canvas = document.getElementById('ginkgo-canvas');
const ctx = canvas.getContext('2d');
let leaves = [];

function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

for (let i = 0; i < 16; i++) {
    leaves.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 8 + 6,
        speedY: Math.random() * 0.65 + 0.3,
        speedX: Math.random() * 0.45 - 0.22,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        opacity: Math.random() * 0.45 + 0.2
    });
}

function drawGinkgoLeaf(x, y, size, angle, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = `rgba(212, 175, 55, ${opacity})`;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.4);
    ctx.quadraticCurveTo(-size, -size * 0.3, -size * 0.4, -size);
    ctx.lineTo(0, -size * 0.65);
    ctx.lineTo(size * 0.4, -size);
    ctx.quadraticCurveTo(size, -size * 0.3, 0, size * 0.4);
    ctx.fill();

    ctx.restore();
}

function animateLeaves() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    leaves.forEach(l => {
        drawGinkgoLeaf(l.x, l.y, l.size, l.angle, l.opacity);

        l.y += l.speedY;
        l.x += l.speedX + Math.sin(l.angle) * 0.2;
        l.angle += l.spin;

        if (l.y > canvas.height + 20) {
            l.y = -20;
            l.x = Math.random() * canvas.width;
        }
    });

    requestAnimationFrame(animateLeaves);
}

animateLeaves();


// ------------------------------------------
// SCROLL DOWN HINT
// ------------------------------------------
const invitationScrollHint = document.getElementById('scroll-hint');

if (invitationScrollHint) {
    invitationScrollHint.addEventListener('click', () => {
        window.scrollBy({
            top: Math.round(window.innerHeight * 0.7),
            behavior: 'smooth'
        });
    });

    window.addEventListener('scroll', () => {
        if (window.scrollY > 35) {
            invitationScrollHint.classList.remove('visible');
        }
    }, { passive: true });
}
