
'use client';

import * as React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  NestedDrawer,
  NestedDrawerClose,
  NestedDrawerContent,
  NestedDrawerDescription,
  NestedDrawerFooter,
  NestedDrawerHeader,
  NestedDrawerRoot,
  NestedDrawerTitle,
  NestedDrawerTrigger,
} from '@/components/ui/nested-drawer';
import { Button } from './button';

type ResponsiveDialogProps = React.ComponentProps<typeof Dialog> &
  React.ComponentProps<typeof NestedDrawer>;

const ResponsiveDialog = ({ open, onOpenChange, ...props }: ResponsiveDialogProps) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    // For mobile, we might need to wrap with NestedDrawerRoot if we have nested drawers
    // but for a simple dialog-as-drawer, regular Drawer is fine.
    // If nesting is needed, this implementation will change.
    return <NestedDrawer open={open} onOpenChange={onOpenChange} {...props} />;
  }
  
  return <Dialog open={open} onOpenChange={onOpenChange} {...props} />;
};

const ResponsiveDialogTrigger = ({ ...props }: React.ComponentProps<typeof DialogTrigger>) => {
  const isMobile = useIsMobile();
  const TriggerComponent = isMobile ? NestedDrawerTrigger : DialogTrigger;
  return <TriggerComponent {...props} />;
};

const ResponsiveDialogClose = ({ ...props }: React.ComponentProps<typeof NestedDrawerClose>) => {
    const isMobile = useIsMobile();
    if (isMobile) {
        return <NestedDrawerClose {...props} />;
    }
    // Dialog has its own close button inside DialogContent
    return null;
};

const ResponsiveDialogContent = ({ children, className, ...props }: React.ComponentProps<typeof DialogContent>) => {
  const isMobile = useIsMobile();
  
  if (isMobile) {
    return (
        <NestedDrawerContent className={className} {...props}>
            <div className="p-4 overflow-y-auto">{children}</div>
        </NestedDrawerContent>
    );
  }

  return (
    <DialogContent className={className} {...props}>
       <div>{children}</div>
    </DialogContent>
  );
};

const ResponsiveDialogHeader = ({ ...props }: React.ComponentProps<typeof DialogHeader>) => {
  const isMobile = useIsMobile();
  const HeaderComponent = isMobile ? NestedDrawerHeader : DialogHeader;
  return <HeaderComponent {...props} />;
};

const ResponsiveDialogTitle = ({ ...props }: React.ComponentProps<typeof DialogTitle>) => {
  const isMobile = useIsMobile();
  const TitleComponent = isMobile ? NestedDrawerTitle : DialogTitle;
  return <TitleComponent {...props} />;
};

const ResponsiveDialogDescription = ({
  ...props
}: React.ComponentProps<typeof DialogDescription>) => {
  const isMobile = useIsMobile();
  const DescriptionComponent = isMobile ? NestedDrawerDescription : DialogDescription;
  return <DescriptionComponent {...props} />;
};

const ResponsiveDialogFooter = ({ children, ...props }: React.ComponentProps<typeof DialogFooter>) => {
    const isMobile = useIsMobile();
    const FooterComponent = isMobile ? NestedDrawerFooter : DialogFooter;
    return (
        <FooterComponent {...props}>
            {children}
            {isMobile && <NestedDrawerClose asChild><Button variant="outline">Cancel</Button></NestedDrawerClose>}
        </FooterComponent>
    );
};


export {
  ResponsiveDialog,
  ResponsiveDialogTrigger,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogClose,
};
