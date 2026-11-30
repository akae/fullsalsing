// FULL SALSING — "matrix" easter egg.
// Typing m-a-t-r-i-x turns the whole page into the Matrix: black background,
// digital rain behind the salsings, green terminal cards, CRT scanlines and the
// animated ASCII logo in the header. Typing it again unplugs everything.
// The mode lasts for the tab (sessionStorage).

(() => {
    const SECRET = 'matrix';
    const STORAGE_KEY = 'fullsalsing-matrix';
    const GIF_SRC = 'ascii/fullsalsing-ascii.gif?v=20261124a';

    // Half-width katakana, digits and a few symbols — the classic rain alphabet.
    const GLYPHS =
        'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ' +
        '0123456789' +
        'ABCDEFGHIJKLMNOPQRSTUVWXYZ' +
        ':=*+-<>|!?#$%&@';

    const FONT_SIZE = 16;   // px, also the column width
    const FADE = 0.08;      // how fast old glyphs fade per frame
    const FRAME_MS = 55;    // ~18 fps is plenty for rain and keeps CPU low

    const link = document.querySelector('.header-link');
    if (!link) return;

    const reduceMotion = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    let buffer = '';
    let wanted = false;
    let image = null;
    let exitButton = null;

    /* ---------- digital rain ---------- */

    const rain = (() => {
        let canvas = null;
        let ctx = null;
        let frameId = 0;
        let drops = [];
        let columns = 0;
        let width = 0;
        let height = 0;
        let lastFrame = 0;
        let running = false;

        function ensure() {
            if (canvas) return;
            canvas = document.createElement('canvas');
            canvas.className = 'matrix-rain';
            canvas.setAttribute('aria-hidden', 'true');
            document.body.appendChild(canvas);
            ctx = canvas.getContext('2d');
            window.addEventListener('resize', onResize);
        }

        function onResize() {
            if (!running) return;
            resize();
            if (reduceMotion && reduceMotion.matches) draw();
        }

        function resize() {
            if (!canvas) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.max(1, Math.floor(width * dpr));
            canvas.height = Math.max(1, Math.floor(height * dpr));
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const nextCount = Math.ceil(width / FONT_SIZE);
            const previous = drops;
            drops = new Array(nextCount);
            for (let i = 0; i < nextCount; i += 1) {
                // Reuse the column position on resize so the rain doesn't jump.
                drops[i] = previous[i] != null ? previous[i] : Math.random() * (-height / FONT_SIZE);
            }
            columns = nextCount;

            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, width, height);
        }

        function draw() {
            if (!ctx) return;
            ctx.fillStyle = 'rgba(0, 0, 0, ' + FADE + ')';
            ctx.fillRect(0, 0, width, height);
            ctx.font = FONT_SIZE + 'px "Courier New", monospace';
            ctx.textBaseline = 'top';

            for (let i = 0; i < columns; i += 1) {
                const x = i * FONT_SIZE;
                const y = drops[i] * FONT_SIZE;
                const glyph = GLYPHS.charAt((Math.random() * GLYPHS.length) | 0);

                // Bright head…
                ctx.fillStyle = '#d8ffe6';
                ctx.fillText(glyph, x, y);

                // …and a dimmer glyph just behind it for a short trail.
                ctx.fillStyle = 'rgba(0, 255, 102, 0.7)';
                ctx.fillText(
                    GLYPHS.charAt((Math.random() * GLYPHS.length) | 0),
                    x,
                    y - FONT_SIZE * 1.7
                );

                if (y > height && Math.random() > 0.972) {
                    drops[i] = Math.random() * -12;   // restart this column
                } else {
                    drops[i] += 1;
                }
            }
        }

        function tick(now) {
            if (!running) return;
            frameId = requestAnimationFrame(tick);
            if (now - lastFrame < FRAME_MS) return;
            lastFrame = now;
            draw();
        }

        function start() {
            ensure();
            if (running) return;
            running = true;
            resize();
            if (reduceMotion && reduceMotion.matches) {
                draw();               // one still frame for reduced motion
                return;
            }
            lastFrame = 0;
            frameId = requestAnimationFrame(tick);
        }

        function stop() {
            running = false;
            cancelAnimationFrame(frameId);
        }

        function destroy() {
            stop();
            window.removeEventListener('resize', onResize);
            if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
            canvas = null;
            ctx = null;
            drops = [];
        }

        return { start, stop, destroy };
    })();

    /* ---------- header ASCII art ---------- */

    function ensureImage() {
        if (image) return image;

        image = document.createElement('img');
        image.className = 'matrix-gif';
        image.alt = 'FULL Salsing animated ASCII logo';
        image.decoding = 'async';
        image.addEventListener('load', () => {
            image.classList.add('is-loaded');
            link.classList.add('is-matrix-ready');
        });
        image.addEventListener('error', () => {
            console.warn('FULL Salsing: could not load the matrix GIF');
        });
        image.src = GIF_SRC;
        link.appendChild(image);
        return image;
    }

    /* ---------- mode ---------- */

    function ensureExitButton() {
        if (exitButton) return exitButton;

        exitButton = document.createElement('button');
        exitButton.type = 'button';
        exitButton.className = 'matrix-exit';
        exitButton.setAttribute('aria-label', 'Exit Matrix mode');
        exitButton.title = 'Exit Matrix mode (or type "matrix" again)';
        exitButton.innerHTML = '<span class="matrix-exit-pill" aria-hidden="true"></span> Exit matrix';
        exitButton.addEventListener('click', deactivate);
        document.body.appendChild(exitButton);
        return exitButton;
    }

    function removeExitButton() {
        if (!exitButton) return;
        if (exitButton.parentNode) exitButton.parentNode.removeChild(exitButton);
        exitButton = null;
    }

    function activate() {
        wanted = true;
        try {
            sessionStorage.setItem(STORAGE_KEY, '1');
        } catch (err) { /* private mode */ }

        document.body.classList.add('matrix-on');
        rain.start();
        ensureImage();
        ensureExitButton();
    }

    function deactivate() {
        wanted = false;
        document.body.classList.remove('matrix-on');
        rain.destroy();
        removeExitButton();
        try {
            sessionStorage.removeItem(STORAGE_KEY);
        } catch (err) { /* private mode */ }
    }

    function toggle() {
        if (wanted || document.body.classList.contains('matrix-on')) {
            deactivate();
        } else {
            activate();
        }
    }

    document.addEventListener('keydown', (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
        const target = event.target;
        if (target && target.matches && target.matches('input, textarea, select, [contenteditable="true"]')) {
            return;
        }
        if (event.key.length !== 1) {
            buffer = '';
            return;
        }
        buffer = (buffer + event.key.toLowerCase()).slice(-SECRET.length);
        if (buffer === SECRET) {
            buffer = '';
            toggle();
        }
    });

    // Stop burning frames while the tab is in the background.
    document.addEventListener('visibilitychange', () => {
        if (!wanted) return;
        if (document.hidden) {
            rain.stop();
        } else {
            rain.start();
        }
    });

    // Keep the mode on across reloads inside the same tab.
    const restore = () => {
        try {
            if (sessionStorage.getItem(STORAGE_KEY) === '1') activate();
        } catch (err) { /* private mode */ }
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', restore, { once: true });
    } else {
        restore();
    }

    window.MatrixLogo = { activate, deactivate, toggle };
})();
