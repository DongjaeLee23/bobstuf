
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
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerFooter,
  DrawerClose,
} from '@/components/ui/drawer';
import { Button } from './button';

type ResponsiveDialogProps = React.ComponentProps<typeof Dialog> &
  React.ComponentProps<typeof Drawer>;

const ResponsiveDialog = ({ ...props }: ResponsiveDialogProps) => {
  const isMobile = useIsMobile();
  const DialogComponent = isMobile ? Drawer : Dialog;
  return <DialogComponent {...props} />;
};

const ResponsiveDialogTrigger = ({ ...props }: React.ComponentProps<typeof DialogTrigger>) => {
  const isMobile = useIsMobile();
  const TriggerComponent = isMobile ? DrawerTrigger : DialogTrigger;
  return <TriggerComponent {...props} />;
};

const ResponsiveDialogClose = ({ ...props }: React.ComponentProps<typeof DrawerClose>) => {
    const isMobile = useIsMobile();
    if (isMobile) {
        return <DrawerClose {...props} />;
    }
    // Dialog has its own close button inside DialogContent
    return null;
};

const ResponsiveDialogContent = ({ children, ...props }: React.ComponentProps<typeof DialogContent>) => {
  const isMobile = useIsMobile();
  const ContentComponent = isMobile ? DrawerContent : DialogContent;
  return <ContentComponent {...props}>
     <div className={isMobile ? "px-4" : ""}>{children}</div>
  </ContentComponent>;
};

const ResponsiveDialogHeader = ({ ...props }: React.ComponentProps<typeof DialogHeader>) => {
  const isMobile = useIsMobile();
  const HeaderComponent = isMobile ? DrawerHeader : DialogHeader;
  return <HeaderComponent {...props} />;
};

const ResponsiveDialogTitle = ({ ...props }: React.ComponentProps<typeof DialogTitle>) => {
  const isMobile = useIsMobile();
  const TitleComponent = isMobile ? DrawerTitle : DialogTitle;
  return <TitleComponent {...props} />;
};

const ResponsiveDialogDescription = ({
  ...props
}: React.ComponentProps<typeof DialogDescription>) => {
  const isMobile = useIsMobile();
  const DescriptionComponent = isMobile ? DrawerDescription : DialogDescription;
  return <DescriptionComponent {...props} />;
};

const ResponsiveDialogFooter = ({ children, ...props }: React.ComponentProps<typeof DialogFooter>) => {
    const isMobile = useIsMobile();
    const FooterComponent = isMobile ? DrawerFooter : DialogFooter;
    return (
        <FooterComponent {...props}>
            {children}
            {isMobile && <DrawerClose asChild><Button variant="outline">Cancel</Button></DrawerClose>}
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
