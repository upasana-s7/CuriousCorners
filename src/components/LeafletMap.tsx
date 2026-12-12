import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import WebView, { type WebViewMessageEvent } from 'react-native-webview';
import type { Destination } from '../data/destinations';

type MapDestination = Pick<Destination, 'id' | 'name' | 'latitude' | 'longitude'>;

type MapMessage =
  | { type: 'ready' }
  | { type: 'destinationSelected'; destinationId: string };

type Props = {
  destinations: Destination[];
  selectedDestinationId: string | null;
  isVisible: boolean;
  onSelectDestination: (destinationId: string) => void;
  style?: StyleProp<ViewStyle>;
};

const mapPageUri = 'file:///android_asset/curious-corners-map/index.html';
const applicationUserAgent = 'CuriousCorners/1.0 (Android map)';

function hasMapCoordinates(destination: Destination): destination is Destination & {
  latitude: number;
  longitude: number;
} {
  return typeof destination.latitude === 'number'
    && Number.isFinite(destination.latitude)
    && destination.latitude >= -90
    && destination.latitude <= 90
    && typeof destination.longitude === 'number'
    && Number.isFinite(destination.longitude)
    && destination.longitude >= -180
    && destination.longitude <= 180;
}

function parseMapMessage(rawMessage: string): MapMessage | null {
  try {
    const message: unknown = JSON.parse(rawMessage);
    if (typeof message !== 'object' || message === null || !('type' in message)) return null;
    if (message.type === 'ready') return { type: 'ready' };
    if (message.type === 'destinationSelected'
      && 'destinationId' in message
      && typeof message.destinationId === 'string'
      && message.destinationId.length > 0) {
      return { type: 'destinationSelected', destinationId: message.destinationId };
    }
  } catch {
    // Ignore malformed messages from the WebView.
  }
  return null;
}

function LeafletMap({ destinations, selectedDestinationId, isVisible, onSelectDestination, style }: Props) {
  const webView = useRef<WebView>(null);
  const [mapReady, setMapReady] = useState(false);
  const mapDestinations = useMemo<MapDestination[]>(
    () => destinations.filter(hasMapCoordinates).map(({ id, name, latitude, longitude }) => ({
      id,
      name,
      latitude,
      longitude,
    })),
    [destinations],
  );

  const sendMapState = useCallback(() => {
    webView.current?.postMessage(JSON.stringify({
      type: 'updateDestinations',
      destinations: mapDestinations,
      selectedDestinationId: mapDestinations.some(({ id }) => id === selectedDestinationId)
        ? selectedDestinationId
        : null,
    }));
  }, [mapDestinations, selectedDestinationId]);

  useEffect(() => {
    if (!mapReady) return;
    sendMapState();
    webView.current?.postMessage(JSON.stringify({ type: 'setVisibility', isVisible }));
  }, [isVisible, mapReady, sendMapState]);

  const handleMessage = useCallback((event: WebViewMessageEvent) => {
    const message = parseMapMessage(event.nativeEvent.data);
    if (!message) return;
    if (message.type === 'ready') {
      setMapReady(true);
      return;
    }
    if (mapDestinations.some(({ id }) => id === message.destinationId)) {
      onSelectDestination(message.destinationId);
    }
  }, [mapDestinations, onSelectDestination]);

  return (
    <View style={[styles.container, style]}>
      <WebView
        source={{ uri: mapPageUri }}
        originWhitelist={['file://*']}
        onShouldStartLoadWithRequest={({ url }) => url === mapPageUri}
        onMessage={handleMessage}
        onLoadStart={() => setMapReady(false)}
        javaScriptEnabled
        allowFileAccess
        allowFileAccessFromFileURLs={false}
        allowUniversalAccessFromFileURLs={false}
        mixedContentMode="never"
        userAgent={applicationUserAgent}
        style={styles.webView}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 240, overflow: 'hidden' },
  webView: { backgroundColor: '#E8E3D5', flex: 1 },
});

export default LeafletMap;
