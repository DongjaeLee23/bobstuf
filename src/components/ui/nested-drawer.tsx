"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "vaul"

import { cn } from "@/lib/utils"
import { Dialog, DialogContent } from "./dialog"

const NestedDrawer = ({
  shouldScaleBackground = true,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) => (
  <DrawerPrimitive.Root
    shouldScaleBackground={shouldScaleBackground}
    {...props}
  />
)
NestedDrawer.displayName = "Drawer"

const NestedDrawerTrigger = DrawerPrimitive.Trigger

const NestedDrawerPortal = DrawerPrimitive.Portal

const NestedDrawerClose = DrawerPrimitive.Close

const NestedDrawerOverlay = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Overlay
    ref={ref}
    className={cn("fixed inset-0 z-50 bg-black/80", className)}
    {...props}
  />
))
NestedDrawerOverlay.displayName = DrawerPrimitive.Overlay.displayName

const NestedDrawerContent = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content> & {
    
  }
>(({ className, children, ...props }, ref) => (
  <NestedDrawerPortal>
    <NestedDrawerOverlay />
    <DrawerPrimitive.Content
      ref={ref}
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-[10px] border bg-background",
        className
      )}
      {...props}
    >
        <div className="mx-auto mt-4 h-2 w-[100px] rounded-full bg-muted" />
        {children}
    </DrawerPrimitive.Content>
  </NestedDrawerPortal>
))
NestedDrawerContent.displayName = "DrawerContent"

const NestedDrawerHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("grid gap-1.5 p-4 text-center sm:text-left", className)}
    {...props}
  />
)
NestedDrawerHeader.displayName = "DrawerHeader"

const NestedDrawerFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("mt-auto flex flex-col gap-2 p-4", className)}
    {...props}
  />
)
NestedDrawerFooter.displayName = "DrawerFooter"

const NestedDrawerTitle = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Title
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
NestedDrawerTitle.displayName = DrawerPrimitive.Title.displayName

const NestedDrawerDescription = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
NestedDrawerDescription.displayName = DrawerPrimitive.Description.displayName

export function NestedDrawerRoot({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <DrawerPrimitive.NestedRoot open={open} onOpenChange={onOpenChange}>
      {children}
    </DrawerPrimitive.NestedRoot>
  );
}


export {
  NestedDrawer,
  NestedDrawerPortal,
  NestedDrawerOverlay,
  NestedDrawerTrigger,
  NestedDrawerClose,
  NestedDrawerContent,
  NestedDrawerHeader,
  NestedDrawerFooter,
  NestedDrawerTitle,
  NestedDrawerDescription,
}
