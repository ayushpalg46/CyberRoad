import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { App as CapApp } from "@capacitor/app";
import { initStoragePolyfill } from "./nativeBridge";
import CyberRoadmap from "./CyberRoadmap.jsx";
import "./index.css";

initStoragePolyfill();

if (Capacitor.isNativePlatform()) {
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  StatusBar.setBackgroundColor({ color: "#0a0e0c" }).catch(() => {});
  CapApp.addListener("backButton", ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back();
    } else {
      CapApp.exitApp();
    }
  });
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <CyberRoadmap />
  </StrictMode>
);
