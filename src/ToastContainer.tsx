import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { View, Pressable, StyleSheet } from "react-native";

import { ToastMessage } from "./types";

type Props = {
  children: React.ReactNode;
  position: "top" | "bottom";
  toast: ToastMessage;
  dismiss: () => void;
};

export default function ToastContainer({
  toast,
  position,
  dismiss,
  children,
}: Props) {
  const [slide, setSlide] = useState(false);
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = document.createElement("div");
    el.style.zIndex = "10000";
    el.style.position = "relative";
    document.body.appendChild(el);
    setPortalEl(el);

    return () => {
      document.body.removeChild(el);
    };
  }, []);

  function onDismiss() {
    setSlide(false);
    setTimeout(dismiss, 250);
  }

  useEffect(() => {
    if (toast.duration) {
      const timeout = setTimeout(onDismiss, toast.duration);
      return () => clearTimeout(timeout);
    }
  }, [toast]);

  useEffect(() => {
    setSlide(true);
  }, []);

  const content = (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        styles.container,
        position === "bottom" && styles.positionBottom,
      ]}
    >
      <Pressable
        pointerEvents="auto"
        style={[
          styles.pressable,
          // @ts-ignore
          {
            transform: [
              {
                translateY: slide
                  ? position === "top"
                    ? 16
                    : -16
                  : position === "top"
                    ? "-100%"
                    : "100%",
              },
            ],
          },
        ]}
        onPress={onDismiss}
      >
        {children}
      </Pressable>
    </View>
  );

  if (portalEl) {
    return createPortal(content, portalEl);
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    // @ts-ignore
    position: "fixed",
    alignItems: "center",
    width: "100%",
    zIndex: 10000,
  },
  positionBottom: {
    justifyContent: "flex-end",
  },
  pressable: {
    // @ts-ignore
    transitionProperty: "transform",
    transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
    transitionDuration: "150ms",
  },
});
