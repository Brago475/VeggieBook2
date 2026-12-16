import {
  BarbellIcon,
  BasketballIcon,
  BicycleIcon,
  BoatIcon,
  FlowerLotusIcon,
  HeartbeatIcon,
  MountainsIcon,
  MusicNotesIcon,
  PersonArmsSpreadIcon,
  PersonSimpleRunIcon,
  PersonSimpleSwimIcon,
  PersonSimpleTaiChiIcon,
  PersonSimpleWalkIcon,
  PlantIcon,
  SoccerBallIcon,
  TennisBallIcon,
  type Icon,
} from '@phosphor-icons/react'
import type { ActivityIconName } from '../../api/activity/activityApi'

// Activity icons (Phosphor, Regular). The icon key comes from the API
// (api/SuperTracker/ActivityKinds.cs). They take the text color.

const ICONS: Record<ActivityIconName, Icon> = {
  walking: PersonSimpleWalkIcon,
  running: PersonSimpleRunIcon,
  cycling: BicycleIcon,
  lifting: BarbellIcon,
  swimming: PersonSimpleSwimIcon,
  yoga: FlowerLotusIcon,
  dancing: MusicNotesIcon,
  hiking: MountainsIcon,
  basketball: BasketballIcon,
  soccer: SoccerBallIcon,
  tennis: TennisBallIcon,
  jumprope: PersonArmsSpreadIcon,
  rowing: BoatIcon,
  gardening: PlantIcon,
  stretching: PersonSimpleTaiChiIcon,
  other: HeartbeatIcon,
}

type Props = {
  name: ActivityIconName
  size?: number
}

export function ActivityIcon({ name, size = 20 }: Props) {
  const Glyph = ICONS[name] ?? ICONS.other
  return <Glyph size={size} weight="regular" aria-hidden="true" style={{ fill: 'currentColor', stroke: 'none' }} />
}