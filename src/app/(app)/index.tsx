import Head from 'expo-router/head';

import { HomeScreen } from '@/components/v2/home-screen';
import { useAuth } from '@/features/auth/auth-provider';

export default function AuthorizedHomeScreen() {
  const { access } = useAuth();

  if (access.kind !== 'authorized') {
    return null;
  }

  return (
    <>
      <Head>
        <title>Prontuário Digital</title>
      </Head>
      <HomeScreen access={access} />
    </>
  );
}
