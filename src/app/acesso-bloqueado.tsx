import { LoginButton } from '@/components/v2/login-button';
import { LoginCanvas } from '@/components/v2/login-canvas';
import { blockedMessage } from '@/features/auth/access';
import { useAuth } from '@/features/auth/auth-provider';

export default function BlockedAccessScreen() {
  const { access, signOut } = useAuth();
  const reason = access.kind === 'blocked' ? access.reason : 'sem-clinica';

  return (
    <LoginCanvas title="Acesso bloqueado" subtitle={blockedMessage(reason)} eyebrow="Acesso">
      <LoginButton label="Sair" onPress={() => void signOut()} />
    </LoginCanvas>
  );
}
