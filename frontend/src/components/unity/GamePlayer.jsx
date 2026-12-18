import { UnityGamePlayer } from './UnityGamePlayer';
import { HTML5GamePlayer } from './HTML5GamePlayer';

export function GamePlayer(props) {
  const engine = (props.config?.engine || 'UNITY_WEBGL').toUpperCase();

  if (engine === 'HTML5') {
    return <HTML5GamePlayer {...props} />;
  }

  return <UnityGamePlayer {...props} />;
}
