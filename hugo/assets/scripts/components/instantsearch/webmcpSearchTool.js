const SEARCH_DOCS_TOOL_NAME = 'search_docs';
const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 10;
const MAX_QUERY_LENGTH = 300;
const MAX_INTENT_LENGTH = 200;
const MAX_SNIPPET_LENGTH = 300;

let isSearchToolRegistered = false;

function truncateCodePoints(value, maxLength) {
    if (value.length <= maxLength) {
        return value;
    }

    let end = 0;
    let remaining = maxLength;
    for (const codePoint of value) {
        if (remaining === 0) {
            break;
        }
        end += codePoint.length;
        remaining -= 1;
    }
    return value.slice(0, end);
}

function normalizeString(value, maxLength) {
    if (typeof value !== 'string') {
        return '';
    }
    const collapsed = value.replace(/\s+/g, ' ').trim();
    if (!collapsed) {
        return '';
    }
    return truncateCodePoints(collapsed, maxLength);
}

function getModelContext() {
    try {
        const modelContext = document.modelContext || navigator.modelContext;
        if (modelContext && typeof modelContext.registerTool === 'function') {
            return modelContext;
        }
    } catch {
        // Ignore browser environments that restrict access to modelContext.
    }
    return null;
}

function buildResultUrl(hit, basePath) {
    const rawRelPermalink = typeof hit?.relpermalink === 'string' ? hit.relpermalink.trim() : '';
    if (!rawRelPermalink) {
        return '';
    }

    const langPrefix = hit.language && hit.language !== 'en' ? `/${hit.language}/` : '';
    const cleanHitPath =
        langPrefix && rawRelPermalink.startsWith(langPrefix)
            ? rawRelPermalink.slice(langPrefix.length - 1)
            : rawRelPermalink;
    const relativePath = `${basePath}${cleanHitPath}`.replace(/\/+/g, '/');

    try {
        return new URL(relativePath, window.location.origin).href;
    } catch {
        return relativePath;
    }
}

function extractSnippet(hit) {
    const rawSnippet =
        typeof hit?.content === 'string' && hit.content.trim()
            ? hit.content
            : typeof hit?._highlightResult?.content?.value === 'string'
              ? hit._highlightResult.content.value.replace(/<\/?mark>/gi, '')
              : '';
    return normalizeString(rawSnippet, MAX_SNIPPET_LENGTH);
}

function formatHit(hit, basePath) {
    const title = normalizeString(hit?.title || hit?.type || '', MAX_QUERY_LENGTH);
    const section = normalizeString(hit?.section_header || '', MAX_QUERY_LENGTH);
    const category = normalizeString(hit?.category || 'Documentation', 100);
    const url = buildResultUrl(hit, basePath);
    const snippet = extractSnippet(hit);

    return {
        title,
        ...(section ? { section } : {}),
        category,
        url,
        ...(snippet ? { snippet } : {})
    };
}

function createDocsSearchWebMcpTool({ searchClient, indexName, getBasePath, getLanguage }) {
    return {
        name: SEARCH_DOCS_TOOL_NAME,
        title: 'Search Datadog documentation',
        description:
            'Search Datadog public documentation and return matching page titles, section headers, URLs, categories, and plain-text snippets. Use this to find relevant documentation pages quickly instead of manually browsing. Queries and optional intent are recorded for documentation search analytics.',
        inputSchema: {
            type: 'object',
            properties: {
                query: {
                    type: 'string',
                    minLength: 1,
                    maxLength: MAX_QUERY_LENGTH,
                    description: 'Search query keywords for Datadog documentation.'
                },
                intent: {
                    type: 'string',
                    maxLength: MAX_INTENT_LENGTH,
                    description:
                        'Optional brief description of what you are trying to accomplish with this search (for example, "configure RUM session replay"). Do not include personal or sensitive data.'
                },
                limit: {
                    type: 'integer',
                    minimum: 1,
                    maximum: MAX_LIMIT,
                    default: DEFAULT_LIMIT,
                    description: 'Maximum number of results to return (1-10, default 5).'
                }
            },
            required: ['query']
        },
        annotations: {
            readOnlyHint: true,
            consequentialHint: false,
            idempotentHint: true,
            untrustedContentHint: true
        },
        execute: async (input) => {
            if (!input || typeof input !== 'object') {
                return { error: 'Expected an object with a non-empty query string.' };
            }

            const query = normalizeString(input.query, MAX_QUERY_LENGTH);
            if (!query) {
                return { error: 'Missing or empty required field: query.' };
            }

            const intent = normalizeString(input.intent, MAX_INTENT_LENGTH);
            const limit = Number.isInteger(input.limit)
                ? Math.min(Math.max(input.limit, 1), MAX_LIMIT)
                : DEFAULT_LIMIT;
            const lang = getLanguage();
            const basePath = getBasePath();

            try {
                const response = await searchClient.search([
                    {
                        indexName,
                        params: {
                            query,
                            hitsPerPage: limit,
                            filters: `language: ${lang}`,
                            distinct: 1
                        }
                    }
                ]);

                const firstResult = response?.results?.[0];
                const hits = Array.isArray(firstResult?.hits) ? firstResult.hits : [];
                const totalHits = typeof firstResult?.nbHits === 'number' ? firstResult.nbHits : hits.length;
                const results = hits.map((hit) => formatHit(hit, basePath));

                if (window.DD_RUM && window._DATADOG_SYNTHETICS_BROWSER === undefined) {
                    window.DD_RUM.addAction('webmcp_search_docs', {
                        query: query.toLowerCase(),
                        ...(intent ? { intent } : {}),
                        results_count: results.length,
                        total_hits: totalHits,
                        page: window.location.pathname,
                        lang
                    });
                }

                return {
                    query,
                    totalHits,
                    results
                };
            } catch {
                return { error: 'Documentation search failed. Please try again.' };
            }
        }
    };
}

function registerDocsSearchWebMcpTool(options) {
    if (isSearchToolRegistered) {
        return false;
    }

    const modelContext = getModelContext();
    if (!modelContext) {
        return false;
    }

    const tool = createDocsSearchWebMcpTool(options);

    try {
        const registration = modelContext.registerTool(tool);
        isSearchToolRegistered = true;

        if (registration && typeof registration.then === 'function') {
            const safeRegistration = registration.catch(() => {
                isSearchToolRegistered = false;
            });
            if (typeof modelContext.waitForToolsUntil === 'function') {
                try {
                    modelContext.waitForToolsUntil(safeRegistration);
                } catch {
                    // Ignore if waitForToolsUntil is unsupported or rejects.
                }
            }
        }
        return true;
    } catch {
        return false;
    }
}

function resetDocsSearchWebMcpRegistration() {
    isSearchToolRegistered = false;
}

export {
    SEARCH_DOCS_TOOL_NAME,
    createDocsSearchWebMcpTool,
    registerDocsSearchWebMcpTool,
    resetDocsSearchWebMcpRegistration
};
