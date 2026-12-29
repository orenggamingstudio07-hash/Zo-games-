import { angularDistance, normalizeAngle } from './rotationEngine';

// Knife enters target from the bottom (+PI/2 in canvas coords)
export const IMPACT_WORLD_ANGLE = Math.PI / 2;

export function computeAttachedAngle(targetRotationAngle, impactWorldAngle = IMPACT_WORLD_ANGLE) {
  return normalizeAngle(impactWorldAngle - targetRotationAngle);
}

export function checkKnifeCollision(newLocalAngle, attachedAngles = [], thresholdRad = 0.24) {
  for (const angle of attachedAngles) {
    if (angularDistance(newLocalAngle, angle) < thresholdRad) {
      return true;
    }
  }
  return false;
}

export function checkObstacleCollision(newLocalAngle, obstacleAngles = [], thresholdRad = 0.24) {
  for (const angle of obstacleAngles) {
    if (angularDistance(newLocalAngle, angle) < thresholdRad) {
      return true;
    }
  }
  return false;
}

export function checkAppleHit(newLocalAngle, appleAngles = [], thresholdRad = 0.26) {
  for (let i = 0; i < appleAngles.length; i++) {
    if (angularDistance(newLocalAngle, appleAngles[i]) < thresholdRad) {
      return i;
    }
  }
  return -1;
}
