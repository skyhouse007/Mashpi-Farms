import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

type Props = {
  videoPath: string;
  ariaLabel: string;
  index: number;
  stackPreload: boolean;
  stackPlaying: boolean;
  onNaturalHeight?: (height: number) => void;
};

export function LuxuryRestVideo({
  videoPath,
  ariaLabel,
  index,
  stackPreload,
  stackPlaying,
  onNaturalHeight,
}: Props) {
  return (
    <OptimizedBackgroundVideo
      videoPath={videoPath}
      videoClassName="luxury-rest__video"
      ariaLabel={ariaLabel}
      priority={index === 0}
      loadRootMargin="800px 0px"
      pauseWhenOffscreen={false}
      forceEngage={stackPreload}
      playWhen={stackPlaying}
      maxWidth={960}
      quality={42}
      layout="natural"
      onNaturalHeight={onNaturalHeight}
    />
  );
}