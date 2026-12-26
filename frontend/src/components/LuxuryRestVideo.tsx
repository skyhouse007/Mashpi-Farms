import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

type Props = {
  videoPath: string;
  ariaLabel: string;
  index: number;
  stackPreload: boolean;
  playWhen: boolean;
  onNaturalHeight?: (height: number) => void;
  layout?: 'fill' | 'natural';
};

export function LuxuryRestVideo({
  videoPath,
  ariaLabel,
  index,
  stackPreload,
  playWhen,
  onNaturalHeight,
  layout = 'natural',
}: Props) {
  return (
    <OptimizedBackgroundVideo
      videoPath={videoPath}
      videoClassName={
        layout === 'fill'
          ? 'absolute inset-0 h-full w-full object-cover object-center'
          : 'luxury-rest__video'
      }
      ariaLabel={ariaLabel}
      priority={false}
      loadRootMargin="800px 0px"
      pauseWhenOffscreen={false}
      forceEngage={stackPreload}
      engageDelayMs={index * 300}
      playWhen={playWhen}
      usePlaybackSlot={false}
      maxWidth={960}
      quality={42}
      layout={layout}
      onNaturalHeight={onNaturalHeight}
    />
  );
}