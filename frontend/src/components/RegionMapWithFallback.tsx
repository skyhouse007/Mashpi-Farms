import { Component, type ErrorInfo, type ReactNode, useState } from 'react';
import { RegionGoogleMap } from './RegionGoogleMap';
import { RegionLeafletMap, type RegionMapProps } from './RegionLeafletMap';

type Props = RegionMapProps & { apiKey: string; mapId: string };

class GoogleMapErrorBoundary extends Component<
  { onFallback: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onFallback();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/** Google Maps when keys work; otherwise OpenStreetMap (e.g. missing env or HTTP referrer block). */
export function RegionMapWithFallback(props: Props) {
  const [useLeaflet, setUseLeaflet] = useState(false);
  const { apiKey, mapId, ...mapProps } = props;

  if (useLeaflet) {
    return <RegionLeafletMap {...mapProps} />;
  }

  return (
    <GoogleMapErrorBoundary onFallback={() => setUseLeaflet(true)}>
      <RegionGoogleMap apiKey={apiKey} mapId={mapId} {...mapProps} />
    </GoogleMapErrorBoundary>
  );
}