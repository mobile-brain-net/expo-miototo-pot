import { Canvas, Circle, Oval, Path, Rect, Skia, Text as SkiaText, matchFont } from '@shopify/react-native-skia';
import { Platform, useWindowDimensions } from 'react-native';

import { potColors } from '../theme/potColors';
import { potStageLabel } from './potStageLabel';
import type { SownPot } from './potTypes';

const ROW_HEIGHT = 420;

type BuiltPath = ReturnType<ReturnType<typeof Skia.PathBuilder.Make>['build']>;

function potPath(draw: (builder: ReturnType<typeof Skia.PathBuilder.Make>) => void): BuiltPath {
  const builder = Skia.PathBuilder.Make();
  draw(builder);
  return builder.build();
}

function letterMPath(x: number, y: number, size: number): BuiltPath {
  const sx = (u: number) => x + (u / 100) * size;
  const sy = (u: number) => y + (u / 100) * size;
  return potPath((b) => {
    b.moveTo(sx(8), sy(92));
    b.lineTo(sx(8), sy(8));
    b.lineTo(sx(28), sy(8));
    b.lineTo(sx(50), sy(52));
    b.lineTo(sx(72), sy(8));
    b.lineTo(sx(92), sy(8));
    b.lineTo(sx(92), sy(92));
    b.lineTo(sx(74), sy(92));
    b.lineTo(sx(74), sy(40));
    b.lineTo(sx(56), sy(78));
    b.lineTo(sx(44), sy(78));
    b.lineTo(sx(26), sy(40));
    b.lineTo(sx(26), sy(92));
    b.close();
  });
}

function clayBody(cx: number, rimY: number, rimW: number, bodyH: number): BuiltPath {
  const left = cx - rimW / 2;
  const right = cx + rimW / 2;
  const foot = rimW * 0.62;
  const baseY = rimY + bodyH;
  return potPath((b) => {
    b.moveTo(left + 4, rimY);
    b.lineTo(right - 4, rimY);
    b.lineTo(cx + foot / 2, baseY);
    b.lineTo(cx - foot / 2, baseY);
    b.close();
  });
}

function shootStem(cx: number, soilY: number, height: number): BuiltPath {
  return potPath((b) => {
    b.moveTo(cx - 1.6, soilY);
    b.lineTo(cx + 1.6, soilY);
    b.lineTo(cx + 1.2, soilY - height);
    b.lineTo(cx - 1.2, soilY - height);
    b.close();
  });
}

function leafBlade(cx: number, tipY: number, lean: number, length: number, wide: number): BuiltPath {
  return potPath((b) => {
    b.moveTo(cx, tipY + length);
    b.quadTo(cx + lean + wide, tipY + length * 0.45, cx + lean, tipY);
    b.quadTo(cx + lean - wide * 0.4, tipY + length * 0.45, cx, tipY + length);
    b.close();
  });
}

type Props = {
  pots: readonly SownPot[];
  selectedId: string | null;
};

export function PotRowView({ pots, selectedId }: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.max(320, screenWidth);
  const height = ROW_HEIGHT;
  const shelfY = height - 52;
  const fontFamily = Platform.select({ ios: 'Helvetica', default: 'sans-serif' }) ?? 'sans-serif';
  const placeFont = matchFont({ fontFamily, fontSize: 12, fontWeight: '700' });
  const stageFont = matchFont({ fontFamily, fontSize: 11, fontWeight: '600' });
  const letter = letterMPath(16, 12, 26);
  const gap = width / 3;

  return (
    <Canvas style={{ width, height }}>
      <Rect x={0} y={0} width={width} height={height} color={potColors.field} />
      <Path path={letter} color={potColors.accent} style="fill" opacity={0.85} />
      <Rect x={12} y={shelfY} width={width - 24} height={10} color={potColors.shelf} />
      <Rect x={12} y={shelfY + 10} width={width - 24} height={4} color={potColors.accent} opacity={0.45} />

      {pots.map((pot, index) => {
        const cx = gap * index + gap / 2;
        const rimW = 78;
        const bodyH = 70;
        const rimY = shelfY - bodyH;
        const selected = pot.id === selectedId;
        const body = clayBody(cx, rimY, rimW, bodyH);
        const soilY = rimY + 14;
        const soilW = rimW * 0.62;
        return (
          <PotFigure
            key={pot.id}
            pot={pot}
            cx={cx}
            rimY={rimY}
            rimW={rimW}
            body={body}
            soilY={soilY}
            soilW={soilW}
            selected={selected}
            placeFont={placeFont}
            stageFont={stageFont}
          />
        );
      })}
    </Canvas>
  );
}

function PotFigure({
  pot,
  cx,
  rimY,
  rimW,
  body,
  soilY,
  soilW,
  selected,
  placeFont,
  stageFont,
}: {
  pot: SownPot;
  cx: number;
  rimY: number;
  rimW: number;
  body: BuiltPath;
  soilY: number;
  soilW: number;
  selected: boolean;
  placeFont: ReturnType<typeof matchFont>;
  stageFont: ReturnType<typeof matchFont>;
}) {
  const rimH = 10;
  return (
    <>
      <Path path={body} color={selected ? potColors.accent : potColors.clay} style="fill" />
      <Path path={body} color={potColors.clayDark} style="stroke" strokeWidth={selected ? 2.4 : 1.4} />
      <Rect x={cx - rimW / 2} y={rimY - 4} width={rimW} height={rimH} color={potColors.clayDark} />
      <Oval x={cx - soilW / 2} y={soilY - 6} width={soilW} height={14} color={potColors.soil} />
      <PlantInPot pot={pot} cx={cx} soilY={soilY} />
      {placeFont ? (
        <SkiaText
          x={cx - pot.place.length * 3.1}
          y={rimY + 92}
          text={pot.place}
          font={placeFont}
          color={potColors.mark}
        />
      ) : null}
      {stageFont ? (
        <SkiaText
          x={cx - 46}
          y={rimY + 108}
          text={potStageLabel(pot)}
          font={stageFont}
          color={potColors.accent}
        />
      ) : null}
    </>
  );
}

function PlantInPot({ pot, cx, soilY }: { pot: SownPot; cx: number; soilY: number }) {
  if (pot.stage === 'seed') {
    return <Oval x={cx - 7} y={soilY - 4} width={14} height={9} color={potColors.seed} />;
  }
  if (pot.stage === 'shoot') {
    return (
      <>
        <Path path={shootStem(cx, soilY, 28)} color={potColors.shoot} style="fill" />
        <Oval x={cx - 16} y={soilY - 36} width={14} height={10} color={potColors.shoot} />
        <Oval x={cx + 2} y={soilY - 34} width={14} height={10} color={potColors.shoot} />
      </>
    );
  }
  return (
    <>
      <Path path={shootStem(cx, soilY, 52)} color={potColors.leaf} style="fill" />
      <Path path={leafBlade(cx, soilY - 78, -18, 40, 22)} color={potColors.leaf} style="fill" />
      {pot.leafOpen ? (
        <Path path={leafBlade(cx, soilY - 70, 20, 34, 18)} color={potColors.shoot} style="fill" />
      ) : null}
      <Circle cx={cx} cy={soilY - 52} r={3} color={potColors.accent} />
    </>
  );
}
