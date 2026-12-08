import { EcranBientot } from "@/components/ui/EcranBientot";

// Écran provisoire : le texte des conditions d'utilisation et de la politique
// de confidentialité doit être rédigé et validé par un juriste (loi
// n° 2013-450) avant publication. Il remplacera cet écran.
export default function EcranConditions() {
  return (
    <EcranBientot
      titre="Conditions d'utilisation"
      message="Les conditions d'utilisation et la politique de confidentialité seront publiées ici."
    />
  );
}
