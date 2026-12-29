import { describe, it, expect } from 'vitest';
import {
  checkAppleHit,
  checkKnifeCollision,
  checkObstacleCollision,
  computeAttachedAngle,
} from '../game-engine/collisionEngine';
import { stepTargetRotation } from '../game-engine/rotationEngine';

describe('Knife Hit Frontend Engine', () => {
  it('computes attached knife angle relative to target rotation', () => {
    const a = computeAttachedAngle(0.5, Math.PI / 2);
    expect(a).toBeCloseTo(Math.PI / 2 - 0.5, 5);
  });

  it('detects knife-to-knife, obstacle, and apple collisions accurately', () => {
    expect(checkKnifeCollision(1.0, [1.05])).toBe(true);
    expect(checkKnifeCollision(1.0, [2.0])).toBe(false);
    expect(checkObstacleCollision(0.5, [0.55])).toBe(true);
    expect(checkAppleHit(2.2, [0.1, 2.25])).toBe(1);
    expect(checkAppleHit(4.0, [0.1, 2.25])).toBe(-1);
  });

  it('handles clockwise, anticlockwise, and slow-motion target rotation', () => {
    const cw = stepTargetRotation(0, 0, 2.0, 'CLOCKWISE', false);
    const ccw = stepTargetRotation(0, 0, 2.0, 'ANTICLOCKWISE', false);
    const slow = stepTargetRotation(0, 0, 2.0, 'CLOCKWISE', true);
    expect(cw.speed).toBe(2.0);
    expect(ccw.speed).toBe(-2.0);
    expect(slow.speed).toBeCloseTo(0.9, 5);
  });
});
