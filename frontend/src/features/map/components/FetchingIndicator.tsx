import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export const FetchingIndicator = () => (
  <Badge variant="secondary" className="absolute top-3 right-3 z-[1000] shadow">
    <Loader2 className="animate-spin" />
    Lade Fundorte…
  </Badge>
);
