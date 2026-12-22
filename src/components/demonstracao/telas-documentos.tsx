import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  DemoAction,
  DemoField,
  DemoHero,
  DemoMark,
  DemoNotice,
  DemoQuiet,
  DemoScroll,
} from '@/components/demonstracao/demo-parts';
import { DocumentView, GalleryView, SignatureView, TermsView } from '@/components/clinical/specialized-views';
import { ThemedText } from '@/components/themed-text';
import { DocumentSheet } from '@/components/ui/document-sheet';
import { TextAction } from '@/components/ui/text-action';
import { Radius, Space } from '@/constants/theme';
import { readyFrame } from '@/features/clinical/models';
import { openClinical } from '@/features/demonstracao/navigation';
import { demoDocument, demoPhotos, demoTerms } from '@/features/demonstracao/presenters';
import { useTheme } from '@/hooks/use-theme';

export function DemoGallery() {
  const photos = demoPhotos();
  const [selectedId, setSelectedId] = useState(photos[0].id);

  return (
    <DemoScroll>
      <DemoMark />
      <GalleryView {...readyFrame} photos={photos} selectedId={selectedId} onSelect={setSelectedId} onBack={() => openClinical('termos')} />
      <TextAction label="Comparar antes e depois" onPress={() => openClinical('antes-depois')} />
    </DemoScroll>
  );
}

export function DemoBeforeAfter() {
  const [after, setAfter] = useState(false);
  const theme = useTheme();

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Antes e depois"
        title={after ? 'Depois, ainda ilustrativo' : 'Antes, ainda ilustrativo'}
        detail="A troca altera só a cor do painel. Não há fotografia clínica."
        parent="galeria"
      />
      <View style={styles.compare}>
        <View style={[styles.panel, { backgroundColor: theme.sage }]}>
          <ThemedText type="eyebrow">Antes</ThemedText>
          <ThemedText type="title" themeColor="accent">
            Volume de exemplo
          </ThemedText>
        </View>
        <View style={[styles.panel, { backgroundColor: after ? theme.accent : theme.backgroundElement, borderColor: theme.border, borderWidth: 1 }]}>
          <ThemedText type="eyebrow" style={{ color: after ? theme.champagne : theme.text }}>
            Depois
          </ThemedText>
          <ThemedText type="title" style={{ color: after ? theme.onAccent : theme.accent }}>
            {after ? 'Realce visual' : 'Aguardando comparação'}
          </ThemedText>
        </View>
      </View>
      <DemoAction label={after ? 'Voltar ao antes' : 'Mostrar o depois'} onPress={() => setAfter((value) => !value)} />
    </DemoScroll>
  );
}

export function DemoTerms() {
  return (
    <DemoScroll>
      <DemoMark />
      <TermsView {...readyFrame} terms={demoTerms()} onOpen={(id) => openClinical(id)} onBack={() => openClinical('inicio')} />
      <TextAction label="Fotografias" onPress={() => openClinical('galeria')} />
      <TextAction label="Antes e depois" onPress={() => openClinical('antes-depois')} />
      <TextAction label="Assinatura remota" onPress={() => openClinical('assinatura-remota')} />
      <TextAction label="Auditoria documental" onPress={() => openClinical('auditoria')} />
    </DemoScroll>
  );
}

export function DemoTermEditor() {
  const source = demoDocument().paragraphs.join('\n\n');
  const [text, setText] = useState(source);

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Editor"
        title="Termo em rascunho"
        detail="As alterações desaparecem ao sair. Não existe versão publicada."
        parent="termos"
      />
      <DemoField label="Texto do modelo" value={text} onChangeText={setText} multiline />
      <DemoQuiet label="Restaurar texto de demonstração" onPress={() => setText(source)} />
    </DemoScroll>
  );
}

export function DemoConsent() {
  const [read, setRead] = useState(false);
  const text = demoDocument().paragraphs.join('\n\n');

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Consentimento"
        title="Leitura fictícia"
        detail="Marcar a ciência não gera aceite jurídico nem registra o evento."
        parent="termos"
      />
      <DocumentSheet>
        <ThemedText type="reading">{text}</ThemedText>
      </DocumentSheet>
      <DemoAction
        label={read ? 'Ciência visual marcada' : 'Marcar ciência apenas na tela'}
        onPress={() => setRead(true)}
      />
      {read ? <DemoNotice>A marcação ficou neste aparelho, nesta tela, sem documento assinado.</DemoNotice> : null}
      <TextAction label="Ver traço na tela" onPress={() => openClinical('assinatura')} />
    </DemoScroll>
  );
}

export function DemoSignature() {
  return (
    <DemoScroll>
      <DemoMark />
      <SignatureView
        {...readyFrame}
        title="Traço sem validade"
        detail="Desenhe com o dedo ou o mouse. O traço não é armazenado nem enviado."
        disclaimer="Este traço não identifica Pessoa Exemplo e não conclui um termo."
        onBack={() => openClinical('termos')}
      />
    </DemoScroll>
  );
}

export function DemoRemoteSignature() {
  const steps = [
    'A prévia mostra o termo na sala.',
    'Um envio simulado apareceria para um contato fictício.',
    'A pessoa exemplo abriria o link apenas nesta narrativa.',
    'O consultório veria o retorno visual, sem documento válido.',
  ];
  const [step, setStep] = useState(0);
  const theme = useTheme();

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Assinatura remota"
        title={`Passo ${step + 1} de ${steps.length}`}
        detail="Nenhuma mensagem é disparada. A Autentique permanece para a Fase 5."
        parent="termos"
      />
      {steps.map((item, index) => (
        <View
          key={item}
          style={[
            styles.docRow,
            {
              borderBottomColor: theme.border,
              backgroundColor: index === step ? theme.sage : 'transparent',
            },
          ]}>
          <ThemedText type="subtitle" themeColor={index === step ? 'jade' : 'textSecondary'}>
            {index + 1}
          </ThemedText>
          <ThemedText style={styles.docCopy}>{item}</ThemedText>
        </View>
      ))}
      <DemoAction
        label={step < steps.length - 1 ? 'Avançar simulação' : 'Reiniciar narrativa'}
        onPress={() => setStep((current) => (current < steps.length - 1 ? current + 1 : 0))}
      />
    </DemoScroll>
  );
}

export function DemoPdf() {
  return (
    <DemoScroll>
      <DemoMark />
      <DocumentView {...demoDocument()} onBack={() => openClinical('termos')} />
    </DemoScroll>
  );
}

export function DemoAudit() {
  const rows = [
    ['17/12/2026 · 09:10', 'Página visual aberta na demonstração.'],
    ['17/12/2026 · 09:12', 'Texto do termo exibido, sem download.'],
    ['17/12/2026 · 09:14', 'Traço local iniciado e descartável.'],
    ['17/12/2026 · 09:15', 'Nenhum evento foi escrito na auditoria real.'],
  ];
  const theme = useTheme();

  return (
    <DemoScroll>
      <DemoMark />
      <DemoHero
        kicker="Auditoria"
        title="Histórico documental de exemplo"
        detail="A lista mostra como o rastro aparecerá. Ela não lê a tabela de auditoria."
        parent="termos"
      />
      {rows.map(([when, what]) => (
        <View key={when} style={[styles.logLine, { borderBottomColor: theme.border }]}>
          <ThemedText type="small" themeColor="textSecondary">
            {when}
          </ThemedText>
          <ThemedText>{what}</ThemedText>
        </View>
      ))}
    </DemoScroll>
  );
}

const styles = StyleSheet.create({
  docRow: {
    minHeight: 64,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space[3],
    paddingHorizontal: Space[2],
  },
  docCopy: {
    flex: 1,
  },
  logLine: {
    gap: Space[1],
    paddingVertical: Space[3],
    borderBottomWidth: 1,
  },
  compare: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space[2],
  },
  panel: {
    flexGrow: 1,
    flexBasis: 220,
    minHeight: 180,
    borderRadius: Radius.card,
    padding: Space[4],
    justifyContent: 'space-between',
  },
});
