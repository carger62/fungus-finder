import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/Alert";

type MushroomListErrorProps = {
  message?: string;
};

export const MushroomListError = ({ message }: MushroomListErrorProps) => (
  <Alert variant="destructive">
    <AlertCircle />
    <AlertTitle>Pilze konnten nicht geladen werden</AlertTitle>
    <AlertDescription>{message}</AlertDescription>
  </Alert>
);
