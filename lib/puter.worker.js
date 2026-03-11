// Roomify API Worker - Complete Version
// This worker handles project save/list/get operations

const PROJECT_PREFIX = 'roomify_project_';

// Helper function for JSON error responses
const jsonError = (status, message, extra = {}) => {
    return new Response(JSON.stringify({ error: message, ...extra }), {
        status,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        }
    });
};

// Helper function for JSON success responses
const jsonSuccess = (data, status = 200) => {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        }
    });
};

// Get user ID from Puter auth
const getUserId = async (userPuter) => {
    try {
        const user = await userPuter.auth.getUser();
        return user?.uuid || null;
    } catch {
        return null;
    }
};

// Default root route - MUST have this for Index URL
router.get('/', async () => {
    return jsonSuccess({
        status: 'ok',
        service: 'Roomify API',
        version: '1.0.0',
        endpoints: [
            'POST /api/projects/save',
            'GET /api/projects/list',
            'GET /api/projects/get?id=xxx'
        ]
    });
});

// Health check endpoint
router.get('/health', async () => {
    return jsonSuccess({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Save project endpoint
router.post('/api/projects/save', async ({ request, user }) => {
    try {
        const userPuter = user?.puter;

        if (!userPuter) {
            return jsonError(401, 'Authentication failed');
        }

        const body = await request.json().catch(() => null);
        const project = body?.project;

        if (!project?.id || !project?.sourceImage) {
            return jsonError(400, 'Project ID and source image are required');
        }

        const userId = await getUserId(userPuter);
        if (!userId) {
            return jsonError(401, 'Authentication failed');
        }

        const payload = {
            ...project,
            userId,
            updatedAt: new Date().toISOString(),
        };

        const key = `${PROJECT_PREFIX}${project.id}`;
        await userPuter.kv.set(key, payload);

        return jsonSuccess({ saved: true, id: project.id, project: payload });
    } catch (e) {
        console.error('Save project error:', e);
        return jsonError(500, 'Failed to save project', { message: e?.message || 'Unknown error' });
    }
});

// List projects endpoint
router.get('/api/projects/list', async ({ user }) => {
    try {
        const userPuter = user?.puter;
        if (!userPuter) {
            return jsonError(401, 'Authentication failed');
        }

        const userId = await getUserId(userPuter);
        if (!userId) {
            return jsonError(401, 'Authentication failed');
        }

        const projects = (await userPuter.kv.list(PROJECT_PREFIX, true))
            .map(({ value }) => ({ ...value, isPublic: true }));

        return jsonSuccess({ projects });
    } catch (e) {
        console.error('List projects error:', e);
        return jsonError(500, 'Failed to list projects', { message: e?.message || 'Unknown error' });
    }
});

// Get single project endpoint
router.get('/api/projects/get', async ({ request, user }) => {
    try {
        const userPuter = user?.puter;
        if (!userPuter) {
            return jsonError(401, 'Authentication failed');
        }

        const userId = await getUserId(userPuter);
        if (!userId) {
            return jsonError(401, 'Authentication failed');
        }

        const url = new URL(request.url);
        const id = url.searchParams.get('id');

        if (!id) {
            return jsonError(400, 'Project ID is required');
        }

        const key = `${PROJECT_PREFIX}${id}`;
        const project = await userPuter.kv.get(key);

        if (!project) {
            return jsonError(404, 'Project not found');
        }

        return jsonSuccess({ project });
    } catch (e) {
        console.error('Get project error:', e);
        return jsonError(500, 'Failed to get project', { message: e?.message || 'Unknown error' });
    }
});

// Handle OPTIONS for CORS preflight
router.options('*', async () => {
    return new Response(null, {
        status: 204,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        }
    });
});

console.log('Roomify Worker loaded successfully');
