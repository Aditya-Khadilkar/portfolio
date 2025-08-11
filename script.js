// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing...');
    // Initialize all interactive elements
    initializeCards();
    initializeKeyboardNavigation();
    initializePresentationMode();
    initializeAnimations();
    initializeModal();
});

// Card Content Loading
async function loadCardContent(cardId) {
    try {
        console.log(`Loading content for card: ${cardId}`);
        const response = await fetch(`data/cards/${cardId}.json`);
        if (!response.ok) {
            throw new Error(`Failed to load card content for ${cardId}`);
        }
        const data = await response.json();
        console.log(`Loaded content for ${cardId}:`, data);
        return data;
    } catch (error) {
        console.error('Error loading card content:', error);
        return null;
    }
}

// Modal Functionality
function initializeModal() {
    console.log('Initializing modal...');
    const modal = document.getElementById('cardModal');
    const closeBtn = modal.querySelector('.close-modal');
    const modalBody = modal.querySelector('.modal-body');

    if (!modal || !closeBtn || !modalBody) {
        console.error('Modal elements not found!');
        return;
    }

    // Close modal when clicking the close button
    closeBtn.addEventListener('click', () => {
        console.log('Closing modal via close button');
        modal.classList.remove('active');
    });

    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            console.log('Closing modal via outside click');
            modal.classList.remove('active');
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            console.log('Closing modal via Escape key');
            modal.classList.remove('active');
        }
    });
}

// Card Interactions
async function initializeCards() {
    console.log('Initializing cards...');
    const cards = document.querySelectorAll('.card');
    const modal = document.getElementById('cardModal');
    const modalBody = modal.querySelector('.modal-body');
    
    if (!modal || !modalBody) {
        console.error('Modal elements not found!');
        return;
    }

    console.log(`Found ${cards.length} cards`);
    
    for (const card of cards) {
        const cardId = card.dataset.card;
        console.log(`Processing card: ${cardId}`);
        
        const cardContent = await loadCardContent(cardId);
        
        if (cardContent) {
            console.log(`Updating card content for ${cardId}`);
            // Update card content
            updateCardContent(card, cardContent);
            
            // Click handler for cards
            card.addEventListener('click', () => {
                console.log(`Card clicked: ${cardId}`);
                showCardModal(cardContent, modal, modalBody);
            });

            // Hover effect for card details preview
            card.addEventListener('mouseenter', () => {
                if (!card.classList.contains('active')) {
                    card.style.transform = 'translateY(-5px)';
                }
            });

            card.addEventListener('mouseleave', () => {
                if (!card.classList.contains('active')) {
                    card.style.transform = 'translateY(0)';
                }
            });
        } else {
            console.error(`Failed to load content for card: ${cardId}`);
        }
    }
}

function updateCardContent(card, content) {
    console.log('Updating card content:', content);
    // Update card title
    const titleElement = card.querySelector('h3');
    if (titleElement) {
        titleElement.textContent = `${content.title.en} / ${content.title.jp}`;
    }

    // Update card story
    const storyElement = card.querySelector('.story');
    if (storyElement) {
        storyElement.textContent = content.story.en;
    }

    // Update Japanese story
    const storyJpElement = card.querySelector('.story-jp');
    if (storyJpElement) {
        storyJpElement.textContent = content.story.jp;
    }

    // Update card image
    const imageElement = card.querySelector('.card-image img');
    if (imageElement && content.image) {
        console.log('Updating image:', content.image.src);
        imageElement.src = content.image.src;
        imageElement.alt = content.image.alt;
        
        // Add error handling for images
        imageElement.onerror = () => {
            console.error(`Failed to load image: ${content.image.src}`);
            imageElement.src = 'https://via.placeholder.com/300x200?text=Image+Not+Found';
        };
    }
}

function showCardModal(content, modal, modalBody) {
    console.log('Showing modal with content:', content);
    modalBody.innerHTML = `
        <div class="modal-header">
            <h2>${content.title.en} / ${content.title.jp}</h2>
        </div>
        ${content.image ? `
            <div class="modal-image">
                <img src="${content.image.src}" alt="${content.image.alt}" onerror="this.src='https://via.placeholder.com/300x200?text=Image+Not+Found'">
            </div>
        ` : ''}
        <div class="modal-text">
            <p class="story">${content.story.en}</p>
            <p class="story-jp">${content.story.jp}</p>
        </div>
        <div class="modal-details">
            <div class="details-en">
                <h3>${content.details.en.title}</h3>
                <ul>
                    ${content.details.en.points.map(point => `<li>${point}</li>`).join('')}
                </ul>
            </div>
            <div class="details-jp">
                <h3>${content.details.jp.title}</h3>
                <ul>
                    ${content.details.jp.points.map(point => `<li>${point}</li>`).join('')}
                </ul>
            </div>
        </div>
        <div class="modal-links">
            ${content.links.demo ? `<a href="${content.links.demo}" target="_blank" class="link-button">View Demo</a>` : ''}
            ${content.links.github ? `<a href="${content.links.github}" target="_blank" class="link-button">GitHub</a>` : ''}
            ${content.links.caseStudy ? `<a href="${content.links.caseStudy}" target="_blank" class="link-button">Case Study</a>` : ''}
        </div>
        <div class="modal-stats">
            ${Object.entries(content.stats).map(([key, value]) => `
                <div class="stat-item">
                    <span class="stat-value">${value}</span>
                    <span class="stat-label">${key}</span>
                </div>
            `).join('')}
        </div>
    `;

    modal.classList.add('active');
}

// Keyboard Navigation
function initializeKeyboardNavigation() {
    let currentCardIndex = 0;
    const cards = Array.from(document.querySelectorAll('.card'));
    
    document.addEventListener('keydown', (e) => {
        switch(e.key) {
            case 'ArrowRight':
                currentCardIndex = Math.min(currentCardIndex + 1, cards.length - 1);
                focusCard(cards[currentCardIndex]);
                break;
            case 'ArrowLeft':
                currentCardIndex = Math.max(currentCardIndex - 1, 0);
                focusCard(cards[currentCardIndex]);
                break;
            case 'Enter':
                if (document.activeElement.classList.contains('card')) {
                    document.activeElement.click();
                }
                break;
            case 'p':
                if (e.ctrlKey || e.metaKey) {
                    togglePresentationMode();
                }
                break;
        }
    });
}

function focusCard(card) {
    card.focus();
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Presentation Mode
function initializePresentationMode() {
    // Check if presentation mode was previously enabled
    if (localStorage.getItem('presentationMode') === 'true') {
        document.body.classList.add('presentation-mode');
    }
}

function togglePresentationMode() {
    document.body.classList.toggle('presentation-mode');
    // Save preference
    localStorage.setItem('presentationMode', 
        document.body.classList.contains('presentation-mode'));
}

// Animations
function initializeAnimations() {
    // Intersection Observer for fade-in animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });

    // Observe all sections
    document.querySelectorAll('section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(section);
    });

    // Animate stats
    const stats = document.querySelectorAll('.stat');
    stats.forEach(stat => {
        const numberElement = stat.querySelector('.stat-number');
        const numberText = numberElement.textContent;
        
        // Extract the number and any additional text
        const match = numberText.match(/^(\d+)([A-Za-z\s]*\+?)$/);
        if (!match) return;
        
        const [_, number, suffix] = match;
        const finalValue = parseInt(number);
        const duration = 2000; // 2 seconds
        const startTime = performance.now();

        function updateValue(timestamp) {
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth animation
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            
            // Calculate current value
            const current = Math.floor(finalValue * easeOutQuart);
            
            // Format the number with the suffix
            let formattedNumber;
            if (suffix.toLowerCase().includes('m')) {
                formattedNumber = `${current}M+`;
            } else if (suffix.toLowerCase().includes('k')) {
                formattedNumber = `${current}K+`;
            } else if (suffix.toLowerCase().includes('million')) {
                formattedNumber = `${current} Million+`;
            } else {
                formattedNumber = `${current}${suffix}`;
            }
            
            numberElement.textContent = formattedNumber;

            if (progress < 1) {
                requestAnimationFrame(updateValue);
            }
        }

        requestAnimationFrame(updateValue);
    });
}

// Smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
}); 