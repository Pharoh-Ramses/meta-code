import { MOBILE_APP_NAME } from "../lib/mobileBranding";
import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";
import { withUniwind } from "uniwind";

const ThemedPath = withUniwind(Path);

export function T3Wordmark(props: {
  readonly height: number;
  readonly color?: ColorValue;
  readonly colorClassName?: string;
}) {
  const aspectRatio = 100 / 60;
  return (
    <Svg
      accessibilityLabel={MOBILE_APP_NAME}
      height={props.height}
      width={props.height * aspectRatio}
      viewBox="0 0 100 60"
    >
      <ThemedPath
        d="M37 9H24L3 30L24 51H37L16 30Z M63 9H76L97 30L76 51H63L84 30Z M54 1H65L46 59H35Z"
        color={props.color}
        colorClassName={props.colorClassName}
        fill="currentColor"
      />
    </Svg>
  );
}
