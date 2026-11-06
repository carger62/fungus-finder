import { Collapsible as CollapsiblePrimitive } from 'radix-ui';

type CollapsibleProps = React.ComponentProps<typeof CollapsiblePrimitive.Root>;

export const Collapsible = ({ ...props }: CollapsibleProps) => (
  <CollapsiblePrimitive.Root data-slot='collapsible' {...props} />
);

type CollapsibleTriggerProps = React.ComponentProps<
  typeof CollapsiblePrimitive.CollapsibleTrigger
>;

export const CollapsibleTrigger = ({ ...props }: CollapsibleTriggerProps) => (
  <CollapsiblePrimitive.CollapsibleTrigger
    data-slot='collapsible-trigger'
    {...props}
  />
);

type CollapsibleContentProps = React.ComponentProps<
  typeof CollapsiblePrimitive.CollapsibleContent
>;

export const CollapsibleContent = ({ ...props }: CollapsibleContentProps) => (
  <CollapsiblePrimitive.CollapsibleContent
    data-slot='collapsible-content'
    {...props}
  />
);
