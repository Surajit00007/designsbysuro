"use client";

import { useEffect } from "react";

let activeLocks = 0;
let restoreBody: (() => void) | null = null;

function lockBodyScroll() {
  activeLocks += 1;
  if (activeLocks !== 1) return;

  const body = document.body;
  const root = document.documentElement;
  const scrollY = window.scrollY;
  const previousBodyStyles = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight,
  };
  const previousRootStyles = {
    overflow: root.style.overflow,
    overscrollBehavior: root.style.overscrollBehavior,
    scrollBehavior: root.style.scrollBehavior,
  };
  const scrollbarWidth = window.innerWidth - root.clientWidth;

  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overflow = "hidden";
  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${Number.parseFloat(getComputedStyle(body).paddingRight) + scrollbarWidth}px`;
  }
  root.style.overflow = "hidden";
  root.style.overscrollBehavior = "none";

  restoreBody = () => {
    Object.assign(body.style, previousBodyStyles);
    Object.assign(root.style, previousRootStyles);
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, scrollY);
    root.style.scrollBehavior = previousRootStyles.scrollBehavior;
    restoreBody = null;
  };
}

function unlockBodyScroll() {
  activeLocks = Math.max(0, activeLocks - 1);
  if (activeLocks === 0) restoreBody?.();
}

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    lockBodyScroll();
    return unlockBodyScroll;
  }, [locked]);
}
