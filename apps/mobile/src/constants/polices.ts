import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { Archivo_800ExtraBold, Archivo_900Black } from "@expo-google-fonts/archivo";
import {
  SpaceMono_400Regular,
  SpaceMono_700Bold,
} from "@expo-google-fonts/space-mono";

import { TYPOGRAPHIE } from "@/constants/theme";

// Fichiers de police enregistrés sous les noms de famille de TYPOGRAPHIE,
// à passer tels quels à `useFonts`.
export const POLICES_A_CHARGER = {
  [TYPOGRAPHIE.interface]: PlusJakartaSans_400Regular,
  [TYPOGRAPHIE.interfaceMoyen]: PlusJakartaSans_500Medium,
  [TYPOGRAPHIE.interfaceDemiGras]: PlusJakartaSans_600SemiBold,
  [TYPOGRAPHIE.interfaceGras]: PlusJakartaSans_700Bold,
  [TYPOGRAPHIE.interfaceExtraGras]: PlusJakartaSans_800ExtraBold,
  [TYPOGRAPHIE.titres]: Archivo_800ExtraBold,
  [TYPOGRAPHIE.titresNoir]: Archivo_900Black,
  [TYPOGRAPHIE.technique]: SpaceMono_400Regular,
  [TYPOGRAPHIE.techniqueGras]: SpaceMono_700Bold,
};
