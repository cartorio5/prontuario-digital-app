import { useCallback, useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
  type PointerEvent,
} from 'react-native';

import { AsyncFrameView } from '@/components/clinical/async-frame';
import { ThemedText } from '@/components/themed-text';
import { ClinicalAlert } from '@/components/ui/clinical-alert';
import { DocumentSheet } from '@/components/ui/document-sheet';
import { ScreenHeader } from '@/components/ui/screen-header';
import { StatusBadge } from '@/components/ui/status-badge';
import { SurfaceCard } from '@/components/ui/surface-card';
import { TextAction } from '@/components/ui/text-action';
import { Radius, Space, Touch } from '@/constants/theme';
import type {
  DocumentViewModel,
  FaceMapViewModel,
  GalleryViewModel,
  OdontogramViewModel,
  SignatureViewModel,
  TermsViewModel,
  ToothItem,
  ToothMark,
} from '@/features/clinical/models';
import { getDeviceLayout } from '@/lib/layout';
import { useTheme } from '@/hooks/use-theme';

export function OdontogramView(model: OdontogramViewModel) {
  const upper = model.teeth.filter((tooth) => tooth.arch === 'upper');
  const lower = model.teeth.filter((tooth) => tooth.arch === 'lower');
  const selected = model.teeth.find((tooth) => tooth.id === model.selectedId);

  return (
    <View style={styles.stack}>
      <ScreenHeader
        kicker="Odontograma"
        title={selected ? `Dente ${selected.id}` : 'Arcada'}
        onBack={model.onBack}
      />
      <AsyncFrameView frame={model}>
        <SurfaceCard>
          <Arch teeth={upper} label="Arcada superior" selectedId={model.selectedId} onSelect={model.onSelect} />
          <Arch teeth={lower} label="Arcada inferior" selectedId={model.selectedId} onSelect={model.onSelect} />
        </SurfaceCard>
        <View style={styles.legend}>
          {model.legend.map((item) => (
            <LegendSwatch key={item.label} mark={item.mark} label={item.label} />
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

function toothWidth(id: string): number {
  const kind = Number(id.slice(-1));
  if (kind <= 2) {
    return 28;
  }
  if (kind === 3) {
    return 30;
  }
  if (kind <= 5) {
    return 32;
  }
  return 36;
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
  return (
    <View style={styles.stack}>
      <ThemedText type="eyebrow" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator style={styles.archScroll}>
        <View style={styles.arch}>
          {teeth.map((tooth, index) => (
            <ToothButton
              key={tooth.id}
              tooth={tooth}
              selected={tooth.id === selectedId}
              lift={Math.abs(index - (teeth.length - 1) / 2)}
              onSelect={onSelect}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function ToothButton({
  tooth,
  selected,
  lift,
  onSelect,
}: {
  tooth: ToothItem;
  selected: boolean;
  lift: number;
  onSelect: (id: string) => void;
}) {
  const theme = useTheme();
  const width = toothWidth(tooth.id);
  const crownColor = selected ? theme.jade : tooth.mark === 'restored' ? theme.sage : theme.backgroundElement;
  const borderColor = tooth.mark === 'observed' ? theme.warning : selected ? theme.accent : theme.border;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Dente ${tooth.id}`}
      accessibilityState={{ selected }}
      onPress={() => onSelect(tooth.id)}
      style={[styles.tooth, { marginTop: lift * 2, minWidth: Touch.min, minHeight: Touch.min }]}>
      <View
        style={[
          styles.crown,
          {
            width,
            backgroundColor: crownColor,
            borderColor,
            borderWidth: tooth.mark === 'observed' || selected ? 2 : 1,
          },
        ]}>
        <ThemedText type="smallBold" style={{ color: selected ? theme.onAccent : theme.text, fontSize: 11 }}>
          {tooth.id}
        </ThemedText>
      </View>
      <View
        style={[
          styles.root,
          {
            width: Math.max(10, width * 0.38),
            backgroundColor: selected ? theme.accent : theme.muted,
            borderColor,
          },
        ]}
      />
    </Pressable>
  );
}

function LegendSwatch({ mark, label }: { mark: ToothMark | 'selected'; label: string }) {
  const theme = useTheme();
  const backgroundColor =
    mark === 'selected' ? theme.jade : mark === 'restored' ? theme.sage : theme.backgroundElement;
  const borderColor = mark === 'observed' ? theme.warning : theme.border;

  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor, borderColor, borderWidth: mark === 'observed' ? 2 : 1 }]} />
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

export function FaceMapView(model: FaceMapViewModel) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const tablet = getDeviceLayout(width, height) === 'tablet';
  const selected = model.regions.find((region) => region.id === model.selectedId) ?? model.regions[0];
  const faceWidth = Math.min(280, Math.max(220, width - 64));

  return (
    <View style={styles.stack}>
      <ScreenHeader
        kicker="Esquema não validado"
        title={selected ? selected.label : 'Mapa facial'}
        detail={model.disclaimer}
        onBack={model.onBack}
      />
      <AsyncFrameView frame={model}>
        <View style={[styles.split, tablet ? styles.splitRow : null]}>
          <View
            style={[
              styles.face,
              {
                width: faceWidth,
                height: faceWidth * 1.28,
                backgroundColor: theme.sage,
                borderColor: theme.border,
              },
            ]}>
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
                  style={[
                    styles.region,
                    { borderBottomColor: theme.border, backgroundColor: active ? theme.sage : 'transparent' },
                  ]}>
                  <ThemedText type="smallBold">{region.label}</ThemedText>
                </Pressable>
              );
            })}
            {selected ? (
              <ThemedText type="small" themeColor="textSecondary">
                {selected.note}
              </ThemedText>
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
      <ScreenHeader kicker="Galeria" title={selected?.label ?? 'Fotografias'} onBack={model.onBack} />
      <AsyncFrameView frame={model}>
        <View style={[styles.stage, { backgroundColor: theme.sage, borderColor: theme.border }]}>
          <ThemedText type="subtitle">{selected?.label}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {selected?.caption}
          </ThemedText>
          <ThemedText type="smallBold">Sem fotografia real</ThemedText>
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
                style={[
                  styles.tile,
                  {
                    backgroundColor: active ? theme.accent : theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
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
      <ScreenHeader kicker="Termos" title="Documentos da ficha" onBack={model.onBack} />
      <AsyncFrameView frame={model}>
        {model.terms.map((term) => (
          <Pressable
            key={term.id}
            accessibilityRole="button"
            onPress={() => model.onOpen(term.id)}
            style={[styles.term, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
            <View style={styles.termCopy}>
              <ThemedText type="smallBold">{term.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {term.personLabel}
              </ThemedText>
            </View>
            <StatusBadge label={term.stateLabel} tone={term.tone} />
          </Pressable>
        ))}
      </AsyncFrameView>
    </View>
  );
}

export function DocumentView(model: DocumentViewModel) {
  return (
    <View style={styles.stack}>
      <ScreenHeader kicker={model.kicker} title={model.title} onBack={model.onBack} />
      <AsyncFrameView frame={model}>
        <DocumentSheet footer={model.disclaimer}>
          {model.paragraphs.map((paragraph) => (
            <ThemedText key={paragraph} type="reading">
              {paragraph}
            </ThemedText>
          ))}
        </DocumentSheet>
      </AsyncFrameView>
    </View>
  );
}

export function SignatureView(model: SignatureViewModel) {
  const theme = useTheme();
  const drawing = useRef(false);
  const [strokes, setStrokes] = useState<{ x: number; y: number }[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const addPointAt = useCallback((x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return;
    }
    setNotice(null);
    setStrokes((current) => {
      const last = current[current.length - 1];
      if (!last) {
        return [{ x, y }];
      }
      const dx = x - last.x;
      const dy = y - last.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 1) {
        return current;
      }
      const steps = Math.min(32, Math.max(1, Math.round(distance / 3)));
      const next = [...current];
      for (let step = 1; step <= steps; step += 1) {
        next.push({
          x: last.x + (dx * step) / steps,
          y: last.y + (dy * step) / steps,
        });
      }
      return next;
    });
  }, []);
  const addPoint = useCallback(
    (event: GestureResponderEvent) => {
      addPointAt(event.nativeEvent.locationX, event.nativeEvent.locationY);
    },
    [addPointAt],
  );
  const addPointer = useCallback(
    (event: PointerEvent) => {
      const native = event.nativeEvent as PointerEvent['nativeEvent'] & {
        offsetX?: number;
        offsetY?: number;
        locationX?: number;
        locationY?: number;
      };
      addPointAt(native.offsetX ?? native.locationX ?? 0, native.offsetY ?? native.locationY ?? 0);
    },
    [addPointAt],
  );
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: addPoint,
        onPanResponderMove: addPoint,
      }),
    [addPoint],
  );

  return (
    <View style={styles.stack}>
      <ScreenHeader
        kicker="Sem validade jurídica"
        title={model.title}
        detail={model.detail}
        onBack={model.onBack}
      />
      <AsyncFrameView frame={model}>
        <View
          accessibilityLabel="Área de traço demonstrativo"
          accessibilityRole="image"
          {...responder.panHandlers}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={addPoint}
          onResponderMove={addPoint}
          onPointerDown={(event) => {
            drawing.current = true;
            addPointer(event);
          }}
          onPointerMove={(event) => {
            if (drawing.current) {
              addPointer(event);
            }
          }}
          onPointerUp={() => {
            drawing.current = false;
          }}
          onPointerLeave={() => {
            drawing.current = false;
          }}
          style={[
            styles.pad,
            { borderColor: theme.border, backgroundColor: theme.backgroundElement },
          ]}>
          {strokes.map((point, index) => (
            <View
              key={`${point.x}-${point.y}-${index}`}
              pointerEvents="none"
              style={[styles.ink, { left: point.x - 2, top: point.y - 2, backgroundColor: theme.accent }]}
            />
          ))}
          <ThemedText type="small" themeColor="textSecondary">
            {strokes.length > 0 ? 'Traço local, só nesta tela.' : 'Arraste para ver o traço. Ele não é guardado.'}
          </ThemedText>
        </View>
        <View style={styles.signatureActions}>
          <TextAction
            label="Limpar traço"
            onPress={() => {
              setStrokes([]);
              setNotice('O traço foi limpo. Nada foi guardado.');
            }}
          />
          <TextAction
            label="Confirmar nesta tela"
            onPress={() => {
              setNotice(
                strokes.length > 0
                  ? 'A confirmação ficou apenas nesta tela. O traço não foi guardado nem enviado.'
                  : 'Desenhe um traço antes de confirmar nesta tela.',
              );
            }}
          />
          <TextAction
            label="Descartar traço"
            onPress={() => {
              setStrokes([]);
              setNotice('O traço foi descartado. Nada foi enviado.');
            }}
          />
        </View>
        {notice ? <ThemedText type="small">{notice}</ThemedText> : null}
        <ClinicalAlert label="Aviso" detail={model.disclaimer} />
      </AsyncFrameView>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Space[4], width: '100%', maxWidth: '100%' },
  signatureActions: { gap: Space[1] },
  split: { gap: Space[4] },
  splitRow: { flexDirection: 'row', alignItems: 'flex-start' },
  flex: { flex: 1, minWidth: 0, gap: Space[2] },
  termCopy: { flexGrow: 1, flexShrink: 1, flexBasis: 180, minWidth: 160, gap: Space[1] },
  archScroll: { width: '100%', maxWidth: '100%' },
  arch: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, paddingVertical: Space[3], paddingHorizontal: Space[1] },
  tooth: { alignItems: 'center', justifyContent: 'flex-end' },
  crown: {
    height: 34,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  root: {
    height: 14,
    marginTop: -1,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 1,
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: Space[3] },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Space[2] },
  swatch: { width: 14, height: 14, borderRadius: Radius.indicator },
  face: {
    alignSelf: 'center',
    borderWidth: 1,
    borderTopLeftRadius: 140,
    borderTopRightRadius: 140,
    borderBottomLeftRadius: 110,
    borderBottomRightRadius: 90,
    position: 'relative',
  },
  brow: { position: 'absolute', top: '28%', left: '30%', width: '40%', height: 3, borderRadius: Radius.pill },
  eyes: {
    position: 'absolute',
    top: '34%',
    left: '22%',
    right: '22%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  eye: { width: 32, height: 14, borderWidth: 2, borderRadius: Radius.pill },
  nose: { position: 'absolute', top: '46%', left: '48%', width: 8, height: 32, borderRadius: Radius.pill },
  mouth: { position: 'absolute', top: '62%', left: '38%', width: '24%', height: 8, borderRadius: Radius.pill },
  point: {
    position: 'absolute',
    width: 18,
    height: 18,
    marginLeft: -9,
    marginTop: -9,
    borderWidth: 2,
    borderRadius: Radius.pill,
  },
  region: {
    minHeight: Touch.min,
    borderBottomWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: Space[2],
  },
  stage: {
    minHeight: 148,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[4],
    justifyContent: 'flex-end',
    gap: Space[2],
  },
  mosaic: { flexDirection: 'row', flexWrap: 'wrap', gap: Space[2] },
  tile: {
    width: '47%',
    minWidth: 140,
    flexGrow: 1,
    minHeight: 96,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[3],
    justifyContent: 'space-between',
  },
  term: {
    minHeight: Touch.row,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Space[3],
    paddingHorizontal: Space[4],
    paddingVertical: Space[3],
    borderWidth: 1,
    borderRadius: Radius.card,
  },
  pad: {
    minHeight: 220,
    borderWidth: 1,
    borderRadius: Radius.card,
    padding: Space[3],
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  ink: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: Radius.pill,
  },
});
