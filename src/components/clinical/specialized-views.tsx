import { useMemo, useState } from 'react';
import { PanResponder, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AsyncFrameView } from '@/components/clinical/async-frame';
import { ThemedText } from '@/components/themed-text';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Radius, Spacing } from '@/constants/theme';
import type {
  DocumentViewModel,
  FaceMapViewModel,
  GalleryViewModel,
  OdontogramViewModel,
  SignatureViewModel,
  TermsViewModel,
  ToothMark,
} from '@/features/clinical/models';
import { useTheme } from '@/hooks/use-theme';

function Back({ onBack }: { onBack?: () => void }) {
  if (!onBack) {
    return null;
  }

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={onBack}>
      <ThemedText type="smallBold" themeColor="jade">
        Voltar
      </ThemedText>
    </Pressable>
  );
}

export function OdontogramView(model: OdontogramViewModel) {
  const upper = model.teeth.filter((tooth) => tooth.arch === 'upper');
  const lower = model.teeth.filter((tooth) => tooth.arch === 'lower');
  const selected = model.teeth.find((tooth) => tooth.id === model.selectedId);

  return (
    <View style={styles.stack}>
      <Back onBack={model.onBack} />
      <ThemedText type="eyebrow" themeColor="jade">
        Odontograma
      </ThemedText>
      <ThemedText type="brand" accessibilityRole="header">
        {selected ? `Dente ${selected.id}` : 'Arcada'}
      </ThemedText>
      <AsyncFrameView frame={model}>
        <Arch teeth={upper} label="Arcada superior" selectedId={model.selectedId} onSelect={model.onSelect} />
        <Arch teeth={lower} label="Arcada inferior" selectedId={model.selectedId} onSelect={model.onSelect} />
        <View style={styles.legend}>
          {model.legend.map((item) => (
            <ThemedText key={item.label} type="small" themeColor="textSecondary">
              {item.label}
            </ThemedText>
          ))}
        </View>
        <ThemedText>{model.note}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {selected ? markLabel(selected.mark) : ''}
        </ThemedText>
      </AsyncFrameView>
    </View>
  );
}

function markLabel(mark: ToothMark): string {
  if (mark === 'observed') {
    return 'Observado na prévia. Sem diagnóstico.';
  }
  if (mark === 'restored') {
    return 'Restaurado na prévia. Sem procedimento gravado.';
  }
  return 'Sem marca nesta prévia.';
}

function Arch({
  teeth,
  label,
  selectedId,
  onSelect,
}: {
  teeth: OdontogramViewModel['teeth'];
  label: string;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const theme = useTheme();

  return (
    <View style={styles.stack}>
      <ThemedText type="eyebrow" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.arch}>
          {teeth.map((tooth, index) => {
            const selected = tooth.id === selectedId;
            const lift = Math.abs(index - (teeth.length - 1) / 2);
            return (
              <Pressable
                key={tooth.id}
                accessibilityRole="button"
                accessibilityLabel={`Dente ${tooth.id}`}
                accessibilityState={{ selected }}
                onPress={() => onSelect(tooth.id)}
                style={{ marginTop: lift * 3 }}>
                <View
                  style={[
                    styles.crown,
                    {
                      backgroundColor: selected ? theme.jade : tooth.mark === 'restored' ? theme.sage : theme.backgroundElement,
                      borderColor: tooth.mark === 'observed' ? theme.warning : theme.border,
                    },
                  ]}>
                  <ThemedText type="smallBold" style={{ color: selected ? theme.onAccent : theme.text }}>
                    {tooth.id}
                  </ThemedText>
                </View>
                <View style={[styles.root, { backgroundColor: selected ? theme.accent : theme.muted }]} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

export function FaceMapView(model: FaceMapViewModel) {
  const theme = useTheme();
  const selected = model.regions.find((region) => region.id === model.selectedId) ?? model.regions[0];

  return (
    <View style={styles.stack}>
      <Back onBack={model.onBack} />
      <ThemedText type="eyebrow" themeColor="warning">
        Esquema não validado
      </ThemedText>
      <ThemedText type="brand" accessibilityRole="header">
        {selected ? selected.label : 'Mapa facial'}
      </ThemedText>
      <ThemedText>{model.disclaimer}</ThemedText>
      <AsyncFrameView frame={model}>
        <View style={styles.split}>
          <View style={[styles.face, { backgroundColor: theme.sage, borderColor: theme.border }]}>
            <View style={[styles.brow, { backgroundColor: theme.accent }]} />
            <View style={styles.eyes}>
              <View style={[styles.eye, { borderColor: theme.accent }]} />
              <View style={[styles.eye, { borderColor: theme.accent }]} />
            </View>
            <View style={[styles.nose, { backgroundColor: theme.champagne }]} />
            <View style={[styles.mouth, { backgroundColor: theme.accent }]} />
            {model.regions.map((region) => {
              const active = region.id === selected?.id;
              return (
                <Pressable
                  key={region.id}
                  accessibilityRole="button"
                  accessibilityLabel={region.label}
                  accessibilityState={{ selected: active }}
                  onPress={() => model.onSelect(region.id)}
                  style={[
                    styles.point,
                    {
                      top: `${region.y * 100}%`,
                      left: `${region.x * 100}%`,
                      backgroundColor: active ? theme.accent : theme.backgroundElement,
                      borderColor: theme.jade,
                    },
                  ]}
                />
              );
            })}
          </View>
          <View style={styles.flex}>
            {model.regions.map((region) => {
              const active = region.id === selected?.id;
              return (
                <Pressable
                  key={region.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => model.onSelect(region.id)}
                  style={[styles.region, { borderBottomColor: theme.border, backgroundColor: active ? theme.sage : 'transparent' }]}>
                  <ThemedText type="smallBold">{region.label}</ThemedText>
                </Pressable>
              );
            })}
            {selected ? (
              <SurfaceCard>
                <ThemedText type="smallBold">{selected.label}</ThemedText>
                <ThemedText type="small">{selected.note}</ThemedText>
              </SurfaceCard>
            ) : null}
          </View>
        </View>
      </AsyncFrameView>
    </View>
  );
}

export function GalleryView(model: GalleryViewModel) {
  const theme = useTheme();
  const selected = model.photos.find((photo) => photo.id === model.selectedId) ?? model.photos[0];

  return (
    <View style={styles.stack}>
      <Back onBack={model.onBack} />
      <ThemedText type="eyebrow" themeColor="jade">
        Galeria
      </ThemedText>
      <ThemedText type="brand" accessibilityRole="header">
        {selected?.label ?? 'Fotografias'}
      </ThemedText>
      <AsyncFrameView frame={model}>
        <View style={[styles.stage, { backgroundColor: theme.sage, borderColor: theme.border }]}>
          <ThemedText type="subtitle">{selected?.label}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {selected?.caption}
          </ThemedText>
        </View>
        <View style={styles.mosaic}>
          {model.photos.map((photo) => {
            const active = photo.id === selected?.id;
            return (
              <Pressable
                key={photo.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => model.onSelect(photo.id)}
                style={[styles.tile, { backgroundColor: active ? theme.accent : theme.backgroundElement, borderColor: theme.border }]}>
                <ThemedText type="smallBold" style={{ color: active ? theme.onAccent : theme.text }}>
                  {photo.label}
                </ThemedText>
                <ThemedText type="small" style={{ color: active ? theme.onAccent : theme.textSecondary }}>
                  Sem fotografia real
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </AsyncFrameView>
    </View>
  );
}

export function TermsView(model: TermsViewModel) {
  const theme = useTheme();

  return (
    <View style={styles.stack}>
      <Back onBack={model.onBack} />
      <ThemedText type="eyebrow" themeColor="jade">
        Termos
      </ThemedText>
      <ThemedText type="brand" accessibilityRole="header">
        Documentos da ficha
      </ThemedText>
      <AsyncFrameView frame={model}>
        {model.terms.map((term) => (
          <Pressable
            key={term.id}
            accessibilityRole="button"
            onPress={() => model.onOpen(term.id)}
            style={[styles.region, { borderBottomColor: theme.border }]}>
            <View style={styles.flex}>
              <ThemedText type="smallBold">{term.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {term.personLabel}
              </ThemedText>
            </View>
            <ThemedText type="eyebrow" themeColor={term.tone === 'success' ? 'success' : term.tone === 'warning' ? 'warning' : 'textSecondary'}>
              {term.stateLabel}
            </ThemedText>
          </Pressable>
        ))}
      </AsyncFrameView>
    </View>
  );
}

export function DocumentView(model: DocumentViewModel) {
  const theme = useTheme();

  return (
    <View style={styles.stack}>
      <Back onBack={model.onBack} />
      <ThemedText type="eyebrow" themeColor="jade">
        {model.kicker}
      </ThemedText>
      <ThemedText type="brand" accessibilityRole="header">
        {model.title}
      </ThemedText>
      <AsyncFrameView frame={model}>
        <View style={[styles.paper, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          {model.paragraphs.map((paragraph) => (
            <ThemedText key={paragraph}>{paragraph}</ThemedText>
          ))}
          <ThemedText type="small" themeColor="textSecondary">
            {model.disclaimer}
          </ThemedText>
        </View>
      </AsyncFrameView>
    </View>
  );
}

export function SignatureView(model: SignatureViewModel) {
  const theme = useTheme();
  const [points, setPoints] = useState(0);
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: () => {
          setPoints((value) => value + 1);
        },
      }),
    [],
  );

  return (
    <View style={styles.stack}>
      <Back onBack={model.onBack} />
      <ThemedText type="eyebrow" themeColor="warning">
        Sem validade jurídica
      </ThemedText>
      <ThemedText type="brand" accessibilityRole="header">
        {model.title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {model.detail}
      </ThemedText>
      <AsyncFrameView frame={model}>
        <View
          accessibilityLabel="Área de traço demonstrativo"
          {...responder.panHandlers}
          style={[styles.pad, { borderColor: theme.border, backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="small" themeColor="textSecondary">
            {points > 0 ? 'Traço local, só nesta tela.' : 'Arraste para ver o traço. Ele não é guardado.'}
          </ThemedText>
        </View>
        <ThemedText>{model.disclaimer}</ThemedText>
      </AsyncFrameView>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.three },
  split: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  flex: { flexGrow: 1, flexBasis: 220, gap: Spacing.one },
  arch: { flexDirection: 'row', gap: Spacing.two, paddingVertical: Spacing.three },
  crown: {
    width: 36,
    height: 32,
    borderWidth: 1,
    borderRadius: Radius.indicator,
    alignItems: 'center',
    justifyContent: 'center',
  },
  root: { alignSelf: 'center', width: 10, height: 12, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  face: {
    width: 220,
    height: 280,
    borderWidth: 1,
    borderTopLeftRadius: 110,
    borderTopRightRadius: 110,
    borderBottomLeftRadius: 90,
    borderBottomRightRadius: 70,
    position: 'relative',
  },
  brow: { position: 'absolute', top: 78, left: 66, width: 88, height: 3, borderRadius: Radius.pill },
  eyes: { position: 'absolute', top: 96, left: 58, flexDirection: 'row', gap: Spacing.four },
  eye: { width: 28, height: 14, borderWidth: 2, borderRadius: Radius.pill },
  nose: { position: 'absolute', top: 130, left: 106, width: 8, height: 28, borderRadius: Radius.pill },
  mouth: { position: 'absolute', top: 176, left: 86, width: 48, height: 8, borderRadius: Radius.pill },
  point: { position: 'absolute', width: 18, height: 18, marginLeft: -9, marginTop: -9, borderWidth: 2, borderRadius: Radius.pill },
  region: {
    minHeight: 44,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  stage: { minHeight: 140, borderWidth: 1, borderRadius: Radius.card, padding: Spacing.four, justifyContent: 'flex-end', gap: Spacing.two },
  mosaic: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  tile: { width: 148, minHeight: 88, borderWidth: 1, borderRadius: Radius.card, padding: Spacing.three, justifyContent: 'space-between' },
  paper: { borderWidth: 1, borderRadius: Radius.card, padding: Spacing.four, gap: Spacing.three },
  pad: { minHeight: 160, borderWidth: 1, borderRadius: Radius.card, padding: Spacing.three, justifyContent: 'flex-end' },
});
