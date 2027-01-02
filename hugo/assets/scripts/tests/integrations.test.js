import mixitup from 'mixitup';
import { initializeIntegrations } from '../components/integrations';

jest.mock('mixitup', () => jest.fn());
jest.mock('mousetrap', () => ({ bind: jest.fn() }));

const integrations = [
    { id: 0, name: 'redis', public_title: 'Redis', is_marketplace: false, tags: ['cat-data-stores'] },
    { id: 1, name: 'postgres', public_title: 'Postgres', is_marketplace: false, tags: ['cat-data-stores'] },
    { id: 2, name: 'kafka', public_title: 'Kafka', is_marketplace: false, tags: ['cat-log-collection'] }
];

const renderPage = () => {
    const filters = `
    <a data-ref="filter" data-filter="all" href="#all">All</a>
    <a data-ref="filter" data-filter=".cat-data-stores" href="#cat-data-stores">Data stores</a>`;
    const tiles = integrations
        .map((item) => `<div id="mixid_${item.id}" data-ref="item"><div class="integration"></div></div>`)
        .join('');

    document.body.innerHTML = `
    <button id="dropdownMenuLink" class="integration-popper-button"></button>
    <div id="integration-popper" data-ref="mobilecontrols">${filters}</div>
    <div class="controls" data-ref="controls">${filters}</div>
    <input data-ref="search" />
    <div data-ref="container">${tiles}</div>`;
};

describe('Integrations search', () => {
    let mixer;

    beforeEach(() => {
        jest.useFakeTimers();
        window.history.replaceState(null, '', '/integrations/');
        window.integrations = integrations.map((item) => ({ ...item }));
        window.DD_LOGS = { logger: { log: jest.fn() } };
        window.hj = jest.fn();
        window.matchMedia = jest.fn(() => ({ matches: false }));
        mixer = { dataset: jest.fn(() => Promise.resolve()) };
        mixitup.mockReset();
        mixitup.mockReturnValue(mixer);
        renderPage();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('lets MixItUp reorder without its per-tile animation', () => {
        initializeIntegrations();

        const config = mixitup.mock.calls[0][1];
        expect(config.animation.enable).toBe(false);
    });

    it('reorders and dims tiles after the debounced search runs', () => {
        initializeIntegrations();

        const search = document.querySelector('[data-ref="search"]');
        search.value = 'Redis';
        search.dispatchEvent(new Event('input'));

        expect(mixer.dataset).not.toHaveBeenCalled();
        jest.advanceTimersByTime(400);

        expect(mixer.dataset).toHaveBeenCalledTimes(1);
        expect(mixer.dataset.mock.calls[0][0].map((item) => item.id)).toEqual([0, 1, 2]);
        expect(document.querySelector('#mixid_0 .integration').classList.contains('dimmer')).toBe(false);
        expect(document.querySelector('#mixid_1 .integration').classList.contains('dimmer')).toBe(true);
        expect(window.location.search).toBe('?q=redis');
    });

    it('slides only the tiles that are on screen before or after the reorder', async () => {
        // Tile positions before and after the reorder; the viewport is 0-768px tall.
        const positions = {
            mixid_0: [
                { top: 300, left: 0 },
                { top: 0, left: 0 }
            ], // on screen, moves
            mixid_1: [
                { top: 5000, left: 0 },
                { top: 6000, left: 0 }
            ], // off screen, moves
            mixid_2: [
                { top: 0, left: 300 },
                { top: 0, left: 300 }
            ] // on screen, stays
        };
        let phase = 0;
        Object.keys(positions).forEach((id) => {
            document.getElementById(id).getBoundingClientRect = () => {
                const { top, left } = positions[id][phase];
                return { top, left, bottom: top + 160, right: left + 210 };
            };
        });
        mixer.dataset.mockImplementation(() => {
            phase = 1;
            return Promise.resolve();
        });
        initializeIntegrations();

        const search = document.querySelector('[data-ref="search"]');
        search.value = 'redis';
        search.dispatchEvent(new Event('input'));
        jest.advanceTimersByTime(400);
        await Promise.resolve();

        expect(document.getElementById('mixid_0').style.transition).toContain('transform');
        expect(document.getElementById('mixid_1').style.transition).toBe('');
        expect(document.getElementById('mixid_2').style.transition).toBe('');

        jest.advanceTimersByTime(150);
        expect(document.getElementById('mixid_0').style.transition).toBe('');
    });
});
