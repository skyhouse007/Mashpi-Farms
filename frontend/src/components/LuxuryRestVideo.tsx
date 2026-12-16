import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

type Props = {
  videoPath: string;
  ariaLabel: string;
  index: number;
  onNaturalHeight?: (height: number) => void;
};

/** Half-width on desktop — cap delivery size; stagger network load down the stack. */
const LUXURY_LOAD_MARGIN_BY_INDEX = ['240px 0px', '120px 0px', '80px 0px', '80px 0px', '80px 0px'] as const;

export function LuxuryRestVideo({ videoPath, ariaLabel, index, onNaturalHeight }: Props) {
  const priority = index === 0;
  const loadRootMargin = LUXURY_LOAD_MARGIN_BY_INDEX[index] ?? '80px 0px';

  return (
    <OptimizedBackgroundVideo
      videoPath={videoPath}
      videoClassName="luxury-rest__video"
      ariaLabel={ariaLabel}
      priority={priority}
      loadRootMargin={loadRootMargin}
      pauseWhenOffscreen
      maxWidth={960}
      quality={42}
      layout="natural"
      onNaturalHeight={onNaturalHeight}
    />
  );
}