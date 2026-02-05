import { AppLoaderContext } from "@app/contexts/LoaderContext";
import { useContext } from "react";

export const useLoader = () => {
  const context = useContext(AppLoaderContext);
  return context;
}
