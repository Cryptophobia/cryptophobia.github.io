(() => {
    const widget = document.querySelector('[data-post-share]');
    if (!widget) return;

    const {title, url} = widget.dataset;
    const copy = widget.querySelector('[data-copy-link]');
    const destinations = widget.querySelector('.post-share-destinations');
    const deviceShare = widget.querySelector('[data-device-share]');
    const status = widget.querySelector('.post-share-status');
    const manual = widget.querySelector('.post-share-manual');
    const manualInput = manual.querySelector('input');

    function showManualCopy() {
        manual.hidden = false;
        manualInput.focus();
        manualInput.select();
    }

    async function copyLink(platform) {
        status.textContent = '';
        try {
            await navigator.clipboard.writeText(url);
            manual.hidden = true;
            status.textContent = platform ? `Link copied. Paste it into ${platform}.` : 'Link copied.';
        } catch {
            if (platform) status.textContent = `Copy this link and paste it into ${platform}.`;
            showManualCopy();
        }
    }

    copy.hidden = false;
    copy.addEventListener('click', () => copyLink());

    for (const button of destinations.querySelectorAll('[data-copy-platform]')) {
        button.hidden = false;
        button.addEventListener('click', () => {
            destinations.open = false;
            destinations.querySelector('summary').focus();
            copyLink(button.dataset.copyPlatform);
        });
    }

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
