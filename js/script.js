const slider = document.querySelector('.slider-premium');
const slides = slider ? slider.querySelectorAll('span') : [];
const heartContainer = document.querySelector('.hearts');

const total = slides.length;
const angle = 360 / total;

// 3D slider radius
let baseRadius = window.innerWidth < 600 ? 260 : 380;
let radius = baseRadius;
let minRadius = baseRadius * 0.6;
let maxRadius = baseRadius * 1.35;

// Rotation
let rotateY = 0;
let rotateX = 0;

// Drag
let isDragging = false;
let startX = 0;
let startY = 0;

// Touch pinch
let lastPinchDistance = null;

if (slider) {
    slider.style.setProperty('--angle', `${angle}deg`);
    slider.style.setProperty('--radius', `${radius}px`);
    slides.forEach((slide, i) => slide.style.setProperty('--i', i));
}

function applyTransform() {
    if (slider)
        slider.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
}
applyTransform();

// Auto rotation
function autoRotate() {
    if (!isDragging) {
        rotateY += 0.12;
        applyTransform();
    }
    requestAnimationFrame(autoRotate);
}
autoRotate();

// Desktop drag
if (slider) {
    slider.addEventListener('mousedown', e => { isDragging = true; startX = e.clientX; startY = e.clientY; });
    window.addEventListener('mouseup', () => { isDragging = false; });
    window.addEventListener('mousemove', e => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        rotateY += dx * 0.35;
        rotateX -= dy * 0.25;
        rotateX = Math.max(-30, Math.min(30, rotateX));
        startX = e.clientX; startY = e.clientY;
        applyTransform();
    });
    slider.addEventListener('wheel', e => {
        e.preventDefault();
        radius += e.deltaY * 0.4;
        radius = Math.max(minRadius, Math.min(maxRadius, radius));
        slider.style.setProperty('--radius', `${radius}px`);
    }, { passive: false });
}

// Mobile touch
if (slider) {
    slider.addEventListener('touchstart', e => {
        isDragging = true;
        if (e.touches.length === 1) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }
        if (e.touches.length === 2) { lastPinchDistance = getPinchDistance(e); }
    }, { passive: false });

    slider.addEventListener('touchmove', e => {
        e.preventDefault();
        if (e.touches.length === 1 && isDragging) {
            const dx = e.touches[0].clientX - startX;
            const dy = e.touches[0].clientY - startY;
            rotateY += dx * 0.4;
            rotateX -= dy * 0.3;
            rotateX = Math.max(-30, Math.min(30, rotateX));
            startX = e.touches[0].clientX; startY = e.touches[0].clientY;
            applyTransform();
        }
        if (e.touches.length === 2) {
            const currentDistance = getPinchDistance(e);
            if (lastPinchDistance) {
                radius += (lastPinchDistance - currentDistance) * 0.6;
                radius = Math.max(minRadius, Math.min(maxRadius, radius));
                slider.style.setProperty('--radius', `${radius}px`);
            }
            lastPinchDistance = currentDistance;
        }
    }, { passive: false });

    slider.addEventListener('touchend', () => { isDragging = false; lastPinchDistance = null; });
}

function getPinchDistance(e) {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
}

// Hearts animation
if (heartContainer) {
    setInterval(() => {
        const heart = document.createElement('span');
        heart.innerHTML = '💗';
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.animationDuration = 6 + Math.random() * 6 + 's';
        heart.style.fontSize = 14 + Math.random() * 20 + 'px';
        heartContainer.appendChild(heart);
        setTimeout(() => heart.remove(), 12000);
    }, 600);
}

// Responsive resize
window.addEventListener('resize', () => {
    baseRadius = window.innerWidth < 600 ? 260 : 380;
    radius = baseRadius;
    minRadius = baseRadius * 0.6;
    maxRadius = baseRadius * 1.35;
    if (slider) slider.style.setProperty('--radius', `${radius}px`);
});
