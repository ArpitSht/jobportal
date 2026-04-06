/* ============================================================
   ELEVATE WORKFORCE SOLUTIONS — Main JavaScript
   ============================================================ */

'use strict';

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function debounce(fn, delay = 300) {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}

/* ── Toast ─────────────────────────────────────────────── */
function showToast(message, type = 'success', duration = 3000) {
    let container = $('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const icons = { success: '✓', error: '✕', warning: '⚠' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type] || '✓'}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(20px)';
        toast.style.transition = '0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/* ── Navbar ────────────────────────────────────────────── */
function initNavbar() {
    const hamburger = $('.hamburger');
    const mobileMenu = $('.mobile-menu');
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            mobileMenu.classList.toggle('open');
        });
        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
                hamburger.classList.remove('open');
                mobileMenu.classList.remove('open');
            }
        });
    }
    const path = window.location.pathname.replace(/\/$/, '') || '/';
    $$('.nav-link').forEach(link => {
        try {
            const u = new URL(link.getAttribute('href'), window.location.origin);
            const linkPath = u.pathname.replace(/\/$/, '') || '/';
            if (linkPath === path) link.classList.add('active');
        } catch (e) { /* ignore */ }
    });
}

/* ── Counters ──────────────────────────────────────────── */
function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current).toLocaleString() + suffix;
        if (current >= target) clearInterval(timer);
    }, 16);
}

function initCounters() {
    const counters = $$('[data-counter]');
    if (!counters.length) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.animated) {
                entry.target.dataset.animated = 'true';
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.5 });
    counters.forEach(el => observer.observe(el));
}

/* ── Password Toggle ───────────────────────────────────── */
function initPasswordToggles() {
    $$('[data-toggle-password]').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.togglePassword);
            if (!input) return;
            if (input.type === 'password') { input.type = 'text'; btn.innerHTML = '🙈'; }
            else { input.type = 'password'; btn.innerHTML = '👁'; }
        });
    });
}

/* ── Form Validation ───────────────────────────────────── */
function validateField(field) {
    const value = field.value.trim();
    const errorEl = field.closest('.form-group') && field.closest('.form-group').querySelector('.form-error');
    field.classList.remove('error');
    if (errorEl) { errorEl.textContent = ''; errorEl.style.display = 'none'; }

    if (field.required && !value) {
        field.classList.add('error');
        if (errorEl) { errorEl.textContent = 'This field is required.'; errorEl.style.display = 'block'; }
        return false;
    }
    if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        field.classList.add('error');
        if (errorEl) { errorEl.textContent = 'Enter a valid email address.'; errorEl.style.display = 'block'; }
        return false;
    }
    if (field.minLength > 0 && value.length < field.minLength) {
        field.classList.add('error');
        if (errorEl) { errorEl.textContent = `Minimum ${field.minLength} characters required.`; errorEl.style.display = 'block'; }
        return false;
    }
    return true;
}

function initFormValidation() {
    $$('form[data-validate]').forEach(form => {
        const fields = $$('[required]', form);
        fields.forEach(field => {
            field.addEventListener('blur', () => validateField(field));
            field.addEventListener('input', debounce(() => { if (field.classList.contains('error')) validateField(field); }));
        });
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            let valid = true;
            fields.forEach(f => { if (!validateField(f)) valid = false; });
            const pass = form.querySelector('#password');
            const confirm = form.querySelector('#confirm_password');
            if (pass && confirm && pass.value !== confirm.value) {
                confirm.classList.add('error');
                const errEl = confirm.closest('.form-group') && confirm.closest('.form-group').querySelector('.form-error');
                if (errEl) { errEl.textContent = 'Passwords do not match.'; errEl.style.display = 'block'; }
                valid = false;
            }
            if (valid) {
                const btn = form.querySelector('[type="submit"]');
                const orig = btn && btn.innerHTML;
                if (btn) { btn.innerHTML = 'Processing…'; btn.disabled = true; }
                setTimeout(() => {
                    showToast(form.dataset.successMsg || 'Submitted successfully!', 'success');
                    if (btn) { btn.innerHTML = orig; btn.disabled = false; }
                }, 1200);
            }
        });
    });
}

/* ── Modals ────────────────────────────────────────────── */
function openModal(id) {
    const m = document.getElementById(id);
    if (m) { m.classList.add('open'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
    const m = document.getElementById(id);
    if (m) { m.classList.remove('open'); document.body.style.overflow = ''; }
}
function initModals() {
    $$('[data-modal-open]').forEach(btn => btn.addEventListener('click', () => openModal(btn.dataset.modalOpen)));
    $$('[data-modal-close]').forEach(btn => btn.addEventListener('click', () => closeModal(btn.dataset.modalClose)));
    $$('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) { overlay.classList.remove('open'); document.body.style.overflow = ''; }
        });
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') $$('.modal-overlay.open').forEach(o => { o.classList.remove('open'); document.body.style.overflow = ''; });
    });
}

/* ── Auth Tabs ─────────────────────────────────────────── */
function initAuthTabs() {
    const tabs = $$('.auth-tab');
    if (!tabs.length) return;
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const target = tab.dataset.tab;
            $$('[data-tab-content]').forEach(panel => {
                panel.style.display = panel.dataset.tabContent === target ? 'block' : 'none';
            });
        });
    });
}

/* ── Job Filters ───────────────────────────────────────── */
function initJobFilters() {
    const searchInput = $('#job-search');
    const filterSelects = $$('[data-filter]');
    const jobCards = $$('[data-job-card]');
    const resultsCount = $('#results-count');
    if (!jobCards.length) return;

    function filterJobs() {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const filters = {};
        filterSelects.forEach(s => { filters[s.dataset.filter] = s.value; });
        let visible = 0;
        jobCards.forEach(card => {
            const text = card.textContent.toLowerCase();
            const matchQ = !query || text.includes(query);
            const matchC = !filters.category || filters.category === 'all' || card.dataset.category === filters.category;
            const matchL = !filters.location || filters.location === 'all' || card.dataset.location === filters.location;
            const matchT = !filters.type || filters.type === 'all' || card.dataset.type === filters.type;
            const show = matchQ && matchC && matchL && matchT;
            card.style.display = show ? '' : 'none';
            if (show) visible++;
        });
        if (resultsCount) resultsCount.innerHTML = `Showing <strong>${visible}</strong> of <strong>${jobCards.length}</strong> jobs`;
    }

    if (searchInput) searchInput.addEventListener('input', debounce(filterJobs));
    filterSelects.forEach(s => s.addEventListener('change', filterJobs));
    const resetBtn = $('#reset-filters');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (searchInput) searchInput.value = '';
            filterSelects.forEach(s => s.selectedIndex = 0);
            filterJobs();
        });
    }
}

/* ── Application Actions ────────────────────────────────── */
function initApplicationActions() {
    $$('[data-action]').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            const row = btn.closest('tr');
            const statusCell = row && row.querySelector('.status-cell');
            if (action === 'accept' && statusCell) {
                statusCell.innerHTML = '<span class="badge badge-success">Accepted</span>';
                showToast('Application accepted.', 'success');
            } else if (action === 'reject' && statusCell) {
                statusCell.innerHTML = '<span class="badge badge-danger">Rejected</span>';
                showToast('Application rejected.', 'error');
            } else if (action === 'view') {
                showToast('Opening applicant profile…', 'success');
            }
        });
    });
}

/* ── Delete Confirm ────────────────────────────────────── */
function initDeleteConfirm() {
    $$('[data-delete-job]').forEach(btn => {
        btn.addEventListener('click', () => {
            const confirmBtn = $('#confirm-delete-btn');
            if (confirmBtn) confirmBtn.dataset.jobToDelete = btn.dataset.deleteJob;
            openModal('delete-modal');
        });
    });
    const confirmBtn = $('#confirm-delete-btn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            const row = document.querySelector(`[data-job-row="${confirmBtn.dataset.jobToDelete}"]`);
            if (row) row.remove();
            closeModal('delete-modal');
            showToast('Job listing deleted.', 'success');
        });
    }
}

/* ── Scroll Animations ─────────────────────────────────── */
function initScrollAnimations() {
    const els = $$('[data-animate]');
    if (!els.length) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => { entry.target.style.opacity = '1'; entry.target.classList.add('animate-fade-up'); }, i * 80);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    els.forEach(el => { el.style.opacity = '0'; observer.observe(el); });
}

/* ── Sidebar Nav ───────────────────────────────────────── */
function initSidebarNav() {
    const links = $$('.sidebar-link[data-section]');
    const sections = $$('[data-dashboard-section]');
    if (!links.length || !sections.length) return;
    function showSection(id) {
        sections.forEach(s => s.style.display = s.dataset.dashboardSection === id ? 'block' : 'none');
        links.forEach(l => l.classList.toggle('active', l.dataset.section === id));
    }
    links.forEach(l => l.addEventListener('click', () => showSection(l.dataset.section)));
    if (links[0]) showSection(links[0].dataset.section);
}

/* ── Navbar Shadow ─────────────────────────────────────── */
function initNavbarScroll() {
    const navbar = $('.navbar');
    if (!navbar) return;
    window.addEventListener('scroll', () => {
        navbar.style.boxShadow = window.scrollY > 10 ? '0 4px 20px rgba(22,43,77,0.14)' : '0 2px 8px rgba(22,43,77,0.07)';
    }, { passive: true });
}

/* ── Badge Colors ──────────────────────────────────────── */
function applyJobTypeBadges() {
    $$('.job-type-tag').forEach(el => {
        const map = { 'full-time': 'badge-success', 'part-time': 'badge-info', 'contract': 'badge-accent', 'remote': 'badge-primary', 'internship': 'badge-gold' };
        el.className = `badge ${map[el.textContent.trim().toLowerCase()] || 'badge-primary'}`;
    });
}

/* ── Logout ────────────────────────────────────────────── */
function initLogout() {
    $$('[data-logout]').forEach(btn => {
        btn.addEventListener('click', () => {
            showToast('You have been logged out.', 'success');
            setTimeout(() => { window.location.href = '/'; }, 1200);
        });
    });
}

/* ── Dark Mode Toggle ──────────────────────────────────── */
function initThemeToggle() {
    const toggleBtn = $('#theme-toggle');
    const themeIcon = $('#theme-icon');
    const toggleBtnMobile = $('#theme-toggle-mobile');
    const themeIconMobile = $('#theme-icon-mobile');

    // Check for saved theme preference or default to light mode
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.classList.toggle('dark', currentTheme === 'dark');
    updateThemeIcon(currentTheme);

    function toggleTheme() {
        const isDark = document.documentElement.classList.contains('dark');
        const newTheme = isDark ? 'light' : 'dark';
        document.documentElement.classList.toggle('dark', !isDark);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    }

    if (toggleBtn && themeIcon) {
        toggleBtn.addEventListener('click', toggleTheme);
    }
    if (toggleBtnMobile && themeIconMobile) {
        toggleBtnMobile.addEventListener('click', toggleTheme);
    }

    function updateThemeIcon(theme) {
        const icon = theme === 'dark' ? '☀️' : '🌙';
        if (themeIcon) themeIcon.textContent = icon;
        if (themeIconMobile) themeIconMobile.textContent = icon;
    }
}

/* ── Init ──────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initNavbarScroll();
    initCounters();
    initPasswordToggles();
    initFormValidation();
    initModals();
    initAuthTabs();
    initJobFilters();
    initApplicationActions();
    initDeleteConfirm();
    initScrollAnimations();
    initSidebarNav();
    applyJobTypeBadges();
    initLogout();
    initThemeToggle();
});


/* ═══════════════════════════════════════════════════════════
   MODAL SYSTEM
   ═══════════════════════════════════════════════════════════ */

function openModal(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
}

function initModals() {
    // Open triggers
    document.querySelectorAll('[data-modal-open]').forEach(btn => {
        btn.addEventListener('click', () => openModal(btn.dataset.modalOpen));
    });
    // Close triggers (button[data-modal-close])
    document.querySelectorAll('[data-modal-close]').forEach(btn => {
        btn.addEventListener('click', () => closeModal(btn.dataset.modalClose));
    });
    // Click overlay to close
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal(overlay.id);
        });
    });
    // Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay.open').forEach(o => closeModal(o.id));
        }
    });
}

/* ═══════════════════════════════════════════════════════════
   TOAST NOTIFICATIONS
   ═══════════════════════════════════════════════════════════ */

function showToast(message, type = 'info', duration = 3500) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(16px)';
        toast.style.transition = 'all 0.3s';
        setTimeout(() => toast.remove(), 320);
    }, duration);
}

/* ═══════════════════════════════════════════════════════════
   PASSWORD VISIBILITY TOGGLE
   ═══════════════════════════════════════════════════════════ */

function initPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.togglePassword;
            const input = document.getElementById(targetId);
            if (!input) return;
            const isText = input.type === 'text';
            input.type = isText ? 'password' : 'text';
            const open   = btn.querySelector('.eye-open');
            const closed = btn.querySelector('.eye-closed');
            if (open)   open.style.display   = isText ? 'inline' : 'none';
            if (closed) closed.style.display = isText ? 'none'   : 'inline';
        });
    });
}

/* ═══════════════════════════════════════════════════════════
   SIDEBAR NAV (Dashboard)
   ═══════════════════════════════════════════════════════════ */

function initSidebarNav() {
    document.querySelectorAll('.sidebar-link[data-section]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.dataset.section;

            // Update active sidebar link
            document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Show target section, hide others
            document.querySelectorAll('.dashboard-section').forEach(section => {
                section.style.display = 'none';
            });
            const targetSection = document.querySelector(`[data-dashboard-section="${target}"]`);
            if (targetSection) targetSection.style.display = 'block';
        });
    });

    // Also wire up any [data-section] buttons inside main content
    document.querySelectorAll('[data-section]:not(.sidebar-link)').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.section;
            const sidebarLink = document.querySelector(`.sidebar-link[data-section="${target}"]`);
            if (sidebarLink) sidebarLink.click();
        });
    });
}

/* ═══════════════════════════════════════════════════════════
   LOGOUT
   ═══════════════════════════════════════════════════════════ */

function initLogout() {
    document.querySelectorAll('[data-logout]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('You have been logged out.', 'info', 2000);
            setTimeout(() => { window.location.href = '/'; }, 1200);
        });
    });
}

/* ═══════════════════════════════════════════════════════════
   INIT ALL
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    // Core
    initNavbar && initNavbar();
    initNavbarScroll && initNavbarScroll();
    initScrollAnimations && initScrollAnimations();
    initCounters && initCounters();

    // Auth & forms
    initPasswordToggles();

    // Dashboard & navigation
    initSidebarNav();
    initModals();
    initLogout();
});