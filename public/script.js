// Keep the "years since" counter accurate even when the page was built earlier.
const yearsElement = document.getElementById('years-since');
if (yearsElement) {
    yearsElement.textContent = new Date().getFullYear() - 2008;
}

// Remember the language the visitor picked; send first-time visitors
// whose browser prefers French or Portuguese to their page.
const STORAGE_KEY = 'btcpaper-lang';
const pageLang = document.documentElement.lang;

document.querySelectorAll('.lang-btn').forEach(link => {
    link.addEventListener('click', () => {
        try { localStorage.setItem(STORAGE_KEY, link.dataset.lang); } catch (e) { /* storage unavailable */ }
    });
});

(function redirectToPreferredLanguage() {
    if (pageLang !== 'en' || location.pathname !== '/') return;
    let stored = null;
    try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) { return; }
    if (stored) return;
    const browserLang = (navigator.language || '').toLowerCase().slice(0, 2);
    if (browserLang === 'fr' || browserLang === 'pt') {
        try { localStorage.setItem(STORAGE_KEY, browserLang); } catch (e) { /* storage unavailable */ }
        location.replace('/' + browserLang + '/' + location.hash);
    }
})();

// Smooth scroll for in-page navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// Navbar shadow on scroll
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    navbar.style.boxShadow = window.scrollY > 50 ? '0 2px 8px rgba(0, 0, 0, 0.1)' : 'none';
}, { passive: true });

// Animate cards on scroll
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.concept-card, .stat-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});
