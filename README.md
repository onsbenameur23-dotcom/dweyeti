# Mes Médicaments / دوياتي (Dweyeti)

Application mobile de rappel de médicaments pensée pour les personnes âgées et leurs familles en Tunisie.  
Construite avec **React Native**, **Expo (SDK 52)** et **TypeScript**.

## Fonctionnalités

- **4 langues avec support RTL automatique** : Français, Anglais, Arabe et Derja tunisienne (`دوياتي`) en lettres arabes.
- **Écran Aujourd’hui** : anneau de progression, prochaine prise, mise en évidence des prises en retard, boutons larges `Pris` / `Annuler`.
- **Notifications locales (14 jours)** : fonctionnent même app fermée, répétition automatique à `+10 min`, actions rapides **Pris** et **Reporter de 10 min**.
- **Rappel vocal** : lecture à voix haute dans la langue sélectionnée via `expo-speech`.
- **Gestion du stock et des ordonnances** : décrémentation automatique à chaque prise, alerte à `≤ 5` comprimés et rappel `7 jours` avant renouvellement.
- **Statistiques** : graphique en barres sur les 7 derniers jours.
- **Proche & WhatsApp** : préfixe tunisien `+216` automatique pour les numéros à 8 chiffres, alerte `wa.me` en cas de retard, partage et import de liste par code `DWEYETI:`.
- **100 % local** : stockage sur l’appareil (`AsyncStorage`) sans compte ni serveur, avec sauvegarde et restauration en **JSON**.
- **Design accessible** : thème vert profond (`#14583a → #2f9b69`), mode sombre automatique, polices **Fraunces**, **Nunito Sans** et **Noto Sans Arabic**, zones tactiles ≥ 48 px.

## Version web avec Sahbi (assistant et voix tunisienne)

- `web/index.html` + `web/server.py` : site et relais Gemini (port 8095).
- `web/tts_server.py` : voix locale avec [voxcpm-tn](https://huggingface.co/Code-Quasar/voxcpm-tn) (port 8096).
- La voix tunisienne est générée par IA. Sur un MacBook Air M4, une phrase courte a pris environ 3 min 30 (10 étapes) : c'est un prototype.
- Le français et l'anglais utilisent les voix du navigateur.

```bash
python3.11 -m venv ~/dweyeti-voix && source ~/dweyeti-voix/bin/activate
pip install voxcpm
# Placez votre enregistrement dans ~/dwyeti_private/voix_sahbi.wav
# et sa transcription (facultative) dans ~/dwyeti_private/voix.txt
zsh web/demarrer.sh   # demande la clé Gemini
```

Aucun enregistrement vocal ni clé API n'est fourni dans ce dépôt. Sahbi ne remplace ni médecin ni pharmacien.

## Lancer l’application mobile

```bash
npm install
npx expo start
```

Scannez ensuite le QR code avec l’application **Expo Go** (Android / iOS).

## Générer un APK Android ou publier sur les stores (EAS Build)

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview   # APK installable directement
eas build --platform all --profile production    # Android (AAB) & iOS (IPA)
```

## Publier sur GitHub

```bash
git remote add origin https://github.com/<VOTRE_COMPTE>/dweyeti.git
git branch -M main
git push -u origin main
```
