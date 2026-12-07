// The illustrated scene at the top of each child page, and the class that gives the
// page its stage accent.

import './scenes.css';
import type { StageId } from '../content';
import { InputScene } from './InputScene';
import { MonitorScene } from './MonitorScene';
import { ReviewScene } from './ReviewScene';
import { ShareScene } from './ShareScene';
import { ShipScene } from './ShipScene';

export const stageClass = (stage: StageId) => `wwai-stage-${stage}`;

const SCENES: Record<StageId, () => React.JSX.Element> = {
  input: InputScene,
  review: ReviewScene,
  share: ShareScene,
  ship: ShipScene,
  monitor: MonitorScene,
};

export function StageScene({ stage }: { stage: StageId }) {
  const Scene = SCENES[stage];
  return <Scene />;
}
