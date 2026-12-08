import { EcranBientot } from "@/components/ui/EcranBientot";

// Hors périmètre du sprint actuel (scan de billet).
export default function EcranScan() {
  return (
    <EcranBientot
      titre="Scan"
      message="Le scan de billet arrive avec la section Billets."
    />
  );
}
