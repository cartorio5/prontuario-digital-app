import { AuthButton } from '@/components/auth/auth-button';
import { AuthScreen } from '@/components/auth/auth-screen';
import { useAuth } from '@/features/auth/auth-provider';

export default function OfflineScreen() {
  const { reload, signOut } = useAuth();

  return (
    <AuthScreen
      title="Sem conexão"
      subtitle="Os dados clínicos ficam indisponíveis até a validação no servidor. Nada foi aberto a partir do aparelho.">
      <AuthButton label="Tentar novamente" onPress={() => void reload()} />
      <AuthButton label="Sair" emphasis="quiet" onPress={() => void signOut()} />
    </AuthScreen>
  );
}
