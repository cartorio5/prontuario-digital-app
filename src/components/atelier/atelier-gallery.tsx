import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { SearchField } from '@/components/ui/search-field';
import { SectionFrame } from '@/components/ui/section-frame';
import { StatusBadge } from '@/components/ui/status-badge';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  DEMONSTRATION_LABEL,
  demonstrationPeople,
  demonstrationTimeline,
  odontogramLabels,
} from '@/features/atelier/fixtures';

export function AtelierGallery() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const people = useMemo(
    () =>
      demonstrationPeople.filter((person) =>
        person.name.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')),
      ),
    [query],
  );

  return (
    <View style={styles.stack}>
      <StatusBadge label={DEMONSTRATION_LABEL} tone="warning" />
      <ThemedText type="title">Prévia visual</ThemedText>
      <ThemedText themeColor="textSecondary">
        Estes desenhos não estão ativos, não gravam dados e não fazem parte do atendimento.
      </ThemedText>

      <SectionFrame eyebrow="Pacientes" title="Lista de apresentação">
        <SearchField
          label="Busca de demonstração"
          value={query}
          onChangeText={setQuery}
          placeholder="Filtrar a prévia"
        />
        {people.map((person) => (
          <View key={person.id} style={styles.person}>
            <ThemedText type="smallBold">{person.name}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {person.note}
            </ThemedText>
          </View>
        ))}
      </SectionFrame>

      <SectionFrame eyebrow="Prontuário" title="Linha do tempo de apresentação">
        {demonstrationTimeline.map((item) => (
          <ThemedText key={item} type="small">
            {item}
          </ThemedText>
        ))}
        <ThemedText type="small" themeColor="textSecondary">
          Anamnese, evolução e procedimento aparecem aqui quando o módulo existir.
        </ThemedText>
      </SectionFrame>

      <SectionFrame eyebrow="Estúdio" title="Odontograma de apresentação">
        <View style={styles.arch}>
          {odontogramLabels.map((label) => (
            <View key={label} style={[styles.tooth, { borderColor: theme.border, backgroundColor: theme.sage }]}>
              <ThemedText type="small">{label}</ThemedText>
            </View>
          ))}
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Nenhuma marcação é registrada. O mapa facial seguirá o mesmo princípio: diagrama, sem foto de pessoa.
        </ThemedText>
        <View style={[styles.face, { borderColor: theme.jade }]} accessibilityLabel="Diagrama abstrato do mapa facial">
          <View style={[styles.faceMark, { backgroundColor: theme.champagne }]} />
        </View>
      </SectionFrame>

      <SectionFrame eyebrow="Documentos" title="Termo, assinatura e auditoria">
        <ThemedText type="small">
          Área reservada para o texto do termo, a confirmação e a trilha de auditoria.
        </ThemedText>
        <View style={[styles.signature, { borderColor: theme.border }]}>
          <ThemedText type="small" themeColor="textSecondary">
            Espaço de assinatura. Demonstração, sem validade.
          </ThemedText>
        </View>
        <StatusBadge label="Sem registro" />
      </SectionFrame>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
    gap: Spacing.four,
  },
  person: {
    gap: Spacing.half,
  },
  arch: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  tooth: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: {
    width: 96,
    height: 120,
    borderWidth: 1,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceMark: {
    width: 28,
    height: 3,
    borderRadius: 99,
  },
  signature: {
    minHeight: 72,
    alignSelf: 'stretch',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.three,
  },
});
