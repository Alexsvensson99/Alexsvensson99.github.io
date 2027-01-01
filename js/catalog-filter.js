(function () {
    const panel = document.querySelector('.catalog-filter');
    if (!panel) return;
    const query = document.querySelector('#catalog-query');
    const category = document.querySelector('#catalog-category');
    const result = document.querySelector('#catalog-result');
    const sections = Array.from(document.querySelectorAll('section.tool-catalog[aria-labelledby]'));
    function filter() {
        const words = query.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
        let count = 0;
        sections.forEach(section => {
            let hits = 0;
            section.querySelectorAll('.tool-card').forEach(card => {
                const copy = card.textContent.toLocaleLowerCase();
                const match = (!category.value || section.getAttribute('aria-labelledby') === category.value) &&
                    words.every(word => copy.includes(word));
                card.hidden = !match;
                if (match) hits++;
            });
            section.hidden = !hits;
            count += hits;
        });
        result.textContent = count + ' ' + result.dataset.suffix;
    }
    query.addEventListener('input', filter);
    category.addEventListener('change', filter);
    document.querySelector('#catalog-reset').addEventListener('click', () => {
        query.value = '';
        category.value = '';
        filter();
        query.focus();
    });
    document.querySelectorAll('.tool-jumps a').forEach(link => link.addEventListener('click', () => {
        query.value = '';
        category.value = '';
        filter();
    }));
    panel.hidden = false;
    filter();
}());
