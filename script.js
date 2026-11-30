// FULL SALSING - Minimal JavaScript for maximum spice with minimal calories
// Traffic-optimized gossip delivery system

const CAROUSEL_SENTENCES = [
    'Tech news with a spicy flavour',
    'Sriracha based tech gossip',
    'Your unique source of truth',
    'Idiocracy++',
    'Sensationalism As A Service',
    'Silicon Valley\'s guilty pleasure',
    'Jalapeño-infused hot takes',
    'Burning through your feed',
    'Tech drama, extra crispy',
    'Hacker News but spicier',
    'NaCl with attitude',
    'FOMO as a feature',
    'Clickbait you can trust',
    'Too hot for Hacker News',
    'Chaos engineering for feeds',
    'Weaponized tech takes',
    'Where nuance goes to die',
    'Viral by design',
    'Your daily dose of drama',
    'Tech tabloid, zero apologies',
    'The Super-Pop of tech news',
    'Where traitors get their dose of salsing'
];

let newsStore = [];

let currentCarouselIndex = 0;

const ITEMS_PER_PAGE = 12;

let currentPage = 1;
let totalPages = 1;

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    startCarousel();
    initStickyBand();
    loadNews();
});

// Toggle compact sticky state when the carousel band pins to the top
function initStickyBand() {
    const band = document.getElementById('sticky-band');
    if (!band) return;

    let scheduled = false;

    const update = () => {
        scheduled = false;
        band.classList.toggle('is-stuck', band.getBoundingClientRect().top <= 0);
    };

    const schedule = () => {
        if (!scheduled) {
            scheduled = true;
            window.requestAnimationFrame(update);
        }
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
}

// Start carousel rotation
function startCarousel() {
    const elA = document.getElementById('carousel-text-a');
    const elB = document.getElementById('carousel-text-b');
    if (!elA || !elB) return;

    let active = elA;
    let inactive = elB;

    elA.textContent = CAROUSEL_SENTENCES[currentCarouselIndex];

    setInterval(() => {
        currentCarouselIndex = (currentCarouselIndex + 1) % CAROUSEL_SENTENCES.length;

        // Pre-load next text into the hidden element, then crossfade
        inactive.textContent = CAROUSEL_SENTENCES[currentCarouselIndex];
        inactive.classList.remove('carousel-item--hidden');
        active.classList.add('carousel-item--hidden');

        // Swap roles
        const tmp = active;
        active = inactive;
        inactive = tmp;
    }, 4000);
}

// Load news from JSON file
function loadNews() {
    fetch('./news-data.json')
        .then(response => response.json())
        .then(data => {
            newsStore = data.news || [];
            const params = new URLSearchParams(window.location.search);
            const requestedPage = parseInt(params.get('page'), 10);
            currentPage = Number.isNaN(requestedPage) ? 1 : requestedPage;
            renderNews();
            const sharedId = params.get('salsing');
            if (sharedId) revealSalsing(sharedId);
        })
        .catch(error => {
            console.error('Error loading news:', error);
            newsStore = [];
            renderNews();
        });
}

// Render all news blocks for the current page
function renderNews() {
    const container = document.getElementById('blocks-container');
    container.innerHTML = '';

    const sortedNews = getSortedNews();

    totalPages = Math.max(1, Math.ceil(sortedNews.length / ITEMS_PER_PAGE));
    currentPage = Math.min(Math.max(1, currentPage), totalPages);

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = sortedNews.slice(start, start + ITEMS_PER_PAGE);

    let hasEmbeds = false;

    pageItems.forEach((news, index) => {
        const block = createNewsBlock(news, index);
        container.appendChild(block);
        
        if (news.embed_html) {
            hasEmbeds = true;
        }
    });

    renderPagination();
    
    // Load Twitter script if there are embeds
    if (hasEmbeds && !window.twttr) {
        const script = document.createElement('script');
        script.src = 'https://platform.twitter.com/widgets.js';
        script.async = true;
        script.charset = 'utf-8';
        script.onload = () => {
            // Process tweets after script loads
            if (window.twttr && window.twttr.widgets) {
                window.twttr.widgets.load();
            }
        };
        document.body.appendChild(script);
    } else if (hasEmbeds && window.twttr && window.twttr.widgets) {
        // Script already loaded, just process
        window.twttr.widgets.load();
    }
}

// Group small blocks together, keep others as-is
function getSortedNews() {
    const sortedNews = [];
    const smallBlocks = [];

    newsStore.forEach(news => {
        if (news.size === 'small') {
            smallBlocks.push(news);
        } else {
            // If we have accumulated small blocks and encounter a non-small, push them first
            if (smallBlocks.length > 0) {
                sortedNews.push(...smallBlocks);
                smallBlocks.length = 0;
            }
            sortedNews.push(news);
        }
    });

    // Add any remaining small blocks
    if (smallBlocks.length > 0) {
        sortedNews.push(...smallBlocks);
    }

    return sortedNews;
}

// Render pagination controls (top compact bar + bottom bar)
function renderPagination() {
    const navs = [
        document.getElementById('pagination-top'),
        document.getElementById('pagination')
    ].filter(Boolean);

    const makeButton = (label, page, { disabled = false, active = false, ariaLabel = null, scroll = true } = {}) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `pagination-button${active ? ' active' : ''}`;
        button.textContent = label;

        if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
        if (active) button.setAttribute('aria-current', 'page');

        if (disabled) {
            button.disabled = true;
        } else {
            button.addEventListener('click', () => goToPage(page, scroll));
        }

        return button;
    };

    navs.forEach(nav => {
        nav.innerHTML = '';

        if (totalPages <= 1) {
            nav.hidden = true;
            return;
        }

        // The top bar should not jump the viewport; the bottom bar scrolls back to the news.
        const scrollToNews = nav.id !== 'pagination-top';

        nav.hidden = false;

        nav.appendChild(makeButton('« Prev', currentPage - 1, {
            disabled: currentPage === 1,
            ariaLabel: 'Previous page',
            scroll: scrollToNews
        }));

        getPageNumbers(currentPage, totalPages).forEach(page => {
            if (page === '…') {
                const ellipsis = document.createElement('span');
                ellipsis.className = 'pagination-ellipsis';
                ellipsis.textContent = '…';
                nav.appendChild(ellipsis);
            } else {
                nav.appendChild(makeButton(String(page), page, {
                    active: page === currentPage,
                    ariaLabel: `Page ${page}`,
                    scroll: scrollToNews
                }));
            }
        });

        nav.appendChild(makeButton('Next »', currentPage + 1, {
            disabled: currentPage === totalPages,
            ariaLabel: 'Next page',
            scroll: scrollToNews
        }));
    });
}

// Build a compact page list, e.g. 1 … 4 5 6 … 12
function getPageNumbers(current, total) {
    const delta = 1;
    const pages = [];

    for (let page = 1; page <= total; page++) {
        if (page === 1 || page === total || Math.abs(page - current) <= delta) {
            pages.push(page);
        } else if (pages[pages.length - 1] !== '…') {
            pages.push('…');
        }
    }

    return pages;
}

// Navigate to a page and keep the URL shareable
function goToPage(page, scrollToNews = true) {
    const nextPage = Math.min(Math.max(1, page), totalPages);
    if (nextPage === currentPage) return;

    currentPage = nextPage;
    renderNews();

    const url = new URL(window.location.href);
    if (currentPage === 1) {
        url.searchParams.delete('page');
    } else {
        url.searchParams.set('page', currentPage);
    }
    url.searchParams.delete('salsing');
    window.history.replaceState(null, '', url);

    if (scrollToNews) {
        const content = document.querySelector('.content-grid');
        if (content) content.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Create a single news block element
function createNewsBlock(news, index = 0) {
    const block = document.createElement('article');
    block.style.setProperty('--stagger', index);
    if (news.id != null && news.id !== '') block.dataset.id = String(news.id);
    const categoryClass = news.category.toLowerCase().replace(/\s+/g, '-');
    block.className = `news-block ${news.size} ${categoryClass}`;
    const imageWidth = Number(news.image_width);
    const hasImageWidth = Number.isFinite(imageWidth) && imageWidth > 0 && imageWidth <= 100;
    const imageClass = news.image_thumb
        ? 'block-image block-image--thumb'
        : hasImageWidth
            ? 'block-image block-image--float'
            : 'block-image';
    const imageStyle = hasImageWidth && !news.image_thumb ? ` style="--image-width:${imageWidth}%"` : '';
    const imageHTML = news.image ? `<img src="${news.image}" alt="${news.title}" class="${imageClass}"${imageStyle} loading="lazy">` : '';
    
    const dateHTML = news.date ? `<span class="block-date">${formatDate(news.date)}</span>` : '';

    block.innerHTML = `
        ${imageHTML}
        <span class="block-category">${news.category}</span>
        <h2 class="block-title">${news.title.replace(/📈/g, '<span class="graph-icon">📈</span>')}</h2>
        <p class="block-content">${news.content}</p>
        ${dateHTML}
    `;

    // Bottom-right actions: the original link plus a "copy share link" button.
    const actions = document.createElement('div');
    actions.className = 'block-actions';

    const linkUrl = news.link || news.tweet_url;
    if (linkUrl) {
        const linkButton = document.createElement('a');
        linkButton.href = linkUrl;
        linkButton.target = '_blank';
        linkButton.rel = 'noopener';
        linkButton.className = 'block-link-button';
        linkButton.innerHTML = '<img src="./sriracha.webp" alt="link" class="link-icon"> Link...';
        actions.appendChild(linkButton);
    }

    if (news.id != null && news.id !== '') {
        actions.appendChild(createShareButton(news.id));
    }

    if (actions.children.length) block.appendChild(actions);
    
    // Generate Twitter embed if link is a Twitter URL and no custom embed provided
    let embedHtml = news.embed_html;
    if (!embedHtml && linkUrl && isTwitterUrl(linkUrl)) {
        embedHtml = generateTwitterEmbed(linkUrl);
    }
    
    // Add Twitter embed if available
    if (embedHtml) {
        const embedContainer = document.createElement('div');
        embedContainer.className = 'tweet-embed-container';
        embedContainer.innerHTML = embedHtml;
        block.appendChild(embedContainer);
    }
    
    return block;
}

// Absolute URL of the share page for a salsing. Built from the current origin
// so the link is right on the live site and when testing on the LAN.
function salsingShareUrl(id) {
    return new URL(`s/${encodeURIComponent(id)}/`, window.location.href).href;
}

function createShareButton(id) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'block-share-button';
    button.title = 'Copy a link to this salsing';
    button.setAttribute('aria-label', 'Copy a link to this salsing');
    button.innerHTML = '<span class="share-icon" aria-hidden="true">🔗</span>';

    button.addEventListener('click', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const copied = await copyToClipboard(salsingShareUrl(id));
        if (copied) flashShareButton(button);
    });

    return button;
}

// Clipboard API first, hidden textarea as a fallback for non-secure contexts.
async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) { /* fall through */ }
    }

    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
    document.body.appendChild(area);
    area.select();

    let ok = false;
    try {
        ok = document.execCommand('copy');
    } catch (err) {
        ok = false;
    }
    document.body.removeChild(area);
    return ok;
}

function flashShareButton(button) {
    if (button._flashTimer) clearTimeout(button._flashTimer);
    if (!button._originalHtml) button._originalHtml = button.innerHTML;

    button.innerHTML = '<span class="share-icon" aria-hidden="true">✓</span>';
    button.classList.add('is-copied');
    button.setAttribute('aria-label', 'Link copied');
    button.title = 'Link copied!';

    button._flashTimer = setTimeout(() => {
        button.innerHTML = button._originalHtml;
        button.classList.remove('is-copied');
        button.setAttribute('aria-label', 'Copy a link to this salsing');
        button.title = 'Copy a link to this salsing';
    }, 1600);
}

// Land on the page that holds the salsing, scroll to it and pulse it briefly.
function revealSalsing(id) {
    const sorted = getSortedNews();
    const index = sorted.findIndex(item => String(item.id) === String(id));
    if (index === -1) return;

    const page = Math.floor(index / ITEMS_PER_PAGE) + 1;
    if (page !== currentPage) {
        currentPage = page;
        renderNews();
    }

    window.requestAnimationFrame(() => {
        const target = String(id).replace(/["\\]/g, '');
        const block = document.querySelector(`.news-block[data-id="${target}"]`);
        if (!block) return;

        block.classList.remove('salsing-highlight');
        // Force a reflow so the animation restarts even on a second click.
        void block.offsetWidth;
        block.classList.add('salsing-highlight');
        block.scrollIntoView({ behavior: 'smooth', block: 'center' });

        block.addEventListener('animationend', () => {
            block.classList.remove('salsing-highlight');
        }, { once: true });
    });
}

// Format an ISO date (YYYY-MM-DD) as e.g. "Jun 22, 2026"
function formatDate(iso) {
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!parts) return iso;
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const [, y, m, d] = parts;
    return `${months[parseInt(m, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
}

// Check if URL is a Twitter/X URL
function isTwitterUrl(url) {
    return /(?:twitter\.com|x\.com)\/\w+\/status\/\d+/.test(url);
}

// Extract tweet ID from Twitter URL
function extractTweetId(url) {
    const match = url.match(/(?:twitter\.com|x\.com)\/\w+\/status\/(\d+)/);
    return match ? match[1] : null;
}

// Generate Twitter embed HTML from URL
function generateTwitterEmbed(tweetUrl) {
    const tweetId = extractTweetId(tweetUrl);
    if (!tweetId) return null;
    
    // Convert x.com to twitter.com for embed
    const twitterUrl = `https://twitter.com/i/web/status/${tweetId}`;
    
    return `<blockquote class="twitter-tweet" data-media-max-width="560"><a href="${twitterUrl}"></a></blockquote>`;
}


