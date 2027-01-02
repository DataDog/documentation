import {
    SEARCH_DOCS_TOOL_NAME,
    createDocsSearchWebMcpTool,
    registerDocsSearchWebMcpTool,
    resetDocsSearchWebMcpRegistration
} from '../components/instantsearch/webmcpSearchTool';

describe('WebMCP search_docs tool', () => {
    const originalModelContext = Object.getOwnPropertyDescriptor(document, 'modelContext');
    const originalDdRum = window.DD_RUM;
    const originalSynthetics = window._DATADOG_SYNTHETICS_BROWSER;

    afterEach(() => {
        resetDocsSearchWebMcpRegistration();
        if (originalModelContext) {
            Object.defineProperty(document, 'modelContext', originalModelContext);
        } else {
            delete document.modelContext;
        }
        window.DD_RUM = originalDdRum;
        window._DATADOG_SYNTHETICS_BROWSER = originalSynthetics;
    });

    it('registers search_docs once on document.modelContext and awaits async registration', () => {
        const registrationPromise = Promise.resolve();
        const registerTool = jest.fn(() => registrationPromise);
        const waitForToolsUntil = jest.fn();
        Object.defineProperty(document, 'modelContext', {
            value: { registerTool, waitForToolsUntil },
            configurable: true,
            writable: true
        });

        const options = {
            searchClient: { search: jest.fn() },
            indexName: 'docs_alias',
            getBasePath: () => '/',
            getLanguage: () => 'en'
        };

        expect(registerDocsSearchWebMcpTool(options)).toBe(true);
        expect(registerDocsSearchWebMcpTool(options)).toBe(false);
        expect(registerTool).toHaveBeenCalledTimes(1);
        expect(registerTool.mock.calls[0][0].name).toBe(SEARCH_DOCS_TOOL_NAME);
        expect(registerTool.mock.calls[0][0].annotations).toEqual({
            readOnlyHint: true,
            consequentialHint: false,
            idempotentHint: true,
            untrustedContentHint: true
        });
        expect(waitForToolsUntil).toHaveBeenCalledTimes(1);
    });

    it('executes Typesense search, formats preview-aware URLs, and logs RUM action with intent', async () => {
        const search = jest.fn().mockResolvedValue({
            results: [
                {
                    nbHits: 42,
                    hits: [
                        {
                            title: 'RUM Browser Monitoring',
                            section_header: 'Setup',
                            category: 'Documentation',
                            language: 'en',
                            relpermalink: '/real_user_monitoring/browser/#setup',
                            content: '  Install   the Browser RUM SDK to monitor user sessions.  '
                        }
                    ]
                }
            ]
        });
        const addAction = jest.fn();
        window.DD_RUM = { addAction };
        window._DATADOG_SYNTHETICS_BROWSER = undefined;

        const tool = createDocsSearchWebMcpTool({
            searchClient: { search },
            indexName: 'docs_alias',
            getBasePath: () => '/dd/preview-branch/',
            getLanguage: () => 'en'
        });

        const result = await tool.execute({
            query: '  RUM   session replay ',
            intent: 'configure session replay sampling',
            limit: 3
        });

        expect(search).toHaveBeenCalledWith([
            {
                indexName: 'docs_alias',
                params: {
                    query: 'RUM session replay',
                    hitsPerPage: 3,
                    filters: 'language: en',
                    distinct: 1
                }
            }
        ]);
        expect(result).toEqual({
            query: 'RUM session replay',
            totalHits: 42,
            results: [
                {
                    title: 'RUM Browser Monitoring',
                    section: 'Setup',
                    category: 'Documentation',
                    url: `${window.location.origin}/dd/preview-branch/real_user_monitoring/browser/#setup`,
                    snippet: 'Install the Browser RUM SDK to monitor user sessions.'
                }
            ]
        });
        expect(addAction).toHaveBeenCalledWith('webmcp_search_docs', {
            query: 'rum session replay',
            intent: 'configure session replay sampling',
            results_count: 1,
            total_hits: 42,
            page: window.location.pathname,
            lang: 'en'
        });
    });

    it('rejects empty queries and handles search client errors gracefully', async () => {
        const search = jest.fn().mockRejectedValue(new Error('network error'));
        const tool = createDocsSearchWebMcpTool({
            searchClient: { search },
            indexName: 'docs_alias',
            getBasePath: () => '/',
            getLanguage: () => 'en'
        });

        await expect(tool.execute({ query: '   ' })).resolves.toEqual({
            error: 'Missing or empty required field: query.'
        });
        expect(search).not.toHaveBeenCalled();

        await expect(tool.execute({ query: 'logs' })).resolves.toEqual({
            error: 'Documentation search failed. Please try again.'
        });
    });
});
