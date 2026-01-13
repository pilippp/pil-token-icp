
import { useState } from "react";
import { token_backend, canisterId, createActor } from "../../../declarations/token_backend";
import { Principal } from "@dfinity/principal";

function Transfer() {

  const [isDisabled, setIsDisabled] = useState(false);
  const [buttonText, setButtonText] = useState("Transfer");
  const [amount, setAmount] = useState("");
  const [toPrincipal, setToPrincipal] = useState("");

  async function handleClick() {
    setButtonText("Processing...");
    setIsDisabled(true);

    try {
      // Validation du montant côté client avant l'appel
      if (!amount || Number(amount) <= 0) {
        setButtonText("Enter a valid amount");
        setIsDisabled(false);
        return;
      }

      // TENTATIVE de conversion du Principal (sinon catche une erreur)
      const toPrincipalConverted = Principal.fromText(toPrincipal);
      const authClient = await AuthClient.create();
      const identity = authClient.getIdentity();
      const authenticatedActor = createActor(canisterId, {
        agentOptions: {
          identity,
        },
      });
      
      // Appel au canister
      const message = await authenticatedActor.transfer(toPrincipalConverted, BigInt(amount));
      
      setButtonText(message);
      setAmount("");
      setToPrincipal("");

    } catch (error) {
      // Gère l'erreur Principal.fromText ou une déconnexion réseau
      setButtonText("Invalid Principal ID");
      console.error("Transfer error:", error);
    } finally {
      // Quoi qu'il arrive (succès ou erreur), on réactive le bouton
      setIsDisabled(false);
    }
  }

  return (
    <div className="window white">
      <div className="transfer">
        <fieldset>
          <legend>To Account:</legend>
          <ul>
            <li>
              <input
                type="text"
                id="transfer-to-id"
                value= {toPrincipal}
                onChange={(e) => {
                  setToPrincipal(e.target.value);
                  setButtonText("Transfer");
                }}
              />
            </li>
          </ul>
        </fieldset>
        <fieldset>
          <legend>Amount:</legend>
          <ul>
            <li>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value)
                  setButtonText("Transfer");
                }}
              />
            </li>
          </ul>
        </fieldset>
        <p className="trade-buttons">
          <button id="btn-transfer" onClick={handleClick} disabled={isDisabled}>
            {buttonText}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Transfer;
