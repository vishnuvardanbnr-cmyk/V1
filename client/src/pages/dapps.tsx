import { useState } from "react";
import { ExternalLink, Globe, Wallet, ChevronRight } from "lucide-react";
import { BackButton } from "@/components/back-button";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/lib/wallet-context";
import { HardwareStatusCard } from "@/components/hardware-status";
import { ChainIcon } from "@/components/chain-icon";
import { DEFAULT_CHAINS } from "@shared/schema";

const EVM_CHAINS = DEFAULT_CHAINS.filter(c => c.chainId > 0);

interface DAppInfo {
  name: string;
  url: string;
  description: string;
  category: string;
  chains: string[];
}

const POPULAR_DAPPS: DAppInfo[] = [
  { 
    name: "PancakeSwap", 
    url: "https://pancakeswap.finance/", 
    description: "Trade, earn, and win crypto",
    category: "DEX",
    chains: ["BNB", "ETH"]
  },
  { 
    name: "Uniswap", 
    url: "https://app.uniswap.org/", 
    description: "Swap tokens on Ethereum",
    category: "DEX",
    chains: ["ETH", "MATIC", "ARB"]
  },
  { 
    name: "Aave", 
    url: "https://app.aave.com/", 
    description: "Decentralized lending protocol",
    category: "Lending",
    chains: ["ETH", "MATIC", "AVAX"]
  },
  { 
    name: "1inch", 
    url: "https://app.1inch.io/", 
    description: "DEX aggregator for best rates",
    category: "DEX",
    chains: ["ETH", "BNB", "MATIC"]
  },
  { 
    name: "OpenSea", 
    url: "https://opensea.io/", 
    description: "NFT marketplace",
    category: "NFT",
    chains: ["ETH", "MATIC"]
  },
  { 
    name: "SunSwap", 
    url: "https://sunswap.com/", 
    description: "TRON DEX platform",
    category: "DEX",
    chains: ["TRX"]
  },
];

export default function DApps() {
  const { isConnected, isUnlocked, wallets, chains } = useWallet();
  const { toast } = useToast();
  
  const [showWalletSelector, setShowWalletSelector] = useState(false);
  const [selectedDApp, setSelectedDApp] = useState<DAppInfo | null>(null);

  // Get wallets grouped by chain
  const evmWallets = wallets.filter(w => {
    const chain = chains.find(c => c.id === w.chainId);
    return chain && chain.chainId > 0;
  });

  const handleDAppClick = (dapp: DAppInfo) => {
    setSelectedDApp(dapp);
    setShowWalletSelector(true);
  };

  const handleWalletSelect = (walletAddress: string, chainName: string) => {
    if (!selectedDApp) return;
    
    // Copy address to clipboard for easy pasting
    navigator.clipboard.writeText(walletAddress);
    
    toast({
      title: "Address Copied",
      description: `${chainName} address copied. Opening ${selectedDApp.name}...`,
      duration: 2000,
    });
    
    // Open DApp in external browser
    setTimeout(() => {
      window.open(selectedDApp.url, "_blank");
    }, 500);
    
    setShowWalletSelector(false);
    setSelectedDApp(null);
  };

  const handleOpenDirect = () => {
    if (!selectedDApp) return;
    window.open(selectedDApp.url, "_blank");
    setShowWalletSelector(false);
    setSelectedDApp(null);
  };

  if (!isConnected || !isUnlocked) {
    return (
      <div className="p-6">
        <h1 className="mb-6 text-3xl font-bold">DApps</h1>
        <HardwareStatusCard />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-2 p-3">
          <BackButton />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">DApps</h1>
            <p className="text-xs text-muted-foreground">Browse decentralized applications</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        <div className="space-y-3">
          {POPULAR_DAPPS.map((dapp) => (
            <Card 
              key={dapp.name} 
              className="hover-elevate cursor-pointer"
              onClick={() => handleDAppClick(dapp)}
              data-testid={`dapp-${dapp.name.toLowerCase().replace(/\s/g, '-')}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Globe className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{dapp.name}</span>
                      <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                        {dapp.category}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{dapp.description}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {dapp.chains.slice(0, 3).map((symbol) => {
                        const chain = EVM_CHAINS.find(c => c.symbol === symbol);
                        return chain ? (
                          <ChainIcon 
                            key={symbol} 
                            symbol={symbol} 
                            iconColor={chain.iconColor} 
                            size="sm" 
                          />
                        ) : null;
                      })}
                      {dapp.chains.length > 3 && (
                        <span className="text-xs text-muted-foreground">+{dapp.chains.length - 3}</span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Wallet Selection Dialog */}
      <Dialog open={showWalletSelector} onOpenChange={setShowWalletSelector}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Select Wallet
            </DialogTitle>
            <DialogDescription>
              Choose which wallet to use with {selectedDApp?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-2 max-h-64 overflow-auto">
            {evmWallets.map((wallet) => {
              const chain = chains.find(c => c.id === wallet.chainId);
              if (!chain) return null;
              
              return (
                <Button
                  key={wallet.id}
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3"
                  onClick={() => handleWalletSelect(wallet.address, chain.name)}
                  data-testid={`select-wallet-${chain.symbol.toLowerCase()}`}
                >
                  <ChainIcon symbol={chain.symbol} iconColor={chain.iconColor} size="sm" />
                  <div className="flex-1 text-left">
                    <div className="font-medium">{wallet.label || chain.name}</div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {wallet.address.slice(0, 8)}...{wallet.address.slice(-6)}
                    </div>
                  </div>
                </Button>
              );
            })}
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button 
              variant="ghost" 
              onClick={handleOpenDirect}
              className="w-full"
              data-testid="button-open-direct"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Open without wallet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
