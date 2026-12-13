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

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all project cards and timeline items
document.querySelectorAll('.project-card, .timeline-item, .education-card, .award-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
});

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

function initWorkflow() {
    initWorkflowTabs();
    initTicketPipeline();
    initSelectable(document.getElementById('guard-demo'));
    initSelectable(document.getElementById('review-demo'));
    initSelectable(document.getElementById('trace-demo'));
}

function initWorkflowTabs() {
    const tablist = document.getElementById('workflow-tabs');
    if (!tablist) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

    function select(index, shouldFocus) {
        tabs.forEach((tab, i) => {
            const selected = i === index;
            tab.setAttribute('aria-selected', selected ? 'true' : 'false');
            tab.tabIndex = selected ? 0 : -1;
            const panel = document.getElementById(tab.getAttribute('aria-controls'));
            if (panel) panel.hidden = !selected;
        });
        if (shouldFocus) tabs[index].focus();
    }

    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(i, false));
        tab.addEventListener('keydown', (event) => {
            const key = event.key;
            let next = null;
            if (key === 'ArrowRight' || key === 'ArrowDown') next = (i + 1) % tabs.length;
            if (key === 'ArrowLeft' || key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
            if (key === 'Home') next = 0;
            if (key === 'End') next = tabs.length - 1;
            if (next === null) return;
            event.preventDefault();
            select(next, true);
        });
    });

    const current = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    select(current === -1 ? 0 : current, false);
}

function initSelectable(root) {
    if (!root) return;
    const placeholder = root.querySelector('.panel-placeholder');
    const live = root.querySelector('[data-live]');

    function sync(announce) {
        const checked = root.querySelector('input[type="radio"]:checked');
        root.querySelectorAll('[data-for]').forEach((detail) => {
            const on = !!checked && detail.getAttribute('data-for') === checked.value;
            detail.classList.toggle('is-shown', on);
        });
        if (placeholder) placeholder.hidden = !!checked;
        if (announce && live) {
            if (!checked) {
                live.textContent = '';
                return;
            }
            const detail = root.querySelector('[data-for="' + CSS.escape(checked.value) + '"].is-shown');
            live.textContent = detail ? (detail.getAttribute('data-announce') || '') : '';
        }
    }

    root.addEventListener('change', () => sync(true));
    sync(false);
}

function initTicketPipeline() {
    const startBtn = document.getElementById('ticket-start');
    const approveBtn = document.getElementById('ticket-approve');
    const resumeBtn = document.getElementById('ticket-resume');
    const resetBtn = document.getElementById('ticket-reset');
    const log = document.getElementById('ticket-log');
    const progress = document.getElementById('progress-doc');
    if (!startBtn || !approveBtn || !resumeBtn || !resetBtn || !log || !progress) return;

    const idleMessage = 'Run /ticket to open an isolated worktree and write PROGRESS.md. Coding stays locked until a person approves.';
    const state = { phase: 'idle', resumes: 0, message: idleMessage };

    function setStep(id, stateName, label) {
        const el = document.querySelector('#' + id + ' .step-state');
        if (!el) return;
        el.dataset.state = stateName;
        el.textContent = label;
    }

    function progressText() {
        if (state.phase === 'idle') {
            return [
                '# PROGRESS.md',
                'status: empty',
                'jira: (none)',
                'git: (none)',
                'worktree: (none)',
                'approval: (none)',
                'resume: a new session reads this file, not the chat'
            ].join('\n');
        }
        const approval = state.phase === 'approved'
            ? 'approved by a person — coding unlocked'
            : 'pending — coding blocked';
        const lines = [
            '# PROGRESS.md',
            'status: synced with git and Jira',
            'jira: EXAMPLE-1042 (illustrative)',
            'branch: ticket/example-1042',
            'worktree: ../worktrees/example-1042',
            'git: local branch only, not pushed',
            'approval: ' + approval,
            'resume: read this file after a cold start'
        ];
        if (state.resumes > 0) {
            lines.push('cold-resumes: ' + state.resumes);
        }
        return lines.join('\n');
    }

    function render() {
        progress.textContent = progressText();
        log.textContent = state.message;
        log.dataset.tone = state.phase === 'approved' ? 'open' : (state.phase === 'ready' ? 'locked' : 'idle');
        startBtn.disabled = state.phase !== 'idle';
        approveBtn.disabled = state.phase !== 'ready';
        resumeBtn.disabled = state.phase === 'idle';

        if (state.phase === 'idle') {
            setStep('step-worktree', 'wait', 'Waiting');
            setStep('step-progress', 'wait', 'Waiting');
            setStep('step-approval', 'wait', 'Waiting');
            setStep('step-coding', 'locked', 'Locked');
            return;
        }

        setStep('step-worktree', 'done', 'Isolated');
        setStep('step-progress', 'done', 'Synced');
        if (state.phase === 'approved') {
            setStep('step-approval', 'done', 'Approved');
            setStep('step-coding', 'done', 'Unlocked');
        } else {
            setStep('step-approval', 'locked', 'Needs a person');
            setStep('step-coding', 'locked', 'Locked');
        }
    }

    startBtn.addEventListener('click', () => {
        if (state.phase !== 'idle') return;
        state.phase = 'ready';
        state.resumes = 0;
        state.message = 'Worktree is isolated from the main checkout. PROGRESS.md is synced with git and Jira. Coding is locked until a person approves.';
        render();
    });

    approveBtn.addEventListener('click', () => {
        if (state.phase !== 'ready') return;
        state.phase = 'approved';
        state.message = 'Human approval is recorded in PROGRESS.md. Coding is unlocked on the ticket branch only. The branch is still not pushed.';
        render();
    });

    resumeBtn.addEventListener('click', () => {
        if (state.phase === 'idle') return;
        state.resumes += 1;
        const where = state.phase === 'approved'
            ? 'approval is on file, so coding stays unlocked on the ticket branch.'
            : 'approval is still pending, so coding stays locked.';
        state.message = 'Cold-resume ' + state.resumes + '. The new session has an empty transcript. It read PROGRESS.md: ' + where;
        render();
    });

    resetBtn.addEventListener('click', () => {
        state.phase = 'idle';
        state.resumes = 0;
        state.message = idleMessage;
        render();
    });

    render();
}

initWorkflow();

// Console message for recruiters
console.log('%c👋 Hi there, Recruiter!', 'font-size: 20px; font-weight: bold; color: #2563eb;');
console.log('%cThanks for checking out the console. I hope you enjoy the site!', 'font-size: 14px; color: #64748b;');
console.log('%cFeel free to reach out if you have any questions.', 'font-size: 14px; color: #64748b;');