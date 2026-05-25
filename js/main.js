// Parallax Effect
document.addEventListener('DOMContentLoaded', function() {
    const parallaxLayers = document.querySelectorAll('.parallax-layer');
    
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        
        parallaxLayers.forEach((layer, index) => {
            const speed = (index + 1) * 0.05;
            layer.style.transform = `translateY(${scrolled * speed}px) translateZ(-${(index + 1) * 50}px) scale(${1 + (index + 1) * 0.05})`;
        });
    });
    
    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Header background on scroll
    const header = document.querySelector('.header');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.style.background = 'rgba(26, 26, 46, 0.98)';
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.3)';
        } else {
            header.style.background = 'rgba(26, 26, 46, 0.95)';
            header.style.boxShadow = 'none';
        }
    });
    
    // Form handling
    const orderForm = document.getElementById('orderForm');
    const formStatus = document.getElementById('formStatus');
    
    if (orderForm) {
        orderForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Show loading state
            formStatus.className = 'form-status loading';
            formStatus.textContent = 'Отправка заявки...';
            
            // Get form data
            const formData = new FormData(orderForm);
            const data = Object.fromEntries(formData.entries());
            
            try {
                // Send to Netlify function
                const response = await fetch('/.netlify/functions/submit-order', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });
                
                const result = await response.json();
                
                if (response.ok && result.success) {
                    formStatus.className = 'form-status success';
                    formStatus.textContent = 'Заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.';
                    orderForm.reset();
                    
                    // Hide success message after 5 seconds
                    setTimeout(() => {
                        formStatus.className = 'form-status';
                        formStatus.textContent = '';
                    }, 5000);
                } else {
                    throw new Error(result.message || 'Ошибка при отправке');
                }
            } catch (error) {
                console.error('Error submitting form:', error);
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Произошла ошибка при отправке. Пожалуйста, попробуйте позже или свяжитесь с нами напрямую.';
                
                // Hide error message after 5 seconds
                setTimeout(() => {
                    formStatus.className = 'form-status';
                    formStatus.textContent = '';
                }, 5000);
            }
        });
    }
    
    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, observerOptions);
    
    // Observe all cards and sections
    document.querySelectorAll('.benefit-card, .process-step, .audience-item').forEach(el => {
        observer.observe(el);
    });
    
    // Dynamic contact value placeholder based on selected method
    const contactMethodSelect = document.getElementById('contact-method');
    const contactValueInput = document.getElementById('contact-value');
    
    if (contactMethodSelect && contactValueInput) {
        contactMethodSelect.addEventListener('change', function() {
            const method = this.value;
            switch(method) {
                case 'telegram':
                    contactValueInput.placeholder = '@username (например, @smolyaninovchef)';
                    break;
                case 'vk':
                    contactValueInput.placeholder = 'ID или ссылка на профиль VK';
                    break;
                case 'email':
                    contactValueInput.placeholder = 'example@email.com';
                    break;
            }
        });
    }
});
