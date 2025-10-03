document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.querySelector('.nav__menu-toggle');
  const mobileMenu = document.querySelector('.nav__mobile');
  const closeButton = document.querySelector('.nav__close');

  function toggleMenu() {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', !isExpanded);
    mobileMenu.classList.toggle('is-active');
    
    document.body.style.overflow = isExpanded ? '' : 'hidden';
  }

  menuToggle?.addEventListener('click', toggleMenu);
  closeButton?.addEventListener('click', toggleMenu);
});