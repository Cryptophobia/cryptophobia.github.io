(() => {
    const widget = document.querySelector('[data-post-share]');
    if (!widget) return;

    const {title, url} = widget.dataset;
    const copy = widget.querySelector('[data-copy-link]');
    const deviceShare = widget.querySelector('[data-device-share]');
    const status = widget.querySelector('.post-share-status');
    const manual = widget.querySelector('.post-share-manual');
    const manualInput = manual.querySelector('input');

    function showManualCopy() {
        manual.hidden = false;
        manualInput.focus();
        manualInput.select();
    }

    copy.hidden = false;
    copy.addEventListener('click', async () => {
        status.textContent = '';
        try {
            if (!navigator.clipboard) {
                showManualCopy();
                return;
            }
            await navigator.clipboard.writeText(url);
            manual.hidden = true;
            status.textContent = 'Link copied.';
        } catch {
            showManualCopy();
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
