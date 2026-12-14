import Head from 'expo-router/head';
import { useState } from 'react';
import { type LayoutChangeEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FoundationHome } from '@/components/home/foundation-home';
import { useFoundationStatus } from '@/hooks/use-foundation-status';

export default function HomeScreen() {
  const [width, setWidth] = useState(0);
  const { state, retry } = useFoundationStatus();

  function handleLayout(event: LayoutChangeEvent) {
    const nextWidth = Math.round(event.nativeEvent.layout.width);
    setWidth((current) => (current === nextWidth ? current : nextWidth));
  }

  return (
    <>
      <Head>
        <title>Prontuário Digital</title>
      </Head>
      <SafeAreaView style={{ flex: 1 }} onLayout={handleLayout}>
        <FoundationHome width={width} state={state} onRetry={retry} />
      </SafeAreaView>
    </>
  );
}
