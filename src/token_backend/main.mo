import Principal "mo:base/Principal";
import HashMap "mo:base/HashMap";
import Text "mo:base/Text";
import Option "mo:base/Option";
import Debug "mo:base/Debug";
import Iter "mo:base/Iter";

persistent actor Token {

    let owner : Principal = Principal.fromText("n3fgo-jermb-w77ug-wdnv4-57uxx-epksq-tlagv-nnioq-oibnd-w43ch-uae");
    let totalSupply : Nat = 1_000_000_000;
    let symbol : Text = "PIL";

    var balanceEntries : [(Principal, Nat)] = [];

    // La HashMap DOIT être transient car elle n'est pas compatible avec la persistance auto
    transient var balances = HashMap.HashMap<Principal, Nat>(1, Principal.equal, Principal.hash);

    // --- LOGIQUE D'INITIALISATION ---
    // Ce bloc s'exécute à l'installation ET à l'upgrade
    // Mais on ne remplit les jetons QUE si balanceEntries est vide (première fois)
    if (balanceEntries.size() == 0) {
        let half = totalSupply / 2;
        let canisterId = Principal.fromActor(Token);
        balances.put(owner, half);
        balances.put(canisterId, half);

        // MESSAGES DE DEBUG INITIALISATION
        Debug.print("--- Initialisation des jetons ---");
        Debug.print("ID Owner: " # Principal.toText(owner) # " | Montant: " # debug_show (half));
        Debug.print("ID Canister: " # Principal.toText(canisterId) # " | Montant: " # debug_show (half));
    };

    // fonction preuprade pour sauvegarder l'état avant la mise à jour
    system func preupgrade() {
        balanceEntries := Iter.toArray(balances.entries());
        Debug.print("Preupgrade: " # debug_show (balanceEntries.size()) # " comptes sauvegardés.");

    };

    // fonction postupgrade pour restaurer l'état après la mise à jour
    system func postupgrade() {
        balances := HashMap.fromIter<Principal, Nat>(
            Iter.fromArray(balanceEntries),
            1,
            Principal.equal,
            Principal.hash,
        );
        balanceEntries := [];
        Debug.print("Postupgrade: HashMap restaurée avec succès.");
    };

    public query func balanceOf(who : Principal) : async Nat {
        Option.get(balances.get(who), 0);
    };

    public query func getSymbol() : async Text {
        return symbol;
    };

    public shared (msg) func payOut() : async Text {
        let caller = msg.caller;
        let canisterId = Principal.fromActor(Token);
        let canisterBalance = Option.get(balances.get(canisterId), 0);

        // MESSAGE DE DEBUG POUR LE FRONTEND / APPELANT
        Debug.print("Appel payOut par: " # Principal.toText(caller));
        Debug.print("Solde actuel du Canister: " # debug_show (canisterBalance));

        if (balances.get(caller) == null) {
            if (canisterBalance >= 10_000) {
                return await transferInternal(canisterId, caller, 10_000);
            } else {
                return "Erreur: Le canister n'a plus de fonds.";
            };
        } else {
            return "Already received payout";
        };
    };

    public shared (msg) func transfer(to : Principal, amount : Nat) : async Text {
        return await transferInternal(msg.caller, to, amount);
    };

    private func transferInternal(from : Principal, to : Principal, amount : Nat) : async Text {
        if (from == to) return "Useless : transfer to yourself";
        if (amount <= 0) return "Amount must be greater than 0";

        let fromBalance = Option.get(balances.get(from), 0);

        if (fromBalance < amount) {
            return "Insufficient balance";
        } else {
            let toBalance = Option.get(balances.get(to), 0);
            balances.put(from, fromBalance - amount);
            balances.put(to, toBalance + amount);
            return "Transfer succeeded";
        };
    };
};
