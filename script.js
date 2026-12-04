const sections = document.querySelectorAll('.section');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.15
});

sections.forEach(section => {
    section.classList.add('hidden');
    observer.observe(section);
});

const eyebrow = document.querySelector('.eyebrow');

setInterval(() => {
    eyebrow.style.opacity =
        eyebrow.style.opacity === '0.4' ? '1' : '0.4';
}, 900);
