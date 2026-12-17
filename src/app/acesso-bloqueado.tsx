import { AuthButton } from '@/components/auth/auth-button';
import { AuthScreen } from '@/components/auth/auth-screen';
import { blockedMessage } from '@/features/auth/access';
import { useAuth } from '@/features/auth/auth-provider';

export default function BlockedAccessScreen() {
  const { access, signOut } = useAuth();
  const reason = access.kind === 'blocked' ? access.reason : 'sem-clinica';

  return (
    <AuthScreen title="Acesso bloqueado" subtitle={blockedMessage(reason)}>
      <AuthButton label="Sair" onPress={() => void signOut()} />
    </AuthScreen>
  );
}
