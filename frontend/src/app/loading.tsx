import { ReturnIQLoadingScreen } from "@/components/loading/ReturnIQLoadingScreen";

export default function RouteLoading() {
  return (
    <ReturnIQLoadingScreen
      variant="compact"
      statusMessage="Loading application components..."
    />
  );
}
