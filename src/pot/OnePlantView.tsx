import { Canvas, Circle, Oval, Path, Rect, Skia } from '@shopify/react-native-skia';
import { useWindowDimensions } from 'react-native';

import { potColors } from '../theme/potColors';
import type { SownPot } from './potTypes';

type BuiltPath = ReturnType<ReturnType<typeof Skia.PathBuilder.Make>['build']>;

function plantPath(draw: (builder: ReturnType<typeof Skia.PathBuilder.Make>) => void): BuiltPath {
  const builder = Skia.PathBuilder.Make();
  draw(builder);
  return builder.build();
}

function tallPot(cx: number, rimY: number, rimW: number, bodyH: number): BuiltPath {
  const left = cx - rimW / 2;
  const right = cx + rimW / 2;
  const foot = rimW * 0.58;
  const baseY = rimY + bodyH;
  return plantPath((b) => {
    b.moveTo(left + 8, rimY);
    b.lineTo(right - 8, rimY);
    b.lineTo(cx + foot / 2, baseY);
    b.lineTo(cx - foot / 2, baseY);
    b.close();
  });
}

function stem(cx: number, soilY: number, height: number, thick: number): BuiltPath {
  return plantPath((b) => {
    b.moveTo(cx - thick, soilY);
    b.lineTo(cx + thick, soilY);
    b.lineTo(cx + thick * 0.7, soilY - height);
    b.lineTo(cx - thick * 0.7, soilY - height);
    b.close();
  });
}

function blade(cx: number, tipY: number, lean: number, length: number, wide: number): BuiltPath {
  return plantPath((b) => {
    b.moveTo(cx, tipY + length);
    b.quadTo(cx + lean + wide, tipY + length * 0.5, cx + lean, tipY);
    b.quadTo(cx + lean - wide * 0.35, tipY + length * 0.5, cx, tipY + length);
    b.close();
  });
}

type Props = {
  pot: SownPot;
};

export function OnePlantView({ pot }: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.max(320, screenWidth);
  const height = 520;
  const cx = width / 2;
  const rimW = 168;
  const bodyH = 150;
  const rimY = height - 70 - bodyH;
  const soilY = rimY + 28;
  const soilW = rimW * 0.7;

  return (
    <Canvas style={{ width, height }}>
      <Rect x={0} y={0} width={width} height={height} color={potColors.field} />
      <Path path={tallPot(cx, rimY, rimW, bodyH)} color={potColors.clay} style="fill" />
      <Path path={tallPot(cx, rimY, rimW, bodyH)} color={potColors.clayDark} style="stroke" strokeWidth={2} />
      <Rect x={cx - rimW / 2} y={rimY - 8} width={rimW} height={18} color={potColors.clayDark} />
      <Oval x={cx - soilW / 2} y={soilY - 10} width={soilW} height={24} color={potColors.soil} />
      <ClosePlant pot={pot} cx={cx} soilY={soilY} />
    </Canvas>
  );
}

function ClosePlant({ pot, cx, soilY }: { pot: SownPot; cx: number; soilY: number }) {
  if (pot.stage === 'seed') {
    return (
      <>
        <Oval x={cx - 16} y={soilY - 6} width={32} height={18} color={potColors.seed} />
        <Circle cx={cx} cy={soilY + 2} r={4} color={potColors.clayDark} />
      </>
    );
  }
  if (pot.stage === 'shoot') {
    return (
      <>
        <Path path={stem(cx, soilY, 78, 4)} color={potColors.shoot} style="fill" />
        <Oval x={cx - 42} y={soilY - 96} width={36} height={22} color={potColors.shoot} />
        <Oval x={cx + 6} y={soilY - 90} width={36} height={22} color={potColors.shoot} />
      </>
    );
  }
  return (
    <>
      <Path path={stem(cx, soilY, 150, 5)} color={potColors.leaf} style="fill" />
      <Path path={blade(cx, soilY - 220, -48, 110, 52)} color={potColors.leaf} style="fill" />
      {pot.leafOpen ? <Path path={blade(cx, soilY - 196, 54, 96, 44)} color={potColors.shoot} style="fill" /> : null}
      <Circle cx={cx} cy={soilY - 140} r={5} color={potColors.accent} />
    </>
  );
}
