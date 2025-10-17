# Ma Thèse - Site de Réservation

Site de réservation pour shootings de thèse avec intégration WhatsApp.

## 🚀 Démarrage rapide

1. **Installation des dépendances**
   ```bash
   npm install
   ```

2. **Configuration WhatsApp (optionnel)**
   - Copie `ENV_EXAMPLE.txt` vers `.env`
   - Remplis tes tokens WhatsApp Cloud API

3. **Lancement du serveur**
   ```bash
   npm start
   ```

4. **Accès au site**
   - Ouvrir: http://localhost:3000
   - Le site redirige automatiquement vers la page d'accueil

## 📁 Structure

- `index.html` - Page d'accueil
- `Untitled-4.html` - Formulaire de réservation
- `about.html` - Page à propos
- `Untitled-2.css` - Styles
- `Untitled-3.js` - Logique frontend
- `server.js` - Serveur Express + API WhatsApp

## 🔧 Fonctionnalités

- ✅ Formulaire de réservation complet
- ✅ Vérification des créneaux (2h d'écart minimum)
- ✅ Envoi automatique WhatsApp vers l'hôte
- ✅ Réponse automatique au client (si configuré)
- ✅ Interface responsive

## 📱 WhatsApp

Le formulaire envoie automatiquement:
- Vers l'hôte (+212 661044288): détails de la réservation
- Vers le client: message de confirmation automatique

## 🎨 Thèmes

- Thème universitaire (bleu) par défaut
- Thème doré disponible
- Interface moderne et responsive
