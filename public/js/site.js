(() => {
    const originals = new Map();
    let last = '';

    const draw = ({ settings, images, alerts }) => {
        document.querySelectorAll('[data-added]').forEach((element) => element.remove());
        let gallery;

        images.forEach(({ page, number, path, label }) => {
            const slots = document.querySelectorAll(`[data-image="${page}:${number}"]`);
            slots.forEach((slot) => {
                if (slot.tagName === 'IMG') slot.src = path;
                else slot.style.backgroundImage = `url("${path}")`;
            });
        if (slots.length || (page === 'global' && !document.querySelector('[data-image="global:1"]'))) return;            const image = Object.assign(document.createElement('img'), { src: path, alt: label || '' });
            image.dataset.added = '';
            const logo = document.querySelector('[data-image="global:1"]');
            if (page === 'global' && logo) {
                image.className = 'w-24';
                logo.closest('a, div').after(image);
                return;
            }
            if (!gallery) {
                gallery = document.createElement('div');
                gallery.dataset.added = '';
                gallery.className = 'max-w-7xl mx-auto p-6 grid gap-5 sm:grid-cols-3';
                const footer = document.querySelector('footer');
                if (footer) footer.before(gallery);
                else document.body.append(gallery);            }
                image.className = 'w-full h-56 object-cover';
                gallery.append(image);
        });

        document.querySelectorAll('[data-alerts]').forEach((box) => {
            const card = box.dataset.alerts === 'cards';
            box.replaceChildren(...alerts.map(({ title, label }) => {
                const item = document.createElement('div');
                item.className = card ? 'border border-gray-200 p-5' : 'text-gray-700';
                const small = Object.assign(document.createElement('span'), { textContent: label ? label + ': ' : '' });
                if (card) small.className = 'block text-sm text-gray-500';
                item.append(small, title);
                return item;
            }));
        });

        if (!settings) return;
        const rename = (text) => text.replace(/Qatar Airways/gi, () => settings.siteName);
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            const original = originals.get(node) ?? node.nodeValue;
            if (/Qatar Airways/i.test(original)) {
                originals.set(node, original);
                node.nodeValue = rename(original);
            }
        }
        originals.set('title', originals.get('title') || document.title);
        document.title = rename(originals.get('title'));
    };

    const refresh = async () => {
        try {
            const response = await fetch(`/api/content/page/${document.body.dataset.page}`);
            const text = await response.text();
            if (response.ok && text !== last) {
                last = text;
                draw(JSON.parse(text));
            }
        } catch (error) {
            console.error(error);
        }
        setTimeout(refresh, 3000);
    };

    refresh();
})();
