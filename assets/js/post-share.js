(() => {
    const widget = document.querySelector('[data-post-share]');
    if (!widget) return;

    const {title, url} = widget.dataset;
    const copy = widget.querySelector('[data-copy-link]');
    const destinations = widget.querySelector('.post-share-destinations');
    const summary = destinations.querySelector('summary');
    const bluesky = destinations.querySelector('[data-share-bluesky]');
    const deviceShare = widget.querySelector('[data-device-share]');
    const status = widget.querySelector('.post-share-status');
    const manual = widget.querySelector('.post-share-manual');
    const manualCaption = manual.querySelector('span');
    const manualInput = manual.querySelector('textarea, input');

    function closeDestinations() {
        destinations.open = false;
        summary.focus();
    }

    function showManualCopy(text, caption) {
        if (manualCaption) manualCaption.textContent = caption;
        manualInput.value = text;
        manual.hidden = false;
        manualInput.focus();
        manualInput.select();
    }

    async function copyText(text) {
        status.textContent = '';
        manual.hidden = true;
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            return false;
        }
    }

    async function copyLink(platform) {
        if (await copyText(url)) {
            status.textContent = platform ? `Link copied. Paste it into ${platform}.` : 'Link copied.';
        } else {
            if (platform) status.textContent = `Copy this link and paste it into ${platform}.`;
            showManualCopy(url, 'Copy this link');
        }
    }

    copy.hidden = false;
    copy.addEventListener('click', () => copyLink());

    for (const button of destinations.querySelectorAll('[data-copy-platform]')) {
        button.hidden = false;
        button.addEventListener('click', () => {
            closeDestinations();
            copyLink(button.dataset.copyPlatform);
        });
    }

    bluesky?.addEventListener('click', async event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        closeDestinations();

        const draft = new URL(bluesky.href).searchParams.get('text');
        const copied = await copyText(draft);
        status.textContent = copied
            ? 'Draft copied. Paste it into Bluesky if the composer is blank.'
            : 'Copy the draft below before opening Bluesky.';
        const openBluesky = bluesky.cloneNode(false);
        openBluesky.removeAttribute('data-share-bluesky');
        openBluesky.textContent = 'Open Bluesky';
        status.append(' ', openBluesky);

        if (copied) {
            window.open(bluesky.href, '_blank', 'noopener,noreferrer');
        } else {
            showManualCopy(draft, 'Copy this draft');
        }
    });

    if (typeof navigator.share === 'function') {
        const deviceStatus = widget.querySelector('.post-share-device-status');
        deviceShare.hidden = false;
        deviceShare.addEventListener('click', async () => {
            deviceStatus.textContent = '';
            try {
                await navigator.share({title, url});
            } catch (error) {
                if (error.name === 'AbortError') return;
                deviceStatus.textContent = 'Couldn’t open device sharing.';
            }
        });
    }
})();
