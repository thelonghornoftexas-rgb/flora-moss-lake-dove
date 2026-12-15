import { createFileRoute } from "@tanstack/react-router";
import { ShiproomApp } from "@/components/shiproom/shiproom-app";

export const Route = createFileRoute("/")({
  component: ShiproomApp,
});
