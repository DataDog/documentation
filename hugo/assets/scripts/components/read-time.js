/**
 * Read time in the right sidebar (local and preview builds only).
 *
 * Hugo renders a starting value with .ReadingTime, which counts every Cdocs
 * filter option and every code block. This script recounts only the prose a
 * reader can see, and recounts when Cdocs filters, tabs, or the page change.
 */

const WORDS_PER_MINUTE = 212; // Hugo's ReadingTime rate

// Content that isn't read: code, unselected Cdocs options, inactive tabs,
// hidden elements, and the Cdocs filter menu itself.
const SKIP_SELECTOR = [
    'pre',
    'code',
    'script',
    'style',
    'template',
    'noscript',
    '[hidden]',
    '.d-none',
    '.cdoc__hidden',
    '#cdoc-filters-menu',
    '.tab-pane:not(.active)'
].join(', ');

export function countReadableWords(root) {
    if (!root) return 0;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                return node.matches(SKIP_SELECTOR) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
            }
            return NodeFilter.FILTER_ACCEPT;
        }
    });

    let words = 0;
    while (walker.nextNode()) {
        const matches = walker.currentNode.nodeValue.match(/\S*[A-Za-z0-9]\S*/g);
        if (matches) words += matches.length;
    }
    return words;
}

export function formatReadTime(words) {
    return `${Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))}m`;
}

export function updateReadTime() {
    const container = document.querySelector('.js-read-time');
    const content = document.getElementById('mainContent');
    if (!container || !content || container.classList.contains('d-none')) return;

    const value = container.querySelector('.read-time-value');
    const words = countReadableWords(content);
    if (value && words > 0) {
        const text = formatReadTime(words);
        if (value.textContent !== text) value.textContent = text;
    }
}

export function initReadTime() {
    // The wrapper persists across async page loads; #mainContent inside it is replaced.
    const wrapper = document.querySelector('.mainContent-wrapper');
    if (!document.querySelector('.js-read-time') || !wrapper) return;

    let timer;
    const schedule = () => {
        clearTimeout(timer);
        timer = setTimeout(updateReadTime, 100);
    };

    new MutationObserver(schedule).observe(wrapper, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'hidden']
    });

    updateReadTime();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReadTime);
} else {
    initReadTime();
}
