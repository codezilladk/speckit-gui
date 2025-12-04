/**
 * REST API routes for SpecKit GUI
 */

import { Router, Request, Response } from 'express';
import { asyncHandler, notFound, badRequest } from '../middleware/error.js';
import type { ArtifactService } from '../services/artifact.service.js';
import type { TerminalService } from '../services/terminal.service.js';
import type { TaskStatus, RegenerationCommand } from '../../shared/types.js';

export const apiRouter = Router();

// Get artifact service from app locals
function getArtifactService(req: Request): ArtifactService {
  return req.app.locals.artifactService as ArtifactService;
}

// Get terminal service from app locals
function getTerminalService(req: Request): TerminalService {
  return req.app.locals.terminalService as TerminalService;
}

// Health check
apiRouter.get(
  '/health',
  asyncHandler(async (_req: Request, res: Response) => {
    res.json({ status: 'ok', version: '0.1.0' });
  })
);

// Constitution
apiRouter.get(
  '/constitution',
  asyncHandler(async (req: Request, res: Response) => {
    const artifactService = getArtifactService(req);
    const constitution = await artifactService.getConstitution();
    res.json(constitution);
  })
);

apiRouter.put(
  '/constitution',
  asyncHandler(async (req: Request, res: Response) => {
    const { content } = req.body;
    if (typeof content !== 'string') {
      throw badRequest('Content is required and must be a string');
    }

    const artifactService = getArtifactService(req);
    await artifactService.saveArtifact('.specify/memory/constitution.md', content);
    const constitution = await artifactService.getConstitution();
    res.json(constitution);
  })
);

// Features
apiRouter.get(
  '/features',
  asyncHandler(async (req: Request, res: Response) => {
    const artifactService = getArtifactService(req);
    const features = await artifactService.listFeatures();
    res.json(features);
  })
);

apiRouter.get(
  '/features/:featureId',
  asyncHandler(async (req: Request, res: Response) => {
    const { featureId } = req.params;
    const artifactService = getArtifactService(req);
    const feature = await artifactService.getFeature(featureId);
    res.json(feature);
  })
);

// Spec artifact
apiRouter.get(
  '/features/:featureId/spec',
  asyncHandler(async (req: Request, res: Response) => {
    const { featureId } = req.params;
    const artifactService = getArtifactService(req);
    const artifact = await artifactService.getArtifact(featureId, 'spec');
    res.json(artifact);
  })
);

apiRouter.put(
  '/features/:featureId/spec',
  asyncHandler(async (req: Request, res: Response) => {
    const { featureId } = req.params;
    const { content } = req.body;
    if (typeof content !== 'string') {
      throw badRequest('Content is required and must be a string');
    }

    const artifactService = getArtifactService(req);
    await artifactService.saveArtifact(`specs/${featureId}/spec.md`, content);
    const artifact = await artifactService.getArtifact(featureId, 'spec');
    res.json(artifact);
  })
);

// Plan artifact
apiRouter.get(
  '/features/:featureId/plan',
  asyncHandler(async (req: Request, res: Response) => {
    const { featureId } = req.params;
    const artifactService = getArtifactService(req);
    const artifact = await artifactService.getArtifact(featureId, 'plan');
    res.json(artifact);
  })
);

apiRouter.put(
  '/features/:featureId/plan',
  asyncHandler(async (req: Request, res: Response) => {
    const { featureId } = req.params;
    const { content } = req.body;
    if (typeof content !== 'string') {
      throw badRequest('Content is required and must be a string');
    }

    const artifactService = getArtifactService(req);
    await artifactService.saveArtifact(`specs/${featureId}/plan.md`, content);
    const artifact = await artifactService.getArtifact(featureId, 'plan');
    res.json(artifact);
  })
);

// Tasks artifact
apiRouter.get(
  '/features/:featureId/tasks',
  asyncHandler(async (req: Request, res: Response) => {
    const { featureId } = req.params;
    const artifactService = getArtifactService(req);
    const artifact = await artifactService.getTasksArtifact(featureId);
    res.json(artifact);
  })
);

apiRouter.put(
  '/features/:featureId/tasks',
  asyncHandler(async (req: Request, res: Response) => {
    const { featureId } = req.params;
    const { content } = req.body;
    if (typeof content !== 'string') {
      throw badRequest('Content is required and must be a string');
    }

    const artifactService = getArtifactService(req);
    await artifactService.saveArtifact(`specs/${featureId}/tasks.md`, content);
    const artifact = await artifactService.getTasksArtifact(featureId);
    res.json(artifact);
  })
);

// Toggle task status
apiRouter.post(
  '/features/:featureId/tasks/:taskId/toggle',
  asyncHandler(async (req: Request, res: Response) => {
    const { featureId, taskId } = req.params;
    const { status } = req.body;

    if (!['pending', 'in_progress', 'completed'].includes(status)) {
      throw badRequest('Status must be one of: pending, in_progress, completed');
    }

    const artifactService = getArtifactService(req);
    const task = await artifactService.toggleTaskStatus(featureId, taskId, status as TaskStatus);
    res.json(task);
  })
);

// Regeneration - copies command to clipboard for user to paste in Claude Code
apiRouter.post(
  '/features/:featureId/regenerate',
  asyncHandler(async (req: Request, res: Response) => {
    const { featureId } = req.params;
    const { command } = req.body;

    if (!['plan', 'tasks', 'clarify', 'implement'].includes(command)) {
      throw badRequest('Command must be one of: plan, tasks, clarify, implement');
    }

    const terminalService = getTerminalService(req);
    const result = await terminalService.triggerRegeneration(
      featureId,
      command as RegenerationCommand
    );
    res.json(result);
  })
);
