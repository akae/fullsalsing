// FULL SALSING — single-salsing share page.
// Reads ?id=<n> (or #<n>) from the URL, fetches news-data.json and renders
// that salsing as a standalone, on-brand page. No per-salsing files: the page
// is built on load, so new salsings are shareable the moment they ship.

(() => {
    const root = document.getElementById('share-root');
    if (!root) return;

    function sharedId() {
        // Generated /s/<id>/ pages set this before loading the script.
        if (window.SALSING_ID != null && window.SALSING_ID !== '') {
            return String(window.SALSING_ID);
        }
        const params = new URLSearchParams(window.location.search);
        const fromQuery = params.get('id') || params.get('salsing');
        if (fromQuery) return fromQuery.trim();
        const hash = window.location.hash.replace(/^#/, '').trim();
        return hash || null;
    }

    // Same helper as script.js so both pages format dates identically.
    function formatDate(iso) {
        const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
        if (!parts) return iso;
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const [, y, m, d] = parts;
        return `${months[parseInt(m, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
    }

    function isTwitterUrl(url) {
        return /(?:twitter\.com|x\.com)\/\w+\/status\/\d+/.test(url);
    }

    function twitterEmbed(url) {
        const match = url.match(/(?:twitter\.com|x\.com)\/\w+\/status\/(\d+)/);
        if (!match) return null;
        return `<blockquote class="twitter-tweet" data-media-max-width="560"><a href="https://twitter.com/i/web/status/${match[1]}"></a></blockquote>`;
    }

    function loadTwitterWidgets() {
        if (window.twttr && window.twttr.widgets) {
            window.twttr.widgets.load();
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://platform.twitter.com/widgets.js';
        script.async = true;
        script.charset = 'utf-8';
        script.onload = () => window.twttr && window.twttr.widgets && window.twttr.widgets.load();
        document.body.appendChild(script);
    }

    function renderSalsing(item, id) {
        document.title = `${item.title} — FULL Salsing`;

        const description = document.querySelector('meta[name="description"]');
        if (description) description.setAttribute('content', item.content.slice(0, 200));

        const categoryClass = (item.category || '').toLowerCase().replace(/\s+/g, '-');
        const size = item.size || 'medium';
        const imageWidth = Number(item.image_width);
        const hasImageWidth = Number.isFinite(imageWidth) && imageWidth > 0 && imageWidth <= 100;
        const imageClass = item.image_thumb
            ? 'block-image block-image--thumb'
            : hasImageWidth
                ? 'block-image block-image--float'
                : 'block-image';
        const imageStyle = hasImageWidth && !item.image_thumb ? ` style="--image-width:${imageWidth}%"` : '';
        const imageHTML = item.image
            ? `<img src="${item.image}" alt="${item.title}" class="${imageClass}"${imageStyle}>`
            : '';
        const dateHTML = item.date ? `<span class="block-date">${formatDate(item.date)}</span>` : '';

        const block = document.createElement('article');
        block.className = `news-block share-block ${size} ${categoryClass}`;
        block.dataset.id = String(id);
        block.innerHTML = `
            ${imageHTML}
            <span class="block-category">${item.category || ''}</span>
            <h1 class="block-title">${item.title}</h1>
            <p class="block-content">${item.content}</p>
            ${dateHTML}
        `;

        const actions = document.createElement('div');
        actions.className = 'block-actions';

        const linkUrl = item.link || item.tweet_url;
        if (linkUrl) {
            const linkButton = document.createElement('a');
            linkButton.href = linkUrl;
            linkButton.target = '_blank';
            linkButton.rel = 'noopener';
            linkButton.className = 'block-link-button';
            linkButton.innerHTML = '<img src="./sriracha.webp" alt="link" class="link-icon"> Link...';
            actions.appendChild(linkButton);
        }

        const gridLink = document.createElement('a');
        gridLink.href = `./?salsing=${encodeURIComponent(id)}`;
        gridLink.className = 'block-link-button block-link-button--grid';
        gridLink.textContent = 'See it on the front page →';
        actions.appendChild(gridLink);

        block.appendChild(actions);
        root.replaceChildren(block);

        let embedHtml = item.embed_html;
        if (!embedHtml && linkUrl && isTwitterUrl(linkUrl)) embedHtml = twitterEmbed(linkUrl);
        if (embedHtml) {
            const embed = document.createElement('div');
            embed.className = 'tweet-embed-container';
            embed.innerHTML = embedHtml;
            block.appendChild(embed);
            loadTwitterWidgets();
        }
    }

    function renderMissing(id) {
        document.title = 'Salsing not found — FULL Salsing';
        root.innerHTML = `
            <div class="share-missing">
                <h1>404 — salsing not found</h1>
                <p>${id ? `There is no salsing with id <code>${String(id).replace(/[<>&"]/g, '')}</code>.` : 'This link is missing a salsing id.'}</p>
                <a class="share-back" href="./">← Back to FULL Salsing</a>
            </div>
        `;
    }

    const id = sharedId();
    if (!id) {
        renderMissing(null);
        return;
    }

    fetch('./news-data.json')
        .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        })
        .then((data) => {
            const items = (data && data.news) || [];
            const item = items.find((entry) => String(entry.id) === String(id));
            if (item) {
                renderSalsing(item, id);
            } else {
                renderMissing(id);
            }
        })
        .catch((error) => {
            console.error('Error loading salsing:', error);
            root.innerHTML = '<div class="share-missing"><p>Could not load this salsing. Try again from the front page.</p><a class="share-back" href="./">← Back to FULL Salsing</a></div>';
        });
})();
