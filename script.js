/* ============================================
   DOCE ENCANTO - SCRIPT PRINCIPAL
============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initSmoothScroll();
  initRevealAnimations();
  initMenuTabs();
  initTestimonials();
  initContactForm();
  initBackToTop();
  initPhoneMask();
});

/* ---------- HEADER COM SCROLL ---------- */
function initHeader() {
  const header = document.getElementById('header');
  const onScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- MENU MOBILE ---------- */
function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav');
  const links = document.querySelectorAll('.nav-link');

  const closeMenu = () => {
    toggle.classList.remove('active');
    nav.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('active');
    toggle.classList.toggle('active');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  links.forEach(link => link.addEventListener('click', closeMenu));
}

/* ---------- SCROLL SUAVE ---------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId.length < 2) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ---------- ANIMAÇÕES AO ROLAR ---------- */
function initRevealAnimations() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('active'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  elements.forEach(el => observer.observe(el));
}

/* ---------- TABS DO CARDÁPIO ---------- */
function initMenuTabs() {
  const buttons = document.querySelectorAll('.tab-btn');
  const panes = document.querySelectorAll('.tab-pane');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;

      buttons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      panes.forEach(pane => {
        pane.classList.toggle('active', pane.id === target);
      });

      // Re-observa os novos itens revelados
      const newItems = document.querySelectorAll(`#${target} .reveal:not(.active)`);
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });
      newItems.forEach(el => observer.observe(el));
    });
  });
}

/* ---------- CARROSSEL DE DEPOIMENTOS ---------- */
function initTestimonials() {
  const track = document.getElementById('testimonials-track');
  const testimonials = track.querySelectorAll('.testimonial');
  const prevBtn = document.getElementById('test-prev');
  const nextBtn = document.getElementById('test-next');
  const dotsContainer = document.getElementById('test-dots');

  if (testimonials.length === 0) return;

  let current = 0;
  let autoInterval;

  // Cria dots
  testimonials.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'test-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll('.test-dot');

  const goTo = (index) => {
    testimonials[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + testimonials.length) % testimonials.length;
    testimonials[current].classList.add('active');
    dots[current].classList.add('active');
    resetAuto();
  };

  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  const startAuto = () => {
    autoInterval = setInterval(next, 6000);
  };

  const resetAuto = () => {
    clearInterval(autoInterval);
    startAuto();
  };

  startAuto();

  // Pausa ao passar o mouse
  track.addEventListener('mouseenter', () => clearInterval(autoInterval));
  track.addEventListener('mouseleave', startAuto);
}

/* ---------- VALIDAÇÃO DO FORMULÁRIO ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');

  const validators = {
    name: (v) => {
      if (!v.trim()) return 'Por favor, informe seu nome.';
      if (v.trim().length < 3) return 'Nome deve ter pelo menos 3 caracteres.';
      if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(v)) return 'Nome contém caracteres inválidos.';
      return '';
    },
    email: (v) => {
      if (!v.trim()) return 'Por favor, informe seu e-mail.';
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!regex.test(v)) return 'E-mail inválido.';
      return '';
    },
    phone: (v) => {
      if (!v.trim()) return 'Por favor, informe seu telefone.';
      const digits = v.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 11) return 'Telefone inválido.';
      return '';
    },
    message: (v) => {
      if (!v.trim()) return 'Por favor, escreva sua mensagem.';
      if (v.trim().length < 10) return 'Mensagem deve ter pelo menos 10 caracteres.';
      return '';
    }
  };

  const showError = (field, msg) => {
    const group = document.getElementById(field).closest('.form-group');
    const errorEl = document.getElementById(`error-${field}`);
    group.classList.remove('success');
    group.classList.add('error');
    errorEl.textContent = msg;
  };

  const showSuccess = (field) => {
    const group = document.getElementById(field).closest('.form-group');
    const errorEl = document.getElementById(`error-${field}`);
    group.classList.remove('error');
    group.classList.add('success');
    errorEl.textContent = '';
  };

  // Validação em tempo real
  Object.keys(validators).forEach(field => {
    const input = document.getElementById(field);
    input.addEventListener('blur', () => {
      const error = validators[field](input.value);
      if (error) showError(field, error);
      else showSuccess(field);
    });
    input.addEventListener('input', () => {
      const group = input.closest('.form-group');
      if (group.classList.contains('error')) {
        const error = validators[field](input.value);
        if (!error) showSuccess(field);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    Object.keys(validators).forEach(field => {
      const input = document.getElementById(field);
      const error = validators[field](input.value);
      if (error) {
        showError(field, error);
        isValid = false;
      } else {
        showSuccess(field);
      }
    });

    if (!isValid) {
      status.className = 'form-status error';
      status.textContent = '❌ Por favor, corrija os campos destacados.';
      const firstError = form.querySelector('.form-group.error input, .form-group.error textarea');
      if (firstError) firstError.focus();
      return;
    }

    // Simula envio
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Enviando...';
    btn.disabled = true;

    setTimeout(() => {
      status.className = 'form-status success';
      status.textContent = '✅ Mensagem enviada com sucesso! Entraremos em contato em breve.';
      form.reset();
      form.querySelectorAll('.form-group').forEach(g => {
        g.classList.remove('success', 'error');
      });
      btn.innerHTML = originalText;
      btn.disabled = false;

      setTimeout(() => {
        status.className = 'form-status';
        status.textContent = '';
      }, 6000);
    }, 1500);
  });
}

/* ---------- MÁSCARA DE TELEFONE ---------- */
function initPhoneMask() {
  const phone = document.getElementById('phone');
  phone.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '');
    if (v.length > 11) v = v.slice(0, 11);
    if (v.length > 10) {
      v = v.replace(/(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
    } else if (v.length > 6) {
      v = v.replace(/(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
    } else if (v.length > 2) {
      v = v.replace(/(\d{2})(\d{0,5})/, '($1) $2');
    } else if (v.length > 0) {
      v = v.replace(/(\d{0,2})/, '($1');
    }
    e.target.value = v;
  });
}

/* ---------- BOTÃO VOLTAR AO TOPO ---------- */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  const onScroll = () => {
    if (window.scrollY > 400) {
      btn.classList.add('show');
    } else {
      btn.classList.remove('show');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}