import { useState } from "react";
import { token_backend, canisterId, createActor } from "../../../declarations/token_backend";
import { AuthClient } from "@dfinity/auth-client";


function Faucet(props) {

  const [isDisabled, setIsDisabled] = useState(false);
  const [buttonText, setButtonText] = useState("Gimme gimme");

  async function handleClick(event) {
    setIsDisabled(true);
    const authClient = await AuthClient.create();
    const identity = authClient.getIdentity();
    const authenticatedActor = createActor(canisterId, {
      agentOptions: {
        identity,
      },
    });
    const message = await authenticatedActor.payOut();
    setIsDisabled(false);
    setButtonText(message);
  }

  return (
    <div className="blue window">
      <h2>
        <span role="img" aria-label="tap emoji">
          🚰
        </span>
        Faucet
      </h2>
      <label>Get your free PIL tokens here! Claim 10,000 PIL coins to your account: {props.userPrincipal}.</label>
      <p className="trade-buttons">
        <button disabled={isDisabled} id="btn-payout" onClick={handleClick}>
          {buttonText}
        </button>
      </p>
    </div>
  );
}

export default Faucet;
