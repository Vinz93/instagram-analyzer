import { FastifyInstance } from 'fastify';

// In-memory storage for templates (will be replaced with localStorage on frontend)
const templates: Map<string, {
  id: string;
  name: string;
  content: string;
  category: string;
  variables: string[];
  createdAt: string;
  updatedAt: string;
}> = new Map();

export async function templateRoutes(fastify: FastifyInstance) {
  // Get all response templates
  fastify.get('/', {
    schema: {
      description: 'Get all response templates',
      tags: ['Templates'],
      querystring: {
        type: 'object',
        properties: {
          category: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            templates: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                  content: { type: 'string' },
                  category: { type: 'string' },
                  variables: { type: 'array', items: { type: 'string' } },
                  createdAt: { type: 'string' },
                  updatedAt: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
  }, async (request) => {
    const { category } = request.query as { category?: string };
    
    let result = Array.from(templates.values());
    if (category) {
      result = result.filter((t) => t.category === category);
    }
    
    return { templates: result };
  });

  // Create a new template
  fastify.post('/', {
    schema: {
      description: 'Create a new response template',
      tags: ['Templates'],
      body: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          content: { type: 'string' },
          category: { type: 'string' },
        },
        required: ['name', 'content'],
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            content: { type: 'string' },
            category: { type: 'string' },
            variables: { type: 'array', items: { type: 'string' } },
            createdAt: { type: 'string' },
            updatedAt: { type: 'string' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const { name, content, category } = request.body as {
      name: string;
      content: string;
      category?: string;
    };

    // Extract variables from content (format: {{variableName}})
    const variableRegex = /\{\{(\w+)\}\}/g;
    const variables: string[] = [];
    let match;
    while ((match = variableRegex.exec(content)) !== null) {
      if (!variables.includes(match[1])) {
        variables.push(match[1]);
      }
    }

    const now = new Date().toISOString();
    const template = {
      id: crypto.randomUUID(),
      name,
      content,
      category: category || 'general',
      variables,
      createdAt: now,
      updatedAt: now,
    };

    templates.set(template.id, template);

    return reply.status(201).send(template);
  });

  // Get a single template
  fastify.get('/:templateId', {
    schema: {
      description: 'Get a specific template',
      tags: ['Templates'],
      params: {
        type: 'object',
        properties: {
          templateId: { type: 'string' },
        },
        required: ['templateId'],
      },
    },
  }, async (request, reply) => {
    const { templateId } = request.params as { templateId: string };
    
    const template = templates.get(templateId);
    if (!template) {
      return reply.status(404).send({ error: 'Template not found' });
    }

    return template;
  });

  // Update a template
  fastify.patch('/:templateId', {
    schema: {
      description: 'Update a template',
      tags: ['Templates'],
      params: {
        type: 'object',
        properties: {
          templateId: { type: 'string' },
        },
        required: ['templateId'],
      },
      body: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          content: { type: 'string' },
          category: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const { templateId } = request.params as { templateId: string };
    const updates = request.body as Partial<{
      name: string;
      content: string;
      category: string;
    }>;

    const template = templates.get(templateId);
    if (!template) {
      return reply.status(404).send({ error: 'Template not found' });
    }

    // Update fields
    if (updates.name) template.name = updates.name;
    if (updates.category) template.category = updates.category;
    if (updates.content) {
      template.content = updates.content;
      // Re-extract variables
      const variableRegex = /\{\{(\w+)\}\}/g;
      const variables: string[] = [];
      let match;
      while ((match = variableRegex.exec(updates.content)) !== null) {
        if (!variables.includes(match[1])) {
          variables.push(match[1]);
        }
      }
      template.variables = variables;
    }
    template.updatedAt = new Date().toISOString();

    templates.set(templateId, template);

    return template;
  });

  // Delete a template
  fastify.delete('/:templateId', {
    schema: {
      description: 'Delete a template',
      tags: ['Templates'],
      params: {
        type: 'object',
        properties: {
          templateId: { type: 'string' },
        },
        required: ['templateId'],
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const { templateId } = request.params as { templateId: string };

    if (!templates.has(templateId)) {
      return reply.status(404).send({ error: 'Template not found' });
    }

    templates.delete(templateId);

    return { success: true };
  });

  // Apply a template with variables
  fastify.post('/:templateId/apply', {
    schema: {
      description: 'Apply a template with variable substitution',
      tags: ['Templates'],
      params: {
        type: 'object',
        properties: {
          templateId: { type: 'string' },
        },
        required: ['templateId'],
      },
      body: {
        type: 'object',
        properties: {
          variables: {
            type: 'object',
            additionalProperties: { type: 'string' },
          },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            result: { type: 'string' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const { templateId } = request.params as { templateId: string };
    const { variables } = request.body as { variables?: Record<string, string> };

    const template = templates.get(templateId);
    if (!template) {
      return reply.status(404).send({ error: 'Template not found' });
    }

    let result = template.content;
    if (variables) {
      for (const [key, value] of Object.entries(variables)) {
        result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
      }
    }

    return { result };
  });
}
