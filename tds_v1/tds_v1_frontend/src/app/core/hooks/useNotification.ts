import { NotificationContext } from "@app/contexts/NotificationContext";
import { useContext } from "react";

export const useNotification = () => {
  const context = useContext(NotificationContext);
  return context;
};