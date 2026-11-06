import { Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CollapsibleTrigger } from "@/components/ui/Collapsible";

type InfoToggleButtonProps = {
  label: string;
};

export const InfoToggleButton = ({ label }: InfoToggleButtonProps) => (
  <CollapsibleTrigger asChild>
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      className="data-[state=open]:bg-muted"
    >
      <Info />
    </Button>
  </CollapsibleTrigger>
);
