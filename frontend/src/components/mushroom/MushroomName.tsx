type MushroomNameProps = {
  name: string;
  scientificName: string;
};

export const MushroomName = ({ name, scientificName }: MushroomNameProps) => (
  <span className="flex min-w-0 flex-col gap-0.5">
    <span className="truncate font-medium">{name}</span>
    <span className="truncate text-xs font-normal italic text-muted-foreground">
      {scientificName}
    </span>
  </span>
);
