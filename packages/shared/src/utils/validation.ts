// Validation pour l'UX uniquement : le backend revalide tout (le mobile n'est
// jamais une frontière de sécurité).

// Les emails sont envoyés en minuscules : le backend compare l'email tel
// quel à la connexion, il faut donc la même forme partout (profil, connexion).
export function normaliserEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function emailEstValide(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normaliserEmail(email));
}
