/* eslint-disable no-underscore-dangle */
import Mousetrap from 'mousetrap';
import mixitup from 'mixitup';
import { updateQueryParameter, deleteQueryParameter, getQueryParameterByName } from '../helpers/browser';
import { scrollTop } from '../helpers/scrollTop';
import { triggerEvent } from '../helpers/triggerEvent';

export function initializeIntegrations() {
    let finderState = 0; // closed
    let popupClosed = true;
    const container = document.querySelector('[data-ref="container"]');

    // Early return if container doesn't exist to avoid unnecessary processing
    if (!container) return;

    // Cache Safari detection - this is used multiple times
    const isSafari = navigator.userAgent.indexOf('Safari') !== -1 && navigator.userAgent.indexOf('Chrome') === -1;
    
    // Cache DOM elements
    const ref = document.querySelector('.integration-popper-button');
    const pop = document.getElementById('integration-popper');
    const mobileDropDown = document.querySelector('#dropdownMenuLink');
    const controls = document.querySelector('[data-ref="controls"]');
    const mobilecontrols = document.querySelector('[data-ref="mobilecontrols"]');
    const search = document.querySelector('[data-ref="search"]');
    const items = window.integrations;
    
    // Create a Map for faster DOM element lookups
    const domElements = new Map();
    
    // Pre-process integrations data
    if (items && items.length) {
        items.forEach(item => {
            if (item.name) item.nameLower = item.name.toLowerCase();
            if (item.public_title) item.publicTitleLower = item.public_title.toLowerCase();
        });
    }

    window.addEventListener('focus', () => {
        if (finderState && container) {
            container.classList.remove('find');
            finderState = 0;
        }
    });

    Mousetrap.bind(['command+f', 'control+f'], function () {
        if (!finderState && container) {
            container.classList.add('find');
            finderState = 1;
        }
    });

    if (ref && pop) {
        ref.addEventListener('click', function () {
            pop.style.display = pop.style.display === 'none' ? 'block' : 'none';
            return false;
        });
    }

    const filters = controls ? controls.querySelectorAll('[data-ref="filter"]') : null;
    const mobilefilters = mobilecontrols ? mobilecontrols.querySelectorAll('[data-ref="filter"]') : null;

    const config = {
        animation: {
            // MixItUp's animated path measures and moves every tile, forcing a layout per
            // tile. With ~1000 tiles that blocks the main thread for seconds (INP).
            // MixItUp only reorders; slideVisibleTiles() animates the tiles in view.
            enable: false
        },
        selectors: {
            target: '[data-ref="item"]' // Query targets with an attribute selector to keep our JS and styling classes separate
        },
        load: {
            dataset: items // As we have pre-rendered targets, we must "prime" MixItUp with their underlying data
        },
        data: {
            uidKey: 'id' // Our data model must have a unique id. In this case, its key is 'id'
        }
    };

    const mixer = mixitup(container, config);

    const SLIDE_DURATION = 150;
    let slideId = 0;
    const animateTiles = () =>
        window.innerWidth > 575 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Read every tile's position in one batch (a single layout).
    function getTileRects() {
        const rects = new Map();
        for (let i = 0; i < window.integrations.length; i++) {
            const el = getDomElement(window.integrations[i].id);
            if (el) rects.set(el, el.getBoundingClientRect());
        }
        return rects;
    }

    // FLIP-animate only the tiles that are on screen before or after the reorder.
    // Off-screen tiles move without animation, so the cost doesn't grow with the
    // total number of tiles.
    function slideVisibleTiles(firstRects) {
        const viewportHeight = window.innerHeight;
        const isOnScreen = (rect) => rect.bottom > 0 && rect.top < viewportHeight;
        const moves = [];
        slideId += 1;
        const currentSlide = slideId;

        // Read phase: reset any in-flight slides, then measure in one batch.
        firstRects.forEach((first, el) => {
            if (el.style.transform) {
                el.style.transition = '';
                el.style.transform = '';
            }
        });
        firstRects.forEach((first, el) => {
            const last = el.getBoundingClientRect();
            const dx = first.left - last.left;
            const dy = first.top - last.top;
            if ((dx || dy) && (isOnScreen(first) || isOnScreen(last))) {
                moves.push({ el, dx, dy });
            }
        });

        if (!moves.length) return;

        // Write phase: invert, flush styles once, then play.
        moves.forEach(({ el, dx, dy }) => {
            el.style.transform = `translate(${dx}px, ${dy}px)`;
        });
        window.getComputedStyle(moves[0].el).transform; // eslint-disable-line no-unused-expressions
        moves.forEach(({ el }) => {
            el.style.transition = `transform ${SLIDE_DURATION}ms ease`;
            el.style.transform = '';
        });
        setTimeout(() => {
            if (currentSlide !== slideId) return;
            moves.forEach(({ el }) => {
                el.style.transition = '';
            });
        }, SLIDE_DURATION);
    }

    // Helper function to get DOM element with caching
    function getDomElement(id) {
        if (!domElements.has(id)) {
            domElements.set(id, document.getElementById(`mixid_${id}`));
        }
        return domElements.get(id);
    }

    controls.addEventListener('click', function (e) {
        handleButtonClick(e.target, filters);

        if (e.target.dataset.filter && e.target.dataset.filter !== 'all') {
            deleteQueryParameter('q');
        }

        // trigger same active on mobile
        const mobileBtn = controls.querySelector(`[data-filter="${e.target.getAttribute('data-filter')}"]`);
        activateButton(mobileBtn, mobilefilters);
    });

    mobilecontrols.addEventListener('click', function (e) {
        e.stopPropagation();
        handleButtonClick(e.target, mobilefilters);

        // trigger same active on desktop
        const desktopBtn = controls.querySelector(`[data-filter="${e.target.getAttribute('data-filter')}"]`);

        activateButton(desktopBtn, filters);

        pop.style.display = 'none';
        scrollTop(window, 0);
    });

    let searchTimer;

    search.addEventListener('input', function (e) {
        const allBtn = controls.querySelector('[data-filter="all"]');

        // search only executes after user is finished typing
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
            const searchValue = e.target.value.toLowerCase();
            activateButton(allBtn, filters);
            updateData(searchValue, true);

            if (window.location.hash && window.location.hash !== 'all') {
                window.location.hash = '#all';
            }

            updateQueryParameter('q', searchValue);

            if (searchValue.length > 0 && window._DATADOG_SYNTHETICS_BROWSER === undefined) {
                window.DD_LOGS.logger.log(
                    'Integrations Search',
                    {
                        browser: {
                            integrations: {
                                search: searchValue
                            }
                        }
                    },
                    'info'
                );
            }
        }, 400);
    });

    function activateButton(activeButton, siblings) {
        if (activeButton && siblings) {
            for (let i = 0; i < siblings.length; i++) {
                const button = siblings[i];
                button.classList[button === activeButton ? 'add' : 'remove']('active');
            }
            mobileDropDown.textContent = activeButton.textContent;
        }
    }

    function handleButtonClick(button, catFilters) {
        // clear the search input
        search.value = '';
        // If button is already active, or an operation is in progress, ignore the click
        if (button.classList.contains('active') || !button.getAttribute('data-filter')) return;

        const filter = button.getAttribute('data-filter');
        if (window._DATADOG_SYNTHETICS_BROWSER === undefined) {
            window.DD_LOGS.logger.log(
                'Integrations category selected',
                { browser: { integrations: { category: button.innerText } } },
                'info'
            );
        }
        activateButton(button, catFilters);
        updateData(filter, false);

        if (window.history.pushState) {
            const href = button.getAttribute('href');
            window.history.pushState(null, document.title, href);
        }
    }

    // Shared function to check for matches - reduces code duplication
    function checkMatches(item, filter, filterWords, isSearch) {
        // Use pre-processed lowercase values
        const name = item.nameLower || '';
        const publicTitle = item.publicTitleLower || '';

        // Check for exact matches first (only full query match, not individual words)
        const hasExactMatch = isSearch && (
            name === filter ||
            publicTitle === filter
        );

        // Calculate match score - count how many search terms match
        let matchScore = 0;
        if (isSearch) {
            for (const word of filterWords) {
                if (name.includes(word) || publicTitle.includes(word)) {
                    matchScore++;
                }
            }
        } else {
            // For category filters, check tags
            for (const word of filterWords) {
                if (item.tags && item.tags.indexOf(word.substr(1)) !== -1) {
                    matchScore++;
                }
            }
        }

        const hasPartialMatch = matchScore > 0;

        return { hasExactMatch, hasPartialMatch, matchScore };
    }

    function updateData(filter, isSearch) {
        const exactMatches = [];
        const partialMatches = [];
        const hide = [];
        const filterWords = filter.split(/\s+/);
        const isAllFilter = filter === 'all' || filter === '#all' || (isSearch && !filter);
        const firstRects = animateTiles() ? getTileRects() : null;

        // Process all items in a single loop
        for (let i = 0; i < window.integrations.length; i++) {
            const item = window.integrations[i];
            const domitem = getDomElement(item.id);
            const int = domitem.querySelector('.integration');

            if (isAllFilter) {
                if (!isSafari) {
                    int.classList.remove('dimmer');
                }
                exactMatches.push(item);
                continue;
            }

            const { hasExactMatch, hasPartialMatch, matchScore } = checkMatches(item, filter, filterWords, isSearch);

            if (hasExactMatch) {
                if (!isSafari) {
                    int.classList.remove('dimmer');
                }
                exactMatches.push(item);
            } else if (hasPartialMatch) {
                if (!isSafari) {
                    int.classList.remove('dimmer');
                }
                // Store match score with the item for sorting
                partialMatches.push({ item, matchScore });
            } else {
                if (!isSafari) {
                    int.classList.add('dimmer');
                }
                hide.push(item);
            }
        }

        // Sort partial matches by:
        // 1. Non-marketplace (native) integrations first
        // 2. Match score (highest first)
        // 3. Marketplace integrations last
        partialMatches.sort((a, b) => {
            // Prioritize non-marketplace over marketplace
            if (a.item.is_marketplace !== b.item.is_marketplace) {
                return a.item.is_marketplace ? 1 : -1;
            }
            // Within same marketplace status, sort by match score
            return b.matchScore - a.matchScore;
        });
        const sortedPartialMatches = partialMatches.map(m => m.item);

        // Sort exact matches the same way (non-marketplace first)
        exactMatches.sort((a, b) => {
            if (a.is_marketplace !== b.is_marketplace) {
                return a.is_marketplace ? 1 : -1;
            }
            return 0;
        });

        // Combine exact matches first, then sorted partial matches, then hidden items
        const show = [...exactMatches, ...sortedPartialMatches];
        const mixerItems = [...show, ...hide];
        
        mixer.dataset(mixerItems).then(function () {
            if (isSafari) {
                for (let i = 0; i < window.integrations.length; i++) {
                    const item = window.integrations[i];
                    const domitem = getDomElement(item.id);
                    const int = domitem.querySelector('.integration');
                    
                    if (isAllFilter) {
                        int.classList.remove('dimmer');
                    } else {
                        const { hasExactMatch, hasPartialMatch, matchScore } = checkMatches(item, filter, filterWords, isSearch);

                        if (hasExactMatch || hasPartialMatch) {
                            int.classList.remove('dimmer');
                        } else {
                            int.classList.add('dimmer');
                        }
                    }
                }
            }

            if (firstRects) slideVisibleTiles(firstRects);
        });

        // if no integrations are found, trigger hotjar popup
        if (!show.length && popupClosed) {
            window.hj('trigger', 'dd_integrations_poll');
            popupClosed = false;
        }
    }

    // Handle search query param filtering on page load.
    const handleQueryParamFilter = () => {
        const searchQueryParameter = getQueryParameterByName('q', window.location.href);

        if (searchQueryParameter) {
            // Search query parameter should take priority if both param & category hash are present in URL.
            if (window.location.hash) {
                window.location.hash = '#all';
            }

            updateData(searchQueryParameter, true);

            search.value = searchQueryParameter;

            if (window._DATADOG_SYNTHETICS_BROWSER === undefined) {
                window.DD_LOGS.logger.log(
                    'Integrations Search',
                    {
                        browser: {
                            integrations: {
                                search: searchQueryParameter.toLowerCase()
                            }
                        }
                    },
                    'info'
                );
            }
        }
    };

    // Set controls the active controls on startup
    activateButton(controls.querySelector('[data-filter="all"]'), filters);
    activateButton(mobilecontrols.querySelector('[data-filter="all"]'), mobilefilters);

    handleQueryParamFilter();

    window.addEventListener('hashchange', () => {
        let currentCat = '';
        if (window.location.href.indexOf('#') > -1) {
            currentCat = window.location.href.substring(window.location.href.indexOf('#'));
        }
        const currentSelected = document.querySelector('.controls .active')?.getAttribute('href');

        if (currentCat && currentSelected) {
            if (currentCat !== currentSelected) {
                document.querySelector(`a[href="${currentCat}"]`)?.click();
            }
        }
        if (currentCat === '') {
            activateButton(controls.querySelector('[data-filter="all"]'), filters);
            activateButton(mobilecontrols.querySelector('[data-filter="all"]'), mobilefilters);
            updateData('all', false);
        }
    });

    if (window.location.href.indexOf('#') > -1) {
        triggerEvent(window, 'hashchange');
    }

    // Use event delegation for hover effects instead of attaching to each tile
    const integrationRows = document.querySelectorAll('.integration-row');
    integrationRows.forEach(row => {
        row.addEventListener('mouseover', (e) => {
            const integration = e.target.closest('.integration');
            if (integration) {
                integration.classList.remove('hover');
                if (window.innerWidth >= 576) {
                    integration.classList.add('hover');
                }
            }
        });
        
        row.addEventListener('mouseout', (e) => {
            const integration = e.target.closest('.integration');
            if (integration) {
                integration.classList.remove('hover');
            }
        });
    });
}
