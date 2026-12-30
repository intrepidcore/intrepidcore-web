/** Messages portés par l'adresse après un passage ailleurs : seuls ces codes s'affichent, jamais un texte reçu. */
export const ERREURS: Record<string, string> = {
  google_ferme: "La connexion avec Google n'est pas encore ouverte. Utilisez votre adresse et votre mot de passe.",
  google_annule: "La connexion avec Google a été annulée.",
  google_echec: "Google n'a pas confirmé la connexion. Recommencez.",
  google_adresse: "Google n'a pas confirmé votre adresse. Créez votre compte par courriel.",
  google_autre: "Ce compte est déjà relié à un autre compte Google.",
  google_a_relier: "Un compte existe déjà avec cette adresse. Connectez-vous avec votre mot de passe, puis reliez Google depuis votre compte.",
};
export const FAITS: Record<string, string> = {
  ouvert: "Votre compte est ouvert.",
  mot: "Votre mot de passe a changé. Les autres navigateurs sont déconnectés.",
  google: "Google est relié à votre compte.",
  sortie: "Vous êtes déconnecté.",
  supprime: "Votre compte est supprimé. Vos projets restent sur vos ordinateurs.",
};
