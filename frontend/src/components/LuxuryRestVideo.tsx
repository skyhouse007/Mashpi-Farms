import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

type Props = {
  videoPath: string;
  ariaLabel: string;
};

export function LuxuryRestVideo({ videoPath, ariaLabel }: Props) {
  return (
    <OptimizedBackgroundVideo
      videoPath={videoPath}
      videoClassName="luxury-rest__video"
      ariaLabel={ariaLabel}
      maxWidth={1280}
      quality={45}
      layout="natural"
    />
  );
}