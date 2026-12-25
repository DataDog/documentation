/* eslint import/no-unresolved: 0 */
import { getConfig } from '../helpers/getConfig';
const { env, branch } = document.documentElement.dataset;
const lang = document.documentElement.lang || 'en';

const Config = getConfig(env);

const generateRumDeviceId = () => Math.floor(Math.random() * 2 ** 53).toString(36);

const getRumDeviceId = () => {
    const matches = /_dd_device_id=(\w+)/.exec(document.cookie);
    return matches ? matches[1] : generateRumDeviceId();
};

// Temporary solution attributing website page views w. dd app user
const setRumDeviceId = () => {
    const deviceId = getRumDeviceId();
    const domain = window.location.hostname.split('.').slice(-2).join('.');
    const maxAge = 60 * 60 * 24 * 365;

    document.cookie = `_dd_device_id=${deviceId}; Domain=.${domain}; Max-Age=${maxAge}; Path=/; SameSite=None; Secure; Partitioned`;

    window.DD_RUM.setUserProperty('device_id', deviceId);
};

const intakeProxy = IA_SUBDOMAIN
    ? ({ path, parameters }) => `https://${IA_SUBDOMAIN}.datadoghq.com${path}?${parameters}`
    : undefined;

if (window.DD_RUM) {
    if (env === 'preview' || env === 'live') {
        window.DD_RUM.init({
            applicationId: Config.ddApplicationId,
            clientToken: Config.ddClientToken,
            env,
            service: 'docs',
            version: CI_COMMIT_SHORT_SHA,
            trackUserInteractions: true,
            enableExperimentalFeatures: ['zero_lcp_telemetry', 'feature_flags', 'agent_assistance'],
            sessionSampleRate: 100,
            sessionReplaySampleRate: 50,
            trackResources: true,
            trackLongTasks: true,
            defaultPrivacyLevel: 'mask-user-input',
            allowedTracingUrls: [window.location.origin],
            traceContextInjection: 'all',
            proxy: intakeProxy
        });

        window.DD_RUM.startSessionReplayRecording();

        window.DD_RUM.setGlobalContextProperty('stack', 'hugo');

        if (branch) {
            window.DD_RUM.setGlobalContextProperty('branch', branch);
        }

        if (env === 'live') {
            setRumDeviceId();
        }
    }
}

if (window.DD_LOGS) {
    // init browser logs
    window.DD_LOGS.init({
        clientToken: Config.ddClientToken,
        forwardErrorsToLogs: true,
        forwardConsoleLogs: ['error'],
        env,
        service: 'docs',
        version: CI_COMMIT_SHORT_SHA,
        proxy: intakeProxy
    });

    // global context
    window.DD_LOGS.setGlobalContextProperty('host', window.location.host);
    window.DD_LOGS.setGlobalContextProperty('referrer', document.referrer);
    window.DD_LOGS.setGlobalContextProperty('lang', lang);
    window.DD_LOGS.setGlobalContextProperty('stack', 'hugo');

    if (branch) {
        window.DD_LOGS.setGlobalContextProperty('branch', branch);
    }

    // Locally log to console
    window.DD_LOGS.logger.setHandler(Config.loggingHandler);
}

const handleCdocsCustomRumAction = () => {
    const filterSelectorMenu = document.querySelector('.filter-selector-menu');

    if (filterSelectorMenu) {
        const filterButtons = filterSelectorMenu.querySelectorAll('.cdoc-filter__option');

        for (const button of filterButtons) {
            button.addEventListener('click', (e) => {
                window.DD_RUM.addAction('cdocs_filter_button_clicked', {
                    filter: e.target.dataset.filterId,
                    option: e.target.dataset.optionId
                });
            });
        }
    }
};

const handleHomepageEnablementBannerViewSessions = () => {
    /**
     * Tracks the view sessions button in Datadog RUM.
     */
    const enablementBanner = document.querySelector('.home-enablement-banner');
    if (enablementBanner) {
        const viewSessionsButton = enablementBanner.querySelector('a[data-dd-action-name="homepage-enablement-banner-view-sessions"]');
        if (viewSessionsButton) {
            viewSessionsButton.addEventListener('click', () => {
                window.DD_RUM.addAction('enablement_sessions_banner_cta_clicked', {
                    button_text: viewSessionsButton.textContent,
                });
            });
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    if (window.clientFiltersManager) {
        handleCdocsCustomRumAction();
        clientFiltersManager.registerHook('afterRerender', handleCdocsCustomRumAction);

        clientFiltersManager.registerHook('afterReveal', () => {
            window.DD_RUM.addAction('cdocs_page_revealed', {});
        });
        clientFiltersManager.registerHook('afterRerender', () => {
            window.DD_RUM.addAction('cdocs_page_rerendered', {});
        });
    }
    handleHomepageEnablementBannerViewSessions();
});
