import { LoginButton } from '@/components/v2/login-button';
import { LoginCanvas } from '@/components/v2/login-canvas';
import { useAuth } from '@/features/auth/auth-provider';

export default function OfflineScreen() {
  const { reload, signOut } = useAuth();

  return (
    <LoginCanvas
      title="Sem conexão"
      subtitle="Os dados clínicos ficam indisponíveis até a validação no servidor. Nada foi aberto a partir do aparelho."
      eyebrow="Sessão">
      <LoginButton label="Tentar novamente" onPress={() => void reload()} />
      <LoginButton label="Sair" emphasis="quiet" onPress={() => void signOut()} />
    </LoginCanvas>
  );
}
