import { useWallet } from "@solana/wallet-adapter-react";
import {
  Connection,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import { useMemo, useState, type FormEvent } from "react";

export default function Airdrop() {
  const [sol, setSol] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const connection = useMemo(() => new Connection('http://localhost:8899', 'confirmed'), []);
  const { publicKey, connected } = useWallet();

  async function airdrop(event: FormEvent) {
    event.preventDefault();

    if (!publicKey || !connected) {
      alert("Connect your wallet first!");
      return;
    }

    const solAmount = parseFloat(sol);
    if (isNaN(solAmount) || solAmount <= 0) {
      alert("Please enter a valid SOL amount");
      return;
    }

    setIsLoading(true);

    try {
      const lamports = solAmount * LAMPORTS_PER_SOL;
      const signature = await connection.requestAirdrop(
        publicKey,
        lamports
      );

      const latestBlockhash = await connection.getLatestBlockhash();
      await connection.confirmTransaction(
        {
          signature,
          blockhash: latestBlockhash.blockhash,
          lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
        },
        "confirmed"
      );

      alert("Airdrop Completed!");
      setSol(""); // Reset input after successful airdrop
    } catch (error) {
      console.error("Airdrop error:", error);
      alert("Airdrop failed: " + (error instanceof Error ? error?.message : "Internal Error"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={airdrop} className="airdrop-form">
      <label htmlFor="solana">Solana: </label>
      <input
        type="number"
        name="solana"
        id="solana"
        value={sol}
        onChange={(e) => setSol(e.target.value)}
        placeholder="Enter SOL amount"
        min="0"
        step="0.1"
        disabled={isLoading}
      />
      <button type="submit" disabled={isLoading || !connected || !sol}>
        {isLoading ? "Processing..." : "Airdrop"}
      </button>
      {!connected && <p style={{ color: "red" }}>Please connect your wallet</p>}
    </form>
  );
}
