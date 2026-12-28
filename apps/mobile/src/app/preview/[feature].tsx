import { Redirect, useLocalSearchParams } from "expo-router";
import { canEnterApp } from "../../features/account/account-access";
import { isFeaturePageId } from "../../features/discover/feature-pages";
import { FeaturePreview } from "../../features/discover/feature-preview";
import { useAppSelector } from "../../store";

export default function HomeFeaturePreviewScreen() {
  const { feature } = useLocalSearchParams<{ feature: string }>();
  const signedIn = useAppSelector((state) => canEnterApp(state.account));
  const home = signedIn ? "/(tabs)" : "/";

  if (!isFeaturePageId(feature)) return <Redirect href={home} />;
  return <FeaturePreview feature={feature} fallback={home} signedIn={signedIn} />;
}
