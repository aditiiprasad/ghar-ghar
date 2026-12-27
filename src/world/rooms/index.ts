import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/**
 * Rooms load in this order: what you can see from the gate comes first.
 * To add a room, create its module and append it here.
 */
export const roomModules: LazyExoticComponent<ComponentType>[] = [
  lazy(() => import("./Lawn")),
  lazy(() => import("./Garden")),
  lazy(() => import("./Living")),
  lazy(() => import("./Kitchen")),
  lazy(() => import("./Hall").then((m) => ({ default: m.Stairs }))),
  lazy(() => import("./Study")),
  lazy(() => import("./Bedroom")),
  lazy(() => import("./Wash")),
  lazy(() => import("./Hall")),
  lazy(() => import("./Pool")),
  lazy(() => import("./Yard")),
  lazy(() => import("./Upstairs")),
];
