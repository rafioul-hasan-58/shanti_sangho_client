"use client";

import { useEffect } from "react";

export default function LandingMotion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.classList.add("club-enter");
          observer.unobserve(target);
        }
      }
    }, { rootMargin: "0px 0px 32px" });
    // Only animate content below the initial viewport. Nothing is hidden before hydration.
    document.querySelectorAll(".club-home [data-reveal]").forEach((node) => {
      if (node.getBoundingClientRect().top >= window.innerHeight) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}
