import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  DemoAction,
  DemoField,
  DemoHero,
  DemoMark,
  DemoNotice,
  DemoScroll,
} from '@/components/demonstracao/demo-parts';
import { ClinicalRecordView } from '@/components/clinical/structural-views';
import { FaceMapView, OdontogramView } from '@/components/clinical/specialized-views';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { openClinical } from '@/features/demonstracao/navigation';
import {
  FACE_DISCLAIMER,
  demoFaceRegions,
  demoMaterials,
  demoOdontogramLegend,
  demoRecord,
  demoTeeth,
} from '@/features/demonstracao/presenters';
import type { DemoScreenId } from '@/features/demonstracao/catalog';
import { useTheme } from '@/hooks/use-theme';

export function DemoRecord() {
  const model = demoRecord();

  return (
    <DemoScroll>
      <DemoMark />
      <ClinicalRecordView {...model} onOpenSection={(id) => openClinical(id as DemoScreenId)} onBack={() => openClinical('paciente')} />
    </DemoScroll>
  );
}

export function DemoAnamnesis() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero kicker="Anamnese" title="Formulário completo de exemplo" detail="Campos preenchidos com texto fictício. Não há botão de gravação." parent="prontuario" />
      <Fact label="Queixa principal" value="Ver, nesta prévia, a queixa no topo da ficha." />
      <Fact label="História médica" value="Nega condições reais. O texto mostra o bloco narrativo." />
      <Fact label="Condições sistêmicas" value="Nenhuma condição fictícia além do exemplo abaixo." />
      <Fact label="Alergias" value="Produto exemplo — selo de alerta, sem paciente real." alert />
      <Fact label="Medicamentos" value="Sem itens de exemplo." />
      <Fact label="Antecedentes odontológicos" value="Revisão visual da arcada superior, sem procedimento." />
      <Fact label="Hábitos" value="Não fumante na ficha de exemplo." />
    </DemoScroll>
  );
}

export function DemoHistory() {
  const theme = useTheme();
  const events = [
    ['12/08/2026', 'Abertura visual da ficha de Pessoa Exemplo.'],
    ['18/11/2026', 'Avaliação facial de demonstração, sem aplicação.'],
    ['02/12/2026', 'Termo fictício marcado como lido nesta prévia.'],
    ['17/12/2026', 'Revisão da arcada superior no odontograma local.'],
  ];

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero kicker="Histórico" title="Linha clínica de exemplo" detail="Quatro eventos inventados, em ordem, para mostrar densidade e hierarquia." parent="prontuario" />
      <View style={[styles.timeline, { borderLeftColor: theme.jade }]}>
        {events.map(([date, text]) => (
          <View key={date} style={styles.event}>
            <View style={[styles.eventDot, { backgroundColor: theme.jade, borderColor: theme.background }]} />
            <ThemedText type="eyebrow" themeColor="textSecondary">
              {date}
            </ThemedText>
            <ThemedText>{text}</ThemedText>
          </View>
        ))}
      </View>
    </DemoScroll>
  );
}

export function DemoEvolution() {
  const [note, setNote] = useState('Retorno visual sem intercorrência fictícia. Região malar apenas observada.');
  const [kept, setKept] = useState(false);

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero kicker="Evolução" title="Nota do retorno" detail="O texto pode ser editado. Ele permanece só enquanto esta tela estiver aberta." parent="prontuario" />
      <NoteLine label="Subjetivo" text="Pessoa Exemplo refere satisfação com o resultado visual anterior." />
      <NoteLine label="Objetivo" text="Simetria de exemplo preservada. Sem edema descrito." />
      <DemoField label="Plano demonstrativo" value={note} onChangeText={setNote} multiline />
      <DemoAction label="Manter nota nesta tela" onPress={() => setKept(true)} />
      {kept ? <DemoNotice>A nota continuou apenas nesta tela. Nenhum prontuário foi atualizado.</DemoNotice> : null}
    </DemoScroll>
  );
}

export function DemoProcedures() {
  const rows = [
    ['Avaliação facial', '18/11/2026', 'Concluída na prévia'],
    ['Mapeamento malar', '02/12/2026', 'Somente desenho'],
    ['Revisão de arcada', '17/12/2026', 'Sem procedimento'],
  ];

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero kicker="Procedimentos" title="Registros visuais" detail="Nenhum destes itens foi executado ou cobrado." parent="prontuario" />
      <Ledger
        columns={['Procedimento', 'Data', 'Estado']}
        rows={rows.map(([name, date, state]) => [name, date, state])}
      />
    </DemoScroll>
  );
}

export function DemoMaterials() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero kicker="Materiais" title="Produtos e lotes de exemplo" detail="Quantidades ilustrativas. Não há estoque ligado a esta lista." parent="prontuario" />
      <Ledger
        columns={['Produto', 'Lote', 'Validade', 'Quantidade']}
        rows={demoMaterials().map((item) => [item.product, item.lot, item.until, item.amount])}
      />
    </DemoScroll>
  );
}

export function DemoOdontogram() {
  const [tooth, setTooth] = useState('16');

  return (
    <DemoScroll>
      <DemoMark />
      <OdontogramView
        {...readyOdontogram(tooth, setTooth)}
        onBack={() => openClinical('prontuario')}
      />
    </DemoScroll>
  );
}

function readyOdontogram(selectedId: string, onSelect: (id: string) => void) {
  return {
    status: 'ready' as const,
    emptyTitle: 'Arcada vazia',
    emptyMessage: 'Não há dentes neste modelo.',
    errorTitle: 'Odontograma indisponível',
    errorMessage: 'A arcada não pôde ser desenhada.',
    teeth: demoTeeth(),
    selectedId,
    onSelect,
    legend: demoOdontogramLegend(),
    note: 'A cor distingue o estado demonstrativo. Ela não diagnostica e não grava procedimento.',
  };
}

export function DemoFaceMap() {
  const [zone, setZone] = useState('Malar');

  return (
    <DemoScroll>
      <DemoMark />
      <FaceMapView
        status="ready"
        emptyTitle="Sem regiões"
        emptyMessage="O esquema ainda não tem regiões."
        errorTitle="Mapa indisponível"
        errorMessage="O esquema não pôde ser mostrado."
        regions={demoFaceRegions()}
        selectedId={zone}
        onSelect={setZone}
        disclaimer={FACE_DISCLAIMER}
        onBack={() => openClinical('prontuario')}
      />
    </DemoScroll>
  );
}

function Ledger({ columns, rows }: { columns: string[]; rows: string[][] }) {
  const theme = useTheme();

  return (
    <ScrollView horizontal>
      <View>
        <View style={[styles.ledgerRow, { backgroundColor: theme.muted }]}>
          {columns.map((column) => (
            <ThemedText key={column} type="eyebrow" style={styles.ledgerCell}>
              {column}
            </ThemedText>
          ))}
        </View>
        {rows.map((row) => (
          <View key={row.join('-')} style={[styles.ledgerRow, { borderBottomColor: theme.border }]}>
            {row.map((cell) => (
              <ThemedText key={cell} type="small" style={styles.ledgerCell}>
                {cell}
              </ThemedText>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function NoteLine({ label, text }: { label: string; text: string }) {
  const theme = useTheme();

  return (
    <View style={[styles.note, { borderLeftColor: theme.jade }]}>
      <ThemedText type="eyebrow" themeColor="jade">
        {label}
      </ThemedText>
      <ThemedText>{text}</ThemedText>
    </View>
  );
}

function Fact({ label, value, alert = false }: { label: string; value: string; alert?: boolean }) {
  const theme = useTheme();

  return (
    <View style={[styles.fact, { borderBottomColor: theme.border, backgroundColor: alert ? theme.warningSurface : 'transparent' }]}>
      <ThemedText type="eyebrow" themeColor={alert ? 'warning' : 'textSecondary'}>
        {label}
      </ThemedText>
      <ThemedText>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  record: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  summary: {
    flexGrow: 1,
    flexBasis: 260,
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Spacing.three,
  },
  index: {
    flexGrow: 2,
    flexBasis: 280,
  },
  indexRow: {
    minHeight: 52,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fact: {
    gap: Spacing.one,
    borderBottomWidth: 1,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.two,
  },
  timeline: {
    marginLeft: Spacing.two,
    borderLeftWidth: 2,
    gap: Spacing.four,
    paddingLeft: Spacing.four,
  },
  event: {
    gap: Spacing.one,
  },
  note: {
    borderLeftWidth: 3,
    paddingLeft: Spacing.three,
    gap: Spacing.one,
  },
  eventDot: {
    position: 'absolute',
    left: -21,
    top: 4,
    width: 10,
    height: 10,
    borderWidth: 2,
    borderRadius: Radius.pill,
  },
  ledgerRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  ledgerCell: {
    width: 180,
    padding: Spacing.two,
  },
  mapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  flex: {
    flexGrow: 1,
    flexBasis: 220,
    gap: Spacing.two,
  },
  arch: {
    gap: Spacing.two,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.two,
    alignItems: 'flex-end',
  },
  toothWrap: {
    width: 44,
    alignItems: 'center',
  },
  crown: {
    width: 36,
    height: 32,
    borderWidth: 1,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  root: {
    width: 14,
    height: 16,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  legendSwatch: {
    width: 14,
    height: 14,
    borderWidth: 1,
    borderRadius: Radius.indicator,
  },
  face: {
    width: 220,
    height: 280,
    borderWidth: 1,
    borderTopLeftRadius: 110,
    borderTopRightRadius: 110,
    borderBottomLeftRadius: 90,
    borderBottomRightRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    position: 'relative',
  },
  brow: {
    width: 88,
    height: 4,
    borderRadius: Radius.pill,
  },
  eyes: {
    flexDirection: 'row',
    gap: Spacing.four,
  },
  eye: {
    width: 28,
    height: 16,
    borderWidth: 2,
    borderRadius: Radius.pill,
  },
  nose: {
    width: 8,
    height: 28,
    borderRadius: Radius.pill,
  },
  mouth: {
    width: 48,
    height: 8,
    borderRadius: Radius.pill,
  },
  point: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderWidth: 2,
    borderRadius: Radius.pill,
  },
});
