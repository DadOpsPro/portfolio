// Mobile menu toggle
const hamburger = document.getElementById('hamburger');
const navMenu = document.querySelector('.nav-menu');

function setMenuOpen(open) {
    navMenu.classList.toggle('active', open);
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

hamburger.addEventListener('click', () => {
    setMenuOpen(!navMenu.classList.contains('active'));
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        setMenuOpen(false);
    });
});

// Navbar scroll effect
const navbar = document.getElementById('navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
});

// Subtle scroll reveal. Skipped when the reader prefers reduced motion.
const revealReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!revealReduce) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.project-card, .timeline-item, .education-card, .award-card, .highlight-card').forEach(el => {
        el.classList.add('reveal');
        el.addEventListener('focusin', () => el.classList.add('is-visible'));
        revealObserver.observe(el);
    });
}

// Smooth scroll for anchor links (fallback for older browsers)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const navHeight = navbar.offsetHeight;
            const targetPosition = target.offsetTop - navHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Add active state to navigation based on scroll position
const sections = document.querySelectorAll('section[id]');

function highlightNavigation() {
    const scrollPosition = window.pageYOffset;

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-menu a').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', highlightNavigation);

// Typing effect for hero subtitle (optional enhancement)
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.textContent = '';
    
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    
    type();
}

// Uncomment to enable typing effect
// window.addEventListener('load', () => {
//     const subtitle = document.querySelector('.hero-subtitle');
//     const text = subtitle.textContent;
//     typeWriter(subtitle, text, 50);
// });

// Dynamic year in footer
const currentYear = new Date().getFullYear();
document.querySelector('.footer p').innerHTML = 
    `&copy; ${currentYear} Chris Clark. Built with passion for clean code and elegant solutions.`;

// Add loading animation
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});

const themeSelect = document.getElementById('theme-select');
const themes = ['harbor', 'slate', 'amber', 'indigo'];
try {
    const storedTheme = localStorage.getItem('portfolio-theme');
    if (themes.includes(storedTheme)) {
        document.documentElement.dataset.theme = storedTheme;
        if (themeSelect) themeSelect.value = storedTheme;
    }
} catch (err) {
    // Storage can be unavailable. The default palette still applies.
}
if (!document.documentElement.dataset.theme) {
    document.documentElement.dataset.theme = 'harbor';
}
if (themeSelect) {
    themeSelect.addEventListener('change', () => {
        document.documentElement.dataset.theme = themeSelect.value;
        try {
            localStorage.setItem('portfolio-theme', themeSelect.value);
        } catch (err) {
            // The choice still applies for this visit.
        }
    });
}

const skillStatus = document.getElementById('skill-status');
const filterTargets = document.querySelectorAll('.filter-target');
let activeSkill = '';

function skillName(button) {
    return (button.getAttribute('data-skill') || button.textContent).trim();
}

function applySkillFilter(skill, label) {
    activeSkill = skill;
    const filtering = skill.length > 0;
    document.body.classList.toggle('is-filtering', filtering);
    let count = 0;
    filterTargets.forEach(target => {
        const hit = filtering && target.innerText.toLowerCase().includes(skill.toLowerCase());
        target.classList.toggle('is-match', hit);
        target.classList.toggle('is-dim', filtering && !hit);
        if (hit) {
            count += 1;
            const details = target.querySelector('details');
            if (details) details.open = true;
        }
    });
    document.querySelectorAll('.skill-tag, .tech-tag').forEach(button => {
        button.setAttribute('aria-pressed', filtering && skillName(button).toLowerCase() === skill.toLowerCase() ? 'true' : 'false');
    });
    if (!skillStatus) return;
    if (!filtering) {
        skillStatus.textContent = 'Select a skill to highlight the roles and projects that name it.';
        return;
    }
    const named = label && label.toLowerCase() !== skill.toLowerCase()
        ? label + ' highlights items that name ' + skill
        : skill + ' is named';
    skillStatus.textContent = count
        ? named + ' in ' + count + (count === 1 ? ' item' : ' items') + ' on this page.'
        : 'Nothing on this page names ' + skill + '.';
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'skill-clear';
    clear.textContent = 'Clear';
    clear.addEventListener('click', () => applySkillFilter('', ''));
    skillStatus.appendChild(document.createTextNode(' '));
    skillStatus.appendChild(clear);
}

document.querySelectorAll('.skill-tag, .tech-tag').forEach(button => {
    button.addEventListener('click', () => {
        const name = skillName(button);
        const label = button.textContent.trim();
        applySkillFilter(activeSkill.toLowerCase() === name.toLowerCase() ? '' : name, label);
    });
});

// One workflow step open at a time. Close the others before the clicked step toggles.
document.querySelectorAll('.practice summary').forEach((summary) => {
    summary.addEventListener('click', () => {
        const item = summary.parentElement;
        document.querySelectorAll('.practice').forEach((other) => {
            if (other !== item) other.removeAttribute('open');
        });
    });
});

// Console message for recruiters
console.log('%c👋 Hi there, Recruiter!', 'font-size: 20px; font-weight: bold; color: #2563eb;');
console.log('%cThanks for checking out the console. I hope you enjoy the site!', 'font-size: 14px; color: #64748b;');
console.log('%cFeel free to reach out if you have any questions.', 'font-size: 14px; color: #64748b;');