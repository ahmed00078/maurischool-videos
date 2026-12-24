import { buildTimeline, TimelineJson } from '../../shared/beat';
import type { Lang } from '../../shared/lang';
import data from './timeline.json';

export type SceneId = 'hook' | 'sidi' | 'defense' | 'names' | 'oups' | 'door' | 'register' | 'yahya' | 'present' | 'full' | 'diary';

/** No voice yet: the video reads, so both languages share one timing. */
export const timelineFor = (lang: Lang | 'base') => buildTimeline(data as TimelineJson<SceneId>, {}, lang);

export const TIMELINE = timelineFor('base');
