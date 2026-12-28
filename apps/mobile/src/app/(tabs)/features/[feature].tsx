import { Redirect, useLocalSearchParams } from "expo-router";
import { isFeaturePageId } from "../../../features/discover/feature-pages";
import { FeaturePreview } from "../../../features/discover/feature-preview";

export default function FeatureScreen() {
  const { feature } = useLocalSearchParams<{ feature: string }>();
  if (!isFeaturePageId(feature)) return <Redirect href="/(tabs)/features" />;
  return <FeaturePreview feature={feature} fallback="/(tabs)/features" signedIn />;
}
