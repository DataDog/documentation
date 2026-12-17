import { countReadableWords, formatReadTime, updateReadTime } from '../components/read-time';

describe('countReadableWords', () => {
    it('skips code, hidden Cdocs options, inactive tabs, and the filter menu', () => {
        document.body.innerHTML = `
            <div id="mainContent">
                <div id="cdoc-filters-menu">Platform Browser Android iOS</div>
                <p>One two three.</p>
                <pre><code>const skipped = true;</code></pre>
                <p>Run <code>skipped</code> now.</p>
                <div class="cdoc__toggleable">Shown option words.</div>
                <div class="cdoc__toggleable cdoc__hidden">Hidden option words here.</div>
                <div class="tab-content">
                    <div class="tab-pane active show">Active tab.</div>
                    <div class="tab-pane fade">Inactive tab words.</div>
                </div>
                <div class="d-none">Hidden.</div>
            </div>`;

        // One two three (3) + Run now (2) + Shown option words (3) + Active tab (2)
        expect(countReadableWords(document.getElementById('mainContent'))).toBe(10);
    });

    it('ignores punctuation-only tokens', () => {
        document.body.innerHTML = '<div id="c">Hello — world · !</div>';
        expect(countReadableWords(document.getElementById('c'))).toBe(2);
    });
});

describe('formatReadTime', () => {
    it('rounds up to whole minutes with a 1m minimum', () => {
        expect(formatReadTime(0)).toBe('1m');
        expect(formatReadTime(212)).toBe('1m');
        expect(formatReadTime(213)).toBe('2m');
        expect(formatReadTime(2544)).toBe('12m');
    });
});

describe('updateReadTime', () => {
    const page = (hiddenClass) => `
        <div class="js-read-time"><span class="read-time-value">99m</span></div>
        <div id="mainContent">
            <p>${'word '.repeat(300)}</p>
            <div class="cdoc__toggleable ${hiddenClass}">${'more '.repeat(300)}</div>
        </div>`;

    it('counts only the selected Cdocs option', () => {
        document.body.innerHTML = page('cdoc__hidden');
        updateReadTime();
        expect(document.querySelector('.read-time-value').textContent).toBe('2m');

        document.body.innerHTML = page('');
        updateReadTime();
        expect(document.querySelector('.read-time-value').textContent).toBe('3m');
    });

    it('leaves a hidden read time alone', () => {
        document.body.innerHTML = page('').replace('js-read-time', 'js-read-time d-none');
        updateReadTime();
        expect(document.querySelector('.read-time-value').textContent).toBe('99m');
    });
});
