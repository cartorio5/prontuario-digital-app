import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DemoAction, DemoField, DemoHero, DemoMark, DemoNotice, DemoScroll } from '@/components/demonstracao/demo-parts';
import { ClinicalRecordView } from '@/components/clinical/structural-views';
import { FaceMapView, OdontogramView } from '@/components/clinical/specialized-views';
import { ThemedText } from '@/components/themed-text';
import { ClinicalTable } from '@/components/ui/clinical-table';
import { Timeline } from '@/components/ui/timeline';
import { Radius, Space } from '@/constants/theme';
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
      <ClinicalRecordView {...model} onOpenSection={(id) => openClinical(id as DemoScreenId)} onBack={() => openClinical('pacientes')} />
    </DemoScroll>
  );
}

export function DemoAnamnesis() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Anamnese"
        title="Formulário completo de exemplo"
        detail="Campos preenchidos com texto fictício. Não há botão de gravação."
        parent="prontuario"
      />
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
  const events = [
    { id: '1', when: '12/08/2026', text: 'Abertura visual da ficha de Pessoa Exemplo.' },
    { id: '2', when: '18/11/2026', text: 'Avaliação facial de demonstração, sem aplicação.' },
    { id: '3', when: '02/12/2026', text: 'Termo fictício marcado como lido nesta prévia.' },
    { id: '4', when: '17/12/2026', text: 'Revisão da arcada superior no odontograma local.' },
  ];

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Histórico"
        title="Linha clínica de exemplo"
        detail="Quatro eventos inventados, em ordem, para mostrar densidade."
        parent="prontuario"
      />
      <Timeline entries={events} />
    </DemoScroll>
  );
}

export function DemoEvolution() {
  const [note, setNote] = useState('Retorno visual sem intercorrência fictícia. Região malar apenas observada.');
  const [kept, setKept] = useState(false);

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Evolução"
        title="Nota do retorno"
        detail="O texto pode ser editado e dura só enquanto a tela está aberta."
        parent="prontuario"
      />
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
      <DemoHero
        kicker="Procedimentos"
        title="Registros visuais"
        detail="Nenhum destes itens foi executado ou cobrado."
        parent="prontuario"
      />
      <ClinicalTable columns={['Procedimento', 'Data', 'Estado']} rows={rows} />
    </DemoScroll>
  );
}

export function DemoMaterials() {
  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Materiais"
        title="Produtos e lotes de exemplo"
        detail="Quantidades ilustrativas. Não há estoque ligado a esta lista."
        parent="prontuario"
      />
      <ClinicalTable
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
      <OdontogramView {...readyOdontogram(tooth, setTooth)} onBack={() => openClinical('prontuario')} />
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

function NoteLine({ label, text }: { label: string; text: string }) {
  const theme = useTheme();

  return (
    <View style={[styles.note, { borderLeftColor: theme.jade, backgroundColor: theme.sage }]}>
      <ThemedText type="eyebrow" themeColor="jade">
        {label}
      </ThemedText>
      <ThemedText>{text}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Somente leitura
      </ThemedText>
    </View>
  );
}

function Fact({ label, value, alert = false }: { label: string; value: string; alert?: boolean }) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.fact,
        {
          borderColor: theme.border,
          backgroundColor: alert ? theme.warningSurface : theme.backgroundElement,
        },
      ]}>
      <ThemedText type="eyebrow" themeColor={alert ? 'warning' : 'textSecondary'}>
        {label}
      </ThemedText>
      <ThemedText>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  fact: {
    gap: Space[1],
    borderWidth: 1,
    borderRadius: Radius.card,
    paddingVertical: Space[3],
    paddingHorizontal: Space[4],
  },
  note: {
    borderLeftWidth: 3,
    borderRadius: Radius.card,
    padding: Space[4],
    gap: Space[1],
  },
});
