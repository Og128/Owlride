import { useState, useCallback } from "react";

export function useToast(duration = 3200) {
  const [toast, setToast] = useState(null);

  const show = useCallback(
    (message, emoji = "✓") => {
      setToast({ message, emoji });
      setTimeout(() => setToast(null), duration);
    },
    [duration]
  );

  return { toast, show };
}
