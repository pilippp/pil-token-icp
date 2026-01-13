import { useState, useEffect } from 'react';
import { token_backend } from 'declarations/token_backend';
import { AuthClient } from '@dfinity/auth-client';

import Header from "./components/Header";
import Faucet from "./components/Faucet";
import Balance from "./components/Balance";
import Transfer from "./components/Transfer";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userPrincipal, setUserPrincipal] = useState("");

  // 1. Vérification au chargement : l'utilisateur est-il déjà là ?
  useEffect(() => {
    async function checkExistingAuth() {
      const authClient = await AuthClient.create();
      if (await authClient.isAuthenticated()) {
        const identity = authClient.getIdentity();
        setIsAuthenticated(true);
        setUserPrincipal(identity.getPrincipal().toText());
      }
    }
    checkExistingAuth();
  }, []);

  // 2. Fonction déclenchée par le bouton
  async function handleLogin() {
    const authClient = await AuthClient.create();
    
    await authClient.login({
      identityProvider: "https://identity.ic0.app/#authorize",
      onSuccess: () => {
        const identity = authClient.getIdentity();
        setIsAuthenticated(true);
        setUserPrincipal(identity.getPrincipal().toText());
        console.log("Connecté avec succès !");
      },
    });
  }

  return (
    <div id="screen">
      <Header />
      
      {!isAuthenticated ? (
        // ÉCRAN DE CONNEXION (Si pas connecté)
        <div style={{ textAlign: "center", padding: "50px" }}>
          <h1>Ready to get your tokens?</h1>
          <button 
            onClick={handleLogin} 
            style={{ padding: "10px 20px", fontSize: "1.2rem", cursor: "pointer" }}
          >
            Connect with Internet Identity
          </button>
        </div>
      ) : (
        // ÉCRAN DE L'APPLICATION (Si connecté)
        <>
          <p style={{ textAlign: "center", color: "#666" }}>
            Principal : {userPrincipal}
          </p>
          <Faucet userPrincipal={userPrincipal} />
          <Balance />
          <Transfer />
        </>
      )}
    </div>
  );
}

export default App;