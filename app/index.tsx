import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { secureStorage } from '../src/services/secureStorage';

export default function Index() {
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    secureStorage.getOnboardingComplete().then((val) => {
      setOnboarded(val);
      setReady(true);
    });
  }, []);

  if (!ready) return null;

  if (!onboarded) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)/chat" />;
}
